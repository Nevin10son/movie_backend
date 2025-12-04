const express = require('express')
const router = express.Router();
const AuthController = require('../controllers/authController')
const {verifyToken} = require("../middlewares/auth")

router.post('/registerUser', AuthController.registerUser);
router.post('/loginUser', AuthController.loginUser);
router.post('/verifyEmail', AuthController.verifyEmail);
router.post('/verifyOtp', AuthController.verifyOtp);
router.put('/changePassword', verifyToken, AuthController.changePassword);
router.put('/forgotPassword', AuthController.forgotPassword);


module.exports = router;