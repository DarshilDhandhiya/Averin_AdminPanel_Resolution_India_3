const { ObjectId } = require('mongodb');

/**
 * Generate a MongoDB-style ObjectId string
 * @returns {string} A unique identifier
 */
const generateId = () => {
  return new ObjectId();
};

/**
 * Standard API response format
 * @param {Object} data - Response data
 * @param {Object|null} error - Error object if any
 * @returns {Object} Formatted response
 */
const apiResponse = (data, error = null) => {
  return {
    data,
    error: error ? { message: error.message || error } : null,
  };
};

/**
 * Parse filter operators from query string
 * @param {Object} filters - Raw filters object
 * @returns {Object} MongoDB query object
 */
const parseFilters = (filters) => {
  if (!filters || typeof filters !== 'object') return {};

  const query = {};

  for (const [key, value] of Object.entries(filters)) {
    const [field, operator] = key.split('__');

    switch (operator) {
      case 'neq':
        query[field] = { $ne: value };
        break;
      case 'gt':
        query[field] = { $gt: value };
        break;
      case 'gte':
        query[field] = { $gte: value };
        break;
      case 'lt':
        query[field] = { $lt: value };
        break;
      case 'lte':
        query[field] = { $lte: value };
        break;
      case 'ilike':
        // Convert SQL LIKE pattern to MongoDB regex
        const pattern = value.replace(/%/g, '.*');
        query[field] = { $regex: pattern, $options: 'i' };
        break;
      case 'contains':
        // For checking if array contains a value
        query[field] = { $elemMatch: { $eq: value } };
        break;
      case 'in':
        query[field] = { $in: Array.isArray(value) ? value : [value] };
        break;
      default:
        query[field] = value;
    }
  }

  return query;
};

/**
 * Parse sort options from query string
 * @param {Object} sortObj - Sort object { field, order }
 * @returns {Object} MongoDB sort object
 */
const parseSort = (sortObj) => {
  if (!sortObj || !sortObj.field) return { createdAt: -1 };

  return {
    [sortObj.field]: sortObj.order === 'desc' ? -1 : 1,
  };
};

/**
 * Sanitize document for output (remove sensitive fields)
 * @param {Object} doc - Document to sanitize
 * @returns {Object} Sanitized document
 */
const sanitizeDocument = (doc) => {
  if (!doc) return null;

  const { passwordHash, password, ...sanitized } = doc;
  return sanitized;
};

/**
 * Generate unique quotation number
 * @returns {string} Unique quotation number
 */
const generateQuotationNo = () => {
  const prefix = 'QT';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Generate unique order number
 * @returns {string} Unique order number
 */
const generateOrderNo = () => {
  const prefix = 'ORD';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Generate unique lead ID
 * @returns {string} Unique lead ID
 */
const generateLeadId = () => {
  const prefix = 'LD';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Get current ISO timestamp
 * @returns {string} ISO formatted timestamp
 */
const getCurrentTimestamp = () => {
  return new Date().toISOString();
};

module.exports = {
  generateId,
  apiResponse,
  parseFilters,
  parseSort,
  sanitizeDocument,
  generateQuotationNo,
  generateOrderNo,
  generateLeadId,
  isValidEmail,
  getCurrentTimestamp,
};
