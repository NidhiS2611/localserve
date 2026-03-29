const express = require('express');
const router = express.Router();
const { signup, login,logout,refreshToken,forgotpassword,resetpassword,verifyotp } = require('../controller/Authcontroller');
const passport = require("../utils/goggleauth");
const authMiddleware = require('../middleware/authmiddleware');
router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh-token',refreshToken);
router.post('/forgot-password', forgotpassword);
router.post('/reset-password', resetpassword);
router.post('/verify-otp', verifyotp);





module.exports = router;