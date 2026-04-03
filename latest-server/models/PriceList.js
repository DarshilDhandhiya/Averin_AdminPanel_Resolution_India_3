/**
 * PriceList Model Schema Definition
 * Collection: price_lists
 */
const PriceListSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  name: 'string',
  description: 'string',
  imageUrl: 'string',
  documentUrl: 'string',
  documentName: 'string',
  documentType: 'string',
  documentSize: 'number',
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

module.exports = { PriceListSchema };
