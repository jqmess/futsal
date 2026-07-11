const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Pastikan folder uploads ada
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Magic numbers untuk validasi file signature (byte pertama file)
const FILE_SIGNATURES = {
  'image/jpeg': [
    Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), // JPEG JFIF
    Buffer.from([0xFF, 0xD8, 0xFF, 0xE1]), // JPEG Exif
    Buffer.from([0xFF, 0xD8, 0xFF, 0xE2]), // JPEG EXIF
    Buffer.from([0xFF, 0xD8, 0xFF, 0xE3]), // JPEG
    Buffer.from([0xFF, 0xD8, 0xFF, 0xDB]), // JPEG raw
  ],
  'image/png': [
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]) // PNG
  ],
  'image/gif': [
    Buffer.from([0x47, 0x49, 0x46, 0x38, 0x37, 0x61]), // GIF87a
    Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])  // GIF89a
  ]
};

/**
 * Validasi file signature (magic number)
 * Mencegah user upload file berbahaya yang di-rename jadi .jpg
 */
const validateFileSignature = (buffer, mimetype) => {
  const signatures = FILE_SIGNATURES[mimetype];
  if (!signatures) return false;

  return signatures.some(signature => {
    const fileHeader = buffer.slice(0, signature.length);
    return fileHeader.equals(signature);
  });
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Gunakan UUID untuk unique filename (lebih aman dari Date.now + random)
    const uniqueId = crypto.randomUUID();
    // Sanitize extension - hanya ambil extension, buang path atau special chars
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
    // Validasi extension sekali lagi
    const allowedExt = ['.jpg', '.jpeg', '.png', '.gif'];
    const finalExt = allowedExt.includes(ext) ? ext : '.jpg';
    cb(null, `field-${uniqueId}${finalExt}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif'];
  
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error('Hanya file gambar (JPEG, PNG, GIF) yang diperbolehkan'));
  }
  
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { 
    fileSize: 2 * 1024 * 1024, // 2MB
    files: 1 // Hanya 1 file per request
  }
});

/**
 * Middleware untuk validasi magic number SETELAH file di-upload
 * Ini adalah layer security tambahan setelah multer fileFilter
 */
const validateUploadedFile = (req, res, next) => {
  if (!req.file) return next();
  
  try {
    const filePath = path.join(uploadDir, req.file.filename);
    
    // Baca file header (first 8 bytes cukup untuk cek magic number)
    const fd = fs.openSync(filePath, 'r');
    const buffer = Buffer.alloc(8);
    fs.readSync(fd, buffer, 0, 8, 0);
    fs.closeSync(fd);
    
    // Validasi magic number
    if (!validateFileSignature(buffer, req.file.mimetype)) {
      // Hapus file yang tidak valid
      fs.unlinkSync(filePath);
      return res.status(400).json({ 
        message: 'File tidak valid. File signature tidak sesuai dengan tipe file yang dideklarasikan.',
        detail: 'File mungkin bukan gambar asli atau telah dimanipulasi.'
      });
    }
    
    // File valid, lanjut ke controller
    next();
  } catch (error) {
    // Jika ada error saat validasi, hapus file
    if (req.file && fs.existsSync(path.join(uploadDir, req.file.filename))) {
      fs.unlinkSync(path.join(uploadDir, req.file.filename));
    }
    return res.status(500).json({ 
      message: 'Gagal memvalidasi file upload',
      error: error.message
    });
  }
};

module.exports = { upload, validateUploadedFile };