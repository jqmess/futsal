const { Booking, Field, Payment, User, Schedule, sequelize } = require('../models');
const { Op } = require('sequelize');

// ==================== DASHBOARD STATISTICS ====================
exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalBookings = await Booking.count();
    const totalRevenue = await Payment.sum('amount', { where: { status: 'success' } }) || 0;
    const activeFields = await Field.count({ where: { isActive: true } });
    
    // Hitung okupansi (persentase jadwal terisi)
    const totalSchedules = await Schedule.count();
    const bookedSchedules = await Schedule.count({ where: { isBooked: true } });
    const occupancy = totalSchedules ? Math.round((bookedSchedules / totalSchedules) * 100) : 0;
    
    res.json({ totalBookings, totalRevenue, activeFields, occupancy });
  } catch (error) {
    next(error);
  }
};

// ==================== TREND BOOKING PER HARI ====================
exports.getDailyBooking = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days + 1);
    startDate.setHours(0, 0, 0, 0);
    
    const bookings = await Booking.findAll({
      where: { createdAt: { [Op.between]: [startDate, endDate] } },
      attributes: ['createdAt', 'totalPrice']
    });
    
    // Inisialisasi hasil per hari
    const result = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      result.push({ date: dateStr, bookings: 0, revenue: 0 });
    }
    
    bookings.forEach(b => {
      const dateStr = b.createdAt.toISOString().split('T')[0];
      const item = result.find(r => r.date === dateStr);
      if (item) {
        item.bookings += 1;
        item.revenue += b.totalPrice;
      }
    });
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

// ==================== LAPORAN KEUANGAN ====================
exports.getFinancialReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const wherePayment = { status: ['success', 'refunded'] };
    if (startDate) wherePayment.paymentDate = { [Op.gte]: new Date(startDate) };
    if (endDate) wherePayment.paymentDate = { ...wherePayment.paymentDate, [Op.lte]: new Date(endDate) };
    
    const payments = await Payment.findAll({ where: wherePayment });
    const totalRevenue = payments.filter(p => p.status === 'success').reduce((sum, p) => sum + p.amount, 0);
    const totalRefund = payments.filter(p => p.status === 'refunded').reduce((sum, p) => sum + p.amount, 0);
    const successfulPayments = payments.filter(p => p.status === 'success').length;
    
    const whereBooking = {};
    if (startDate) whereBooking.createdAt = { [Op.gte]: new Date(startDate) };
    if (endDate) whereBooking.createdAt = { ...whereBooking.createdAt, [Op.lte]: new Date(endDate) };
    const totalBookings = await Booking.count({ where: whereBooking });
    
    res.json({ totalRevenue, totalRefund, successfulPayments, totalBookings });
  } catch (error) {
    next(error);
  }
};

// ==================== LAPORAN BOOKING DETAIL ====================
exports.getBookingReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {};
    if (startDate) where.createdAt = { [Op.gte]: new Date(startDate) };
    if (endDate) where.createdAt = { ...where.createdAt, [Op.lte]: new Date(endDate) };
    
    const bookings = await Booking.findAll({
      where,
      include: [
        { model: User, as: 'User', attributes: ['name', 'email'] },
        { model: Field, as: 'Field', attributes: ['name', 'pricePerHour'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
};

// ==================== LAPORAN OKUPANSI PER LAPANGAN ====================
exports.getOccupancyReport = async (req, res, next) => {
  try {
    const fields = await Field.findAll({
      include: [{ model: Schedule, as: 'Schedules' }],
      where: { isActive: true }
    });
    const result = fields.map(field => {
      const totalSchedules = field.Schedules.length;
      const bookedSchedules = field.Schedules.filter(s => s.isBooked).length;
      const occupancy = totalSchedules ? (bookedSchedules / totalSchedules) * 100 : 0;
      return {
        fieldName: field.name,
        totalSchedules,
        bookedSchedules,
        occupancy: Math.round(occupancy)
      };
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

// ==================== TOP MEMBER (BERDASARKAN FREKUENSI & NILAI) ====================
exports.getTopMembers = async (req, res, next) => {
  try {
    // Group booking berdasarkan userId
    const topByCount = await Booking.findAll({
      attributes: [
        'userId',
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalBookings'],
        [sequelize.fn('SUM', sequelize.col('totalPrice')), 'totalSpent']
      ],
      group: ['userId'],
      order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']],
      limit: 10
    });
    
    const userIds = topByCount.map(item => item.userId);
    const users = await User.findAll({ where: { id: userIds }, attributes: ['id', 'name', 'email'] });
    
    const result = topByCount.map(item => {
      const user = users.find(u => u.id === item.userId);
      return {
        name: user ? user.name : 'Unknown',
        email: user ? user.email : '',
        totalBookings: item.dataValues.totalBookings,
        totalSpent: item.dataValues.totalSpent
      };
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

// ==================== EXPORT KE EXCEL ====================
exports.exportExcel = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {};
    if (startDate) where.createdAt = { [Op.gte]: new Date(startDate) };
    if (endDate) where.createdAt = { ...where.createdAt, [Op.lte]: new Date(endDate) };
    
    const bookings = await Booking.findAll({
      where,
      include: [
        { model: User, as: 'User', attributes: ['name', 'email'] },
        { model: Field, as: 'Field', attributes: ['name'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    // Untuk demo, kita return JSON; implementasi Excel bisa ditambahkan dengan library `exceljs`
    res.json({
      message: 'Export ke Excel belum diimplementasikan sepenuhnya. Gunakan library seperti `exceljs`.',
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};