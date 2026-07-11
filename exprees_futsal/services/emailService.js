// Mock email service - untuk development
// Nanti bisa diganti dengan implementasi nodemailer atau layanan email lainnya

exports.sendEmail = async (to, subject, text) => {
  console.log(`📧 [EMAIL MOCK] To: ${to}, Subject: ${subject}`);
  console.log(`📧 [EMAIL MOCK] Body: ${text}`);
  console.log('📧 [EMAIL MOCK] Email would be sent here in production.');
  return { success: true, message: 'Mock email sent' };
};