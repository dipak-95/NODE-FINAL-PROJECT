const Admin = require('../models/Admin');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) return res.status(400).json({ message: 'Email already registered' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const otp = generateOTP();
        const otpExpires = Date.now() + 10 * 60 * 1000; // 10 mins

        const admin = await Admin.create({ name, email, password: hashedPassword, otp, otpExpires });

        await sendEmail({
            email: admin.email,
            subject: 'Verify your account - OTP',
            message: `Your OTP for account verification is ${otp}. It is valid for 10 minutes.`
        });

        res.status(201).json({ message: 'Registration successful. OTP sent to email.', email: admin.email });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const admin = await Admin.findOne({ email });
        if (!admin) return res.status(404).json({ message: 'Admin not found' });
        
        if (admin.isVerified) return res.status(400).json({ message: 'Account already verified' });
        
        if (admin.otp !== otp || admin.otpExpires < Date.now()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        admin.isVerified = true;
        admin.otp = undefined;
        admin.otpExpires = undefined;
        await admin.save();

        res.status(200).json({ message: 'Account verified successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await Admin.findOne({ email });
        if (!admin) return res.status(404).json({ message: 'Invalid credentials' });

        if (!admin.isVerified) return res.status(400).json({ message: 'Please verify your email first' });

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = generateToken(admin._id);
        res.status(200).json({
            message: 'Logged in successfully',
            token,
            admin: { id: admin._id, name: admin.name, email: admin.email, profilePic: admin.profilePic }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const admin = await Admin.findOne({ email });
        if (!admin) return res.status(404).json({ message: 'Admin not found' });

        const otp = generateOTP();
        admin.otp = otp;
        admin.otpExpires = Date.now() + 10 * 60 * 1000;
        await admin.save();

        await sendEmail({
            email: admin.email,
            subject: 'Password Reset - OTP',
            message: `Your OTP for password reset is ${otp}. It is valid for 10 minutes.`
        });

        res.status(200).json({ message: 'OTP sent to email' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const admin = await Admin.findOne({ email });
        if (!admin) return res.status(404).json({ message: 'Admin not found' });

        if (admin.otp !== otp || admin.otpExpires < Date.now()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        admin.password = await bcrypt.hash(newPassword, 10);
        admin.otp = undefined;
        admin.otpExpires = undefined;
        await admin.save();

        res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.uploadProfilePic = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
        
        const admin = await Admin.findById(req.admin._id);
        admin.profilePic = `/uploads/${req.file.filename}`;
        await admin.save();

        res.status(200).json({ message: 'Profile picture updated', profilePic: admin.profilePic });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMe = async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin._id).select('-password');
        res.status(200).json(admin);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
