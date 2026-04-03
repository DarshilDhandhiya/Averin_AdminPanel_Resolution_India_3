/**
 * Notification Model Schema Definition
 * Collection: notifications
 */
const NotificationSchema = {
  _id: 'string', // MongoDB ObjectId as string
  userId: 'string', // Reference to users._id
  title: 'string',
  message: 'string',
  type: 'string', // 'info' | 'success' | 'warning' | 'error' | 'lead_assigned'
  link: 'string',
  read: 'boolean',
  createdAt: 'string', // ISO timestamp
  updatedAt: 'string', // ISO timestamp
};

module.exports = { NotificationSchema };
