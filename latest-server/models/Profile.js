/**
 * Profile Model Schema Definition
 * Collection: profiles
 */
const ProfileSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  username: 'string',
  email: 'string',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

module.exports = { ProfileSchema };
