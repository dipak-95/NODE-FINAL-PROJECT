const express = require('express');
const { register, verifyOTP, login, forgotPassword, resetPassword, uploadProfilePic, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/verify-otp', verifyOTP);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/upload-profile-pic', protect, upload.single('profilePic'), uploadProfilePic);
router.get('/me', protect, getMe);

module.exports = router;
