const { apiResponse, isValidEmail } = require('../utils/helpers');

/**
 * Validate signup request body
 */
const validateSignup = (req, res, next) => {
  const { email, password, username } = req.body;

  const errors = [];

  if (!email || !isValidEmail(email)) {
    errors.push('Valid email is required.');
  }

  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters.');
  }

  if (!username || username.length < 2) {
    errors.push('Username must be at least 2 characters.');
  }

  if (errors.length > 0) {
    return res.status(400).json(
      apiResponse(null, { message: errors.join(' ') })
    );
  }

  next();
};

/**
 * Validate signin request body
 */
const validateSignin = (req, res, next) => {
  const { email, password } = req.body;

  const errors = [];

  if (!email || !isValidEmail(email)) {
    errors.push('Valid email is required.');
  }

  if (!password) {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json(
      apiResponse(null, { message: errors.join(' ') })
    );
  }

  next();
};

/**
 * Validate collection document
 */
const validateDocument = (req, res, next) => {
  const { body } = req;

  if (!body || Object.keys(body).length === 0) {
    return res.status(400).json(
      apiResponse(null, { message: 'Request body cannot be empty.' })
    );
  }

  next();
};

/**
 * Validate update request
 */
const validateUpdate = (req, res, next) => {
  const { filters, updates } = req.body;

  if (!filters || Object.keys(filters).length === 0) {
    return res.status(400).json(
      apiResponse(null, { message: 'Filters are required for update.' })
    );
  }

  if (!updates || Object.keys(updates).length === 0) {
    return res.status(400).json(
      apiResponse(null, { message: 'Updates are required.' })
    );
  }

  next();
};

/**
 * Validate delete request
 */
const validateDelete = (req, res, next) => {
  const { filters } = req.body;

  if (!filters || Object.keys(filters).length === 0) {
    return res.status(400).json(
      apiResponse(null, { message: 'Filters are required for delete.' })
    );
  }

  next();
};

/**
 * Sanitize request body to prevent injection
 */
const sanitizeBody = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
};

/**
 * Recursively sanitize object
 */
const sanitizeObject = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }

  if (obj && typeof obj === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      // Prevent MongoDB operator injection
      if (key.startsWith('$')) {
        continue;
      }
      sanitized[key] = sanitizeObject(value);
    }
    return sanitized;
  }

  return obj;
};

module.exports = {
  validateSignup,
  validateSignin,
  validateDocument,
  validateUpdate,
  validateDelete,
  sanitizeBody,
};
