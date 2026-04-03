/**
 * Supplier Model Schema Definition
 * Collection: suppliers
 */
const SupplierSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  companyName: 'string', // Required
  contactPerson: 'string', // Required
  phone: 'string', // Required
  email: 'string', // Required
  address: 'string', // Required
  productCategories: 'array', // string[]
  gstNo: 'string',
  panNo: 'string',
  rating: 'number',
  notes: 'string',
  lastInteraction: 'string', // ISO timestamp
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

/**
 * Validation rules for supplier creation
 */
const validateSupplier = (data) => {
  const errors = [];

  if (!data.companyName || typeof data.companyName !== 'string') {
    errors.push('Company name is required');
  }

  if (!data.contactPerson || typeof data.contactPerson !== 'string') {
    errors.push('Contact person is required');
  }

  if (!data.phone || typeof data.phone !== 'string') {
    errors.push('Phone is required');
  }

  if (!data.email || typeof data.email !== 'string') {
    errors.push('Email is required');
  }

  if (!data.address || typeof data.address !== 'string') {
    errors.push('Address is required');
  }

  return errors;
};

module.exports = { SupplierSchema, validateSupplier };
