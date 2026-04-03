/**
 * LeadProduct Model Schema Definition
 * Collection: lead_products
 */
const LeadProductSchema = {
  _id: 'string', // MongoDB ObjectId as string
  leadId: 'string', // Reference to leads._id
  productId: 'string', // Reference to products._id
  quantityOrdered: 'number',
  availableStock: 'number',
  requiredQuantity: 'number',
  pricePerUnit: 'number',
  totalValue: 'number',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

module.exports = { LeadProductSchema };
