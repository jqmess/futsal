const xss = require('xss');
const validator = require('validator');

/**
 * Middleware untuk sanitize input
 * Mencegah XSS (Cross-Site Scripting) attack
 */
const sanitizeInput = (req, res, next) => {
  // Sanitize req.body
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        // Trim whitespace
        req.body[key] = req.body[key].trim();
        
        // Sanitize XSS
        req.body[key] = xss(req.body[key], {
          whiteList: {}, // Tidak allow HTML tags sama sekali
          stripIgnoreTag: true,
          stripIgnoreTagBody: ['script', 'style']
        });
        
        // Escape HTML entities (double protection)
        req.body[key] = validator.escape(req.body[key]);
      }
    });
  }
  
  // Sanitize req.query
  if (req.query && typeof req.query === 'object') {
    Object.keys(req.query).forEach(key => {
      if (typeof req.query[key] === 'string') {
        req.query[key] = req.query[key].trim();
        req.query[key] = xss(req.query[key], {
          whiteList: {},
          stripIgnoreTag: true
        });
        req.query[key] = validator.escape(req.query[key]);
      }
    });
  }
  
  // Sanitize req.params
  if (req.params && typeof req.params === 'object') {
    Object.keys(req.params).forEach(key => {
      if (typeof req.params[key] === 'string') {
        req.params[key] = req.params[key].trim();
        req.params[key] = xss(req.params[key], {
          whiteList: {},
          stripIgnoreTag: true
        });
        req.params[key] = validator.escape(req.params[key]);
      }
    });
  }
  
  next();
};

/**
 * Sanitize output (untuk response)
 * Pastikan data yang dikirim ke client aman
 */
const sanitizeOutput = (data) => {
  if (typeof data === 'string') {
    return validator.escape(data);
  }
  
  if (Array.isArray(data)) {
    return data.map(item => sanitizeOutput(item));
  }
  
  if (data && typeof data === 'object') {
    const sanitized = {};
    Object.keys(data).forEach(key => {
      // Skip password field
      if (key === 'password') return;
      sanitized[key] = sanitizeOutput(data[key]);
    });
    return sanitized;
  }
  
  return data;
};

module.exports = {
  sanitizeInput,
  sanitizeOutput
};
