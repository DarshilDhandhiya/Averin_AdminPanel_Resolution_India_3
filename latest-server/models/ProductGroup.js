/**
 * ProductGroup Model Schema Definition
 * Collection: product_groups
 */
const ProductGroupSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  seriesName: 'string',
  description: 'string',
  specTableData: 'object', // { columns: string[], rows: Record<string, string>[] }
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

module.exports = { ProductGroupSchema };
