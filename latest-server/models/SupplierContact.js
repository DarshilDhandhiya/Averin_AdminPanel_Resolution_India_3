/**
 * SupplierContact Model Schema Definition
 * Collection: supplier_contacts
 */
const SupplierContactSchema = {
  _id: 'string', // MongoDB ObjectId as string
  supplierId: 'string', // Reference to suppliers._id
  name: 'string',
  phone: 'string',
  email: 'string',
  isPrimary: 'boolean',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

module.exports = { SupplierContactSchema };
