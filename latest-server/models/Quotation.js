/**
 * Quotation Model Schema Definition
 * Collection: quotations
 */
const QuotationSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  quotationNo: 'string', // Unique quotation number
  date: 'string', // ISO date string
  referenceNo: 'string',
  leadId: 'string', // Reference to leads._id
  customerId: 'string', // Reference to customers._id
  customerName: 'string',
  customerEmail: 'string',
  customerPhone: 'string',
  endUser: 'string',
  subject: 'string',
  assignedSalesperson: 'string',
  items: 'array', // QuotationItem[]
  subtotal: 'number',
  gstPercentage: 'number',
  gst: 'number',
  discount: 'number',
  total: 'number',
  status: 'string', // 'Draft' | 'Sent' | 'Accepted' | 'Rejected'
  notes: 'string',
  preparedBy: 'string',
  contactNumber: 'string',
  companyName: 'string',
  companyEmail: 'string',
  termsConditions: 'object', // Record<string, string>
  attachments: 'array', // string[]
  revisionNo: 'number',
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

/**
 * Validation rules for quotation creation
 */
const validateQuotation = (data) => {
  const errors = [];

  if (!data.customerId || typeof data.customerId !== 'string') {
    errors.push('Customer is required');
  }

  if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
    errors.push('At least one item is required');
  }

  return errors;
};

module.exports = { QuotationSchema, validateQuotation };
