const express = require('express');
const router = express.Router();
const {
  signup,
  signin,
  getUser,
  signout,
  updatePassword,
} = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/auth');
const { validateSignup, validateSignin, sanitizeBody } = require('../middlewares/validation');

// Public routes
router.post('/signup', sanitizeBody, validateSignup, signup);
router.post('/signin', sanitizeBody, validateSignin, signin);

// Protected routes
router.get('/user', authMiddleware, getUser);
router.post('/signout', authMiddleware, signout);
// Changed from PUT to POST for IIS compatibility
router.post('/update-password', authMiddleware, sanitizeBody, updatePassword);

module.exports = router;
