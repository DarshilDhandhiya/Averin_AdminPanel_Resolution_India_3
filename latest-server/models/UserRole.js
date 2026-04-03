/**
 * UserRole Model Schema Definition
 * Collection: user_roles
 */
const UserRoleSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  role: 'string', // 'admin' | 'user'
  isActive: 'boolean',
  createdAt: 'string', // ISO timestamp
};

module.exports = { UserRoleSchema };
