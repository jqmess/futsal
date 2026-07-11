const { Booking, Field, Schedule, User, Payment, AuditLog } = require('../models');
const { sendEmail } = require('../services/emailService');
const { Op } = require('sequelize');

// Membuat booking baru
exports.createBooking = async (req, res, next) => {
  try {
    const { fieldId, date, startHour, endHour } = req.body;
    const userId = req.user.id;

    // Validasi field exists
    const field = await Field.findByPk(fieldId);
    if (!field) return res.status(404).json({ message: 'Field not found' });

    // Cek apakah slot sudah dibooking
    const existingSchedule = await Schedule.findOne({
      where: { fieldId, date, startHour }
    });
    if (existingSchedule && existingSchedule.isBooked) {
      return res.status(400).json({ message: 'Slot already booked' });
    }

    // Hitung total harga
    const duration = endHour - startHour;
    const totalPrice = field.pricePerHour * duration;

    // Buat atau update schedule
    let schedule = existingSchedule;
    if (!schedule) {
      schedule = await Schedule.create({
        fieldId,
        date,
        startHour,
        endHour,
        isBooked: true
      });
    } else {
      schedule.isBooked = true;
      await schedule.save();
    }

    // Buat booking
    const booking = await Booking.create({
      userId,
      fieldId,
      scheduleId: schedule.id,
      playDate: date,
      startHour,
      endHour,
      totalPrice,
      status: 'PENDING_PAYMENT'
    });

    // Audit log
    await AuditLog.create({
      userId,
      action: 'CREATE_BOOKING',
      entity: 'Booking',
      entityId: booking.id,
      newValues: booking
    });

    // Kirim email (opsional, jika service email tersedia)
    const user = await User.findByPk(userId);
    if (user && user.email) {
      await sendEmail(user.email, 'Booking Created', `Booking lapangan ${field.name} pada ${date} jam ${startHour}:00 berhasil dibuat. Silakan lakukan pembayaran.`);
    }

    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
};

// Mendapatkan semua booking milik user yang login
exports.getUserBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.findAll({
      where: { userId: req.user.id },
      include: [
        { model: Field, as: 'Field', attributes: ['id', 'name', 'pricePerHour'] },
        { model: Payment, as: 'payments', attributes: ['id', 'amount', 'status', 'method'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
};

// Konfirmasi pembayaran (update status booking menjadi CONFIRMED)
exports.confirmPayment = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findByPk(bookingId, {
      include: [
        { model: Field, as: 'Field' },
        { model: User, as: 'User' }
      ]
    });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Hanya admin atau finance yang bisa konfirmasi
    if (req.user.role !== 'ADMIN_FIELD' && req.user.role !== 'FINANCE' && req.user.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    booking.status = 'CONFIRMED';
    await booking.save();

    // Kirim email konfirmasi
    if (booking.User && booking.User.email) {
      await sendEmail(booking.User.email, 'Booking Confirmed', `Booking lapangan ${booking.Field.name} pada ${booking.playDate} jam ${booking.startHour}:00 telah dikonfirmasi. Selamat bermain!`);
    }

    res.json(booking);
  } catch (error) {
    next(error);
  }
};

// Membatalkan booking
exports.cancelBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    const booking = await Booking.findByPk(bookingId, {
      include: [
        { model: User, as: 'User' },
        { model: Field, as: 'Field' },
        { model: Schedule, as: 'Schedule' }
      ]
    });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Hanya user pemilik atau admin yang bisa membatalkan
    if (booking.userId !== req.user.id && !['ADMIN_FIELD', 'SUPER_ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Update status
    booking.status = 'CANCELLED';
    booking.cancellationReason = reason || 'User request';
    await booking.save();

    // Free the schedule slot
    if (booking.Schedule) {
      booking.Schedule.isBooked = false;
      await booking.Schedule.save();
    }

    // Kirim email
    if (booking.User && booking.User.email) {
      await sendEmail(booking.User.email, 'Booking Cancelled', `Booking lapangan ${booking.Field.name} pada ${booking.playDate} dibatalkan. Alasan: ${booking.cancellationReason}`);
    }

    res.json({ message: 'Booking cancelled', booking });
  } catch (error) {
    next(error);
  }
};

// Reschedule booking (ubah jadwal)
exports.rescheduleBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const { newDate, newStartHour, newEndHour } = req.body;
    const booking = await Booking.findByPk(bookingId, {
      include: [
        { model: Field, as: 'Field' },
        { model: Schedule, as: 'Schedule' },
        { model: User, as: 'User' }
      ]
    });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.userId !== req.user.id && !['ADMIN_FIELD', 'SUPER_ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (booking.status === 'CONFIRMED' || booking.status === 'CANCELLED') {
      return res.status(400).json({ message: 'Cannot reschedule confirmed or cancelled booking' });
    }

    // Cek ketersediaan slot baru
    const existingSchedule = await Schedule.findOne({
      where: { fieldId: booking.fieldId, date: newDate, startHour: newStartHour }
    });
    if (existingSchedule && existingSchedule.isBooked) {
      return res.status(400).json({ message: 'New slot not available' });
    }

    // Bebaskan slot lama
    const oldSchedule = booking.Schedule;
    if (oldSchedule) {
      oldSchedule.isBooked = false;
      await oldSchedule.save();
    }

    // Buat atau update schedule baru
    let newSchedule = existingSchedule;
    if (!newSchedule) {
      newSchedule = await Schedule.create({
        fieldId: booking.fieldId,
        date: newDate,
        startHour: newStartHour,
        endHour: newEndHour,
        isBooked: true
      });
    } else {
      newSchedule.isBooked = true;
      await newSchedule.save();
    }

    // Hitung ulang total harga (jika perlu)
    const field = await Field.findByPk(booking.fieldId);
    const newDuration = newEndHour - newStartHour;
    const newTotal = field.pricePerHour * newDuration;

    // Update booking
    booking.scheduleId = newSchedule.id;
    booking.playDate = newDate;
    booking.startHour = newStartHour;
    booking.endHour = newEndHour;
    booking.totalPrice = newTotal;
    booking.status = 'PENDING_PAYMENT'; // perlu pembayaran ulang jika harga berbeda
    await booking.save();

    // Kirim email notifikasi
    if (booking.User && booking.User.email) {
      await sendEmail(booking.User.email, 'Booking Rescheduled', `Booking lapangan ${field.name} diubah menjadi ${newDate} jam ${newStartHour}:00. Silakan cek detail.`);
    }

    res.json(booking);
  } catch (error) {
    next(error);
  }
};

// Mendapatkan semua booking di sistem (untuk admin/finance)
exports.getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: Field, as: 'Field', attributes: ['id', 'name', 'pricePerHour'] },
        { model: User, as: 'User', attributes: ['id', 'name', 'email', 'phone'] },
        { model: Payment, as: 'payments', attributes: ['id', 'amount', 'status', 'method', 'transactionId', 'paymentDate'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
};
