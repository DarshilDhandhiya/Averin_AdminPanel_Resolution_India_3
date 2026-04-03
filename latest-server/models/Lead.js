/**
 * Lead Model Schema Definition
 * Collection: leads
 */
const LeadSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  leadId: 'string', // Unique lead identifier
  customerId: 'string', // Reference to customers._id
  customerName: 'string',
  customerEmail: 'string',
  customerPhone: 'string',
  productId: 'string', // Reference to products._id
  productName: 'string',
  category: 'string',
  hsnCode: 'string',
  pricePerUnit: 'number',
  quantityOrdered: 'number',
  availableStock: 'number',
  requiredQuantity: 'number',
  totalValue: 'number',
  status: 'string', // 'Pending' | 'Quoted' | 'Ordered' | 'Completed'
  notes: 'string',
  assignedTo: 'string',
  dueDate: 'string', // ISO timestamp
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

/**
 * Validation rules for lead creation
 */
const validateLead = (data) => {
  const errors = [];

  if (!data.customerId || typeof data.customerId !== 'string') {
    errors.push('Customer is required');
  }

  if (!data.productId || typeof data.productId !== 'string') {
    errors.push('Product is required');
  }

  return errors;
};

module.exports = { LeadSchema, validateLead };
