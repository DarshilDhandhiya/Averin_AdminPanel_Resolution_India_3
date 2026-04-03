const { apiResponse } = require('../utils/helpers');

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Ensure CORS headers are set even on errors
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, authorization');

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json(
      apiResponse(null, { message: messages.join(', ') })
    );
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json(
      apiResponse(null, { message: `${field} already exists.` })
    );
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json(
      apiResponse(null, { message: 'Invalid token.' })
    );
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(
      apiResponse(null, { message: 'Token expired.' })
    );
  }

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json(
      apiResponse(null, { message: 'File size too large.' })
    );
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json(
      apiResponse(null, { message: 'Unexpected file field.' })
    );
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error.';

  res.status(statusCode).json(apiResponse(null, { message }));
};

/**
 * Not found handler for undefined routes
 */
const notFoundHandler = (req, res) => {
  res.status(404).json(
    apiResponse(null, { message: `Route ${req.originalUrl} not found.` })
  );
};

module.exports = { errorHandler, notFoundHandler };
