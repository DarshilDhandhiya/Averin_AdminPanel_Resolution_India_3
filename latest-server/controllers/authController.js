const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDB } = require('../config/database');
const {
  generateId,
  apiResponse,
  sanitizeDocument,
  getCurrentTimestamp,
  isValidEmail,
} = require('../utils/helpers');

/**
 * Sign up a new user
 * POST /api/auth/signup
 */
const signup = async (req, res) => {
  try {
    const { email, password, username } = req.body;
    const db = getDB();

    // Check if user exists
    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return res.status(400).json(
        apiResponse(null, { message: 'User with this email already exists.' })
      );
    }

    // Check if username is taken
    const existingUsername = await db.collection('users').findOne({ username });
    if (existingUsername) {
      return res.status(400).json(
        apiResponse(null, { message: 'Username is already taken.' })
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const timestamp = getCurrentTimestamp();
    const userId = generateId();

    // Create user
    const user = {
      _id: userId,
      email,
      username,
      passwordHash,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await db.collection('users').insertOne(user);

    // Check if this is the first user (make admin)
    const userCount = await db.collection('users').countDocuments();
    const role = userCount === 1 ? 'admin' : 'user';

    // Create user role
    const userRole = {
      _id: generateId(),
      userId,
      role,
      isActive: true,
      createdAt: timestamp,
    };
    await db.collection('user_roles').insertOne(userRole);

    // Create profile
    const profile = {
      _id: generateId(),
      userId,
      username,
      email,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    await db.collection('profiles').insertOne(profile);

    // Generate JWT token
    const token = jwt.sign(
      { _id: userId, email, username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json(
      apiResponse({
        user: { _id: userId, email, username },
        token,
      })
    );
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Sign in a user
 * POST /api/auth/signin
 */
const signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getDB();

    // Find user
    const user = await db.collection('users').findOne({ email });
    if (!user) {
      return res.status(401).json(
        apiResponse(null, { message: 'Invalid email or password.' })
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json(
        apiResponse(null, { message: 'Invalid email or password.' })
      );
    }

    // Check if user is active
    const userRole = await db.collection('user_roles').findOne({
      userId: user._id,
      isActive: true,
    });

    if (!userRole) {
      return res.status(403).json(
        apiResponse(null, { message: 'Your account has been deactivated.' })
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      { _id: user._id, email: user.email, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json(
      apiResponse({
        user: sanitizeDocument(user),
        token,
      })
    );
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Get current authenticated user
 * GET /api/auth/user
 */
const getUser = async (req, res) => {
  try {
    const db = getDB();

    // Get user details
    const user = await db.collection('users').findOne({ _id: req.user._id });

    if (!user) {
      return res.status(404).json(
        apiResponse(null, { message: 'User not found.' })
      );
    }

    // Get user role
    const userRole = await db.collection('user_roles').findOne({
      userId: req.user._id,
    });

    res.json(
      apiResponse({
        user: {
          ...sanitizeDocument(user),
          role: userRole?.role || 'user',
          isActive: userRole?.isActive || false,
        },
      })
    );
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Sign out (invalidate token on client side)
 * POST /api/auth/signout
 */
const signout = async (req, res) => {
  try {
    // JWT tokens are stateless, so we just return success
    // The client should remove the token from storage
    res.json(apiResponse({ success: true }));
  } catch (error) {
    console.error('Signout error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

/**
 * Update user password
 * PUT /api/auth/password
 */
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const db = getDB();

    // Find user
    const user = await db.collection('users').findOne({ _id: req.user._id });
    if (!user) {
      return res.status(404).json(
        apiResponse(null, { message: 'User not found.' })
      );
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json(
        apiResponse(null, { message: 'Current password is incorrect.' })
      );
    }

    // Hash new password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // Update password
    await db.collection('users').updateOne(
      { _id: req.user._id },
      {
        $set: {
          passwordHash,
          updatedAt: getCurrentTimestamp(),
        },
      }
    );

    res.json(apiResponse({ success: true }));
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json(apiResponse(null, error));
  }
};

module.exports = {
  signup,
  signin,
  getUser,
  signout,
  updatePassword,
};
