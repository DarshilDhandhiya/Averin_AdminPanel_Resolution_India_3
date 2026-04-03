/**
 * Product Model Schema Definition
 * Collection: products
 */
const ProductSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  name: 'string', // Required
  category: 'string', // Required
  company: 'string',
  hsnCode: 'string', // Required
  barcodeNo: 'string',
  price: 'number', // Required
  stock: 'number', // Required
  unit: 'string', // Required
  shortDescription: 'string',
  technicalSpecification: 'string',
  availability: 'string', // 'In Stock' | 'Ready to Ship' | 'Out of Stock' | 'Pre-Order'
  onSale: 'boolean',
  saleDiscount: 'number',
  images: 'array', // string[]
  quantityPricing: 'array', // { quantity: number, price: number }[]
  certifications: 'array', // string[]
  filterValues: 'object', // Record<string, string>
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

/**
 * Validation rules for product creation
 */
const validateProduct = (data) => {
  const errors = [];

  if (!data.name || typeof data.name !== 'string') {
    errors.push('Name is required');
  }

  if (!data.category || typeof data.category !== 'string') {
    errors.push('Category is required');
  }

  if (!data.hsnCode || typeof data.hsnCode !== 'string') {
    errors.push('HSN Code is required');
  }

  if (typeof data.price !== 'number' || data.price < 0) {
    errors.push('Valid price is required');
  }

  if (typeof data.stock !== 'number' || data.stock < 0) {
    errors.push('Valid stock is required');
  }

  if (!data.unit || typeof data.unit !== 'string') {
    errors.push('Unit is required');
  }

  return errors;
};

module.exports = { ProductSchema, validateProduct };
