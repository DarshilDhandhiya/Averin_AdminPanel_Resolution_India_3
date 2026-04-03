/**
 * Customer Model Schema Definition
 * Collection: customers
 */
const CustomerSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  name: 'string', // Required
  companyName: 'string',
  email: 'string', // Required
  phone: 'string', // Required
  address: 'string', // Required
  gstNo: 'string',
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

/**
 * Validation rules for customer creation
 */
const validateCustomer = (data) => {
  const errors = [];

  if (!data.name || typeof data.name !== 'string') {
    errors.push('Name is required');
  }

  if (!data.email || typeof data.email !== 'string') {
    errors.push('Email is required');
  }

  if (!data.phone || typeof data.phone !== 'string') {
    errors.push('Phone is required');
  }

  if (!data.address || typeof data.address !== 'string') {
    errors.push('Address is required');
  }

  return errors;
};

module.exports = { CustomerSchema, validateCustomer };
