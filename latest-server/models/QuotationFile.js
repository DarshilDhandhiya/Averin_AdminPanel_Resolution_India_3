/**
 * QuotationFile Model Schema Definition
 * Collection: quotation_files
 */
const QuotationFileSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  fileName: 'string',
  fileUrl: 'string',
  fileType: 'string',
  fileSize: 'number',
  description: 'string',
  tags: 'array', // string[]
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

module.exports = { QuotationFileSchema };
