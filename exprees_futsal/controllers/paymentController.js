const { Payment, Booking, User, Field } = require('../models');
const { sendEmail } = require('../services/emailService');

// Simulasi membuat transaksi pembayaran (place for Midtrans/Xendit)
exports.createTransaction = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod } = req.body; // paymentMethod: 'midtrans', 'xendit', 'cash'
    const userId = req.user.id;

    // Cek booking
    const booking = await Booking.findByPk(bookingId, {
      include: [{ model: Field }, { model: User }]
    });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.userId !== userId && !['ADMIN_FIELD', 'SUPER_ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (booking.status === 'CONFIRMED' || booking.status === 'CANCELLED') {
      return res.status(400).json({ message: 'Cannot pay for confirmed/cancelled booking' });
    }

    // Buat record payment
    const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const payment = await Payment.create({
      bookingId: booking.id,
      userId,
      amount: booking.totalPrice,
      method: paymentMethod,
      status: 'pending',
      transactionId
    });

    // Simulasi integrasi payment gateway
    let paymentUrl = null;
    let gatewayResponse = {};

    if (paymentMethod === 'midtrans') {
      // Contoh panggil Midtrans Snap (simulasi)
      // const snap = new MidtransClient.Snap({...});
      // const transaction = await snap.createTransaction({...});
      // paymentUrl = transaction.redirect_url;
      paymentUrl = `https://simulate.midtrans.com/pay/${transactionId}`;
      gatewayResponse = { order_id: booking.id, gross_amount: booking.totalPrice, paymentUrl };
    } else if (paymentMethod === 'xendit') {
      paymentUrl = `https://simulate.xendit.com/invoice/${transactionId}`;
      gatewayResponse = { invoice_url: paymentUrl };
    } else if (paymentMethod === 'cash') {
      // Payment via cash (admin input)
      payment.status = 'success';
      payment.paymentDate = new Date();
      await payment.save();
      booking.status = 'PAID';
      await booking.save();
      await sendEmail(booking.User.email, 'Payment Received (Cash)', `Pembayaran tunai untuk booking ${booking.id} telah dicatat. Booking akan segera dikonfirmasi.`);
      return res.json({ payment, message: 'Cash payment recorded' });
    }

    // Update payment dengan response dari gateway (simulasi)
    await payment.update({ transactionId, method: paymentMethod });

    res.json({
      payment,
      paymentUrl,
      gatewayResponse,
      message: 'Transaction created, please complete payment'
    });
  } catch (error) {
    next(error);
  }
};

// Webhook handler dari payment gateway (Midtrans/Xendit)
exports.webhookHandler = async (req, res, next) => {
  try {
    const { transactionId, status, order_id } = req.body;

    // Cari payment berdasarkan transactionId
    const payment = await Payment.findOne({ where: { transactionId } });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    // Update status payment
    const newStatus = status === 'capture' || status === 'settlement' || status === 'success' ? 'success' : 
                      (status === 'deny' || status === 'cancel' || status === 'expire' ? 'failed' : status);
    payment.status = newStatus;
    if (newStatus === 'success') payment.paymentDate = new Date();
    await payment.save();

    // Update booking status
    const booking = await Booking.findByPk(payment.bookingId);
    if (booking && newStatus === 'success') {
      booking.status = 'PAID';
      await booking.save();

      // Kirim email notifikasi ke user
      const user = await User.findByPk(payment.userId);
      if (user && user.email) {
        await sendEmail(user.email, 'Payment Success', `Pembayaran untuk booking ${booking.id} telah berhasil. Booking Anda sedang menunggu konfirmasi admin.`);
      }
    } else if (booking && newStatus === 'failed') {
      // Jika gagal, booking tetap PENDING_PAYMENT, tapi bisa diinformasikan ke user
    }

    res.json({ received: true, payment });
  } catch (error) {
    next(error);
  }
};

// Mendapatkan status pembayaran suatu booking
exports.getPaymentStatus = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const payment = await Payment.findOne({
      where: { bookingId },
      order: [['createdAt', 'DESC']]
    });
    if (!payment) return res.status(404).json({ message: 'No payment found for this booking' });

    // Cek apakah user yang request adalah pemilik booking atau admin
    const booking = await Booking.findByPk(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.userId !== req.user.id && !['ADMIN_FIELD', 'FINANCE', 'SUPER_ADMIN'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    res.json(payment);
  } catch (error) {
    next(error);
  }
};

// (Opsional) Admin: konfirmasi pembayaran manual (jika offline)
exports.confirmManualPayment = async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    const payment = await Payment.findByPk(paymentId);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (payment.status === 'success') return res.status(400).json({ message: 'Payment already confirmed' });

    payment.status = 'success';
    payment.paymentDate = new Date();
    await payment.save();

    const booking = await Booking.findByPk(payment.bookingId);
    if (booking) {
      booking.status = 'PAID';
      await booking.save();
    }

    res.json({ message: 'Payment confirmed manually', payment });
  } catch (error) {
    next(error);
  }
};