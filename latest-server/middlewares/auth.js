const jwt = require('jsonwebtoken');
const { apiResponse } = require('../utils/helpers');

/**
 * Authentication middleware - verifies JWT token
 */
const authMiddleware = async (req, res, next) => {
  // Allow preflight requests to pass through
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(
        apiResponse(null, { message: 'Access denied. No token provided.' })
      );
    }

    const token = authHeader.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json(
        apiResponse(null, { message: 'Access denied. No token provided.' })
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json(
        apiResponse(null, { message: 'Token has expired. Please login again.' })
      );
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json(
        apiResponse(null, { message: 'Invalid token.' })
      );
    }

    return res.status(500).json(
      apiResponse(null, { message: 'Authentication error.' })
    );
  }
};

/**
 * Optional authentication middleware - allows unauthenticated requests
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.replace('Bearer ', '');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

/**
 * Admin role check middleware
 */
const adminOnly = async (req, res, next) => {
  try {
    const { getDB } = require('../config/database');
    const db = getDB();

    const userRole = await db.collection('user_roles').findOne({
      userId: req.user._id,
      role: 'admin',
      isActive: true,
    });

    if (!userRole) {
      return res.status(403).json(
        apiResponse(null, { message: 'Access denied. Admin privileges required.' })
      );
    }

    req.isAdmin = true;
    next();
  } catch (error) {
    return res.status(500).json(
      apiResponse(null, { message: 'Authorization error.' })
    );
  }
};

module.exports = { authMiddleware, optionalAuth, adminOnly };
