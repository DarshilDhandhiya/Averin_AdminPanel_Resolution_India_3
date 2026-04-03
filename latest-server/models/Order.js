/**
 * Order Model Schema Definition
 * Collection: orders
 */
const OrderSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  orderNo: 'string', // Unique order number
  quotationId: 'string', // Reference to quotations._id
  customerId: 'string', // Reference to customers._id
  customerName: 'string',
  items: 'array', // QuotationItem[]
  subtotal: 'number',
  gst: 'number',
  total: 'number',
  paymentAmount: 'number',
  paymentStatus: 'string', // 'Pending' | 'Partial' | 'Paid'
  orderStatus: 'string', // 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'
  invoiceNo: 'string',
  shippedNo: 'string',
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

/**
 * Validation rules for order creation
 */
const validateOrder = (data) => {
  const errors = [];

  if (!data.customerId || typeof data.customerId !== 'string') {
    errors.push('Customer is required');
  }

  if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
    errors.push('At least one item is required');
  }

  return errors;
};

module.exports = { OrderSchema, validateOrder };
