/**
 * User Model Schema Definition
 * Collection: users
 */
const UserSchema = {
  _id: 'string', // MongoDB ObjectId as string
  email: 'string', // Required, unique
  username: 'string', // Required
  passwordHash: 'string', // Hashed password
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

/**
 * Validation rules for user creation
 */
const validateUser = (data) => {
  const errors = [];

  if (!data.email || typeof data.email !== 'string') {
    errors.push('Email is required');
  }

  if (!data.username || typeof data.username !== 'string') {
    errors.push('Username is required');
  }

  if (!data.password || data.password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  return errors;
};

module.exports = { UserSchema, validateUser };
