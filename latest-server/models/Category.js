/**
 * Category Model Schema Definition
 * Collection: categories
 */
const CategorySchema = {
  _id: 'string', // MongoDB ObjectId as string
  name: 'string', // Required, unique
  description: 'string',
  image: 'string',
  filters: 'array', // string[]
  createdBy: 'string',
  updatedBy: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

/**
 * Validation rules for category creation
 */
const validateCategory = (data) => {
  const errors = [];

  if (!data.name || typeof data.name !== 'string') {
    errors.push('Name is required');
  }

  return errors;
};

module.exports = { CategorySchema, validateCategory };
