const User = require('../models/user');
const jwt = require("jsonwebtoken");
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { sendOtpEmail } = require('../utils/emailService');
require('dotenv').config();

const otpStore = {}

exports.registerUser = async (req , res ) => {
    try {
        const {username, email, password, role} = req.body;
        console.log(username);
        console.log(email);
        console.log(password);
        console.log(role)
        if (!username) {
            return res.status(400).json({status:false, message:"Username field is required"});

        }
        
        if (username.trim().length < 3 || username.trim() === "" ) {
            return res.status(400).json({status:false, message:"Username should be alteast 3 characters long"})
        }

        if (!email || email.trim() === "") {
            return res.status(400).json({status:false, message:"email field is required"});

        }

        if (!email.includes('@') || !email.endsWith("gmail.com")) {
            return res.status(400).json({status:false, message: "Incorrect email format"})
        }

        const emailRegex = /^[A-Za-z0-9][A-Za-z0-9._%+-]*@gmail\.com$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({status:false, message:"Email must be a valid Gmail address and cannot start with special characters"})
        }

        if (!password || password.trim() === "") {
            return res.status(400).json({
                status: false,
                message: "Password is required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                status: false,
                message: "Password must be at least 8 characters long"
            });
        }

        let hasUppercase = false;
        for (let char of password) {
            if (char >= "A" && char <= "Z") {
                hasUppercase = true;
                break;
            }
        }
        if (!hasUppercase) {
            return res.status(400).json({
                status: false,
                message: "Password must contain at least one uppercase letter"
            });
        }

        let hasNumber = false;
        for (let char of password) {
            if (char >= "0" && char <= "9") {
                hasNumber = true;
                break;
            }
        }
        if (!hasNumber) {
            return res.status(400).json({
                status: false,
                message: "Password must contain at least one number"
            });
        }

        const existingUser = await User.findOne({where : {email}})
        if (existingUser) {
            return res.status(400).json({status:false, message: "User already registered" })
        }

             
     let savedImagePath = null;

        if (req.files && req.files.profilePic) {
            const image = req.files.profilePic;

            
            const uploadDir = path.join(__dirname, "../uploads");
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir);
            }

           
            const fileName = `profile-${Date.now()}-${image.name}`;
            const filePath = path.join(uploadDir, fileName);

          
            await image.mv(filePath);

        
            savedImagePath = `/uploads/${fileName}`;
            console.log(savedImagePath);
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            email,
            password: hashedPassword,
            role: role || "user",
            profileImage: savedImagePath
        });

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(201).json({
            status: true,
            message: "User registered successfully",
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                token
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: false,
            message: "Registration failed",
            error: error.message
        }); 
    }
}

exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || email.trim() === "") {
            return res.status(400).json({status:false, message:"email field is missing"})
        }
        
         if (!email.includes("@") || !email.endsWith("gmail.com")) {
            return res.status(400).json({
                status: false,
                message: "Email must be a valid Gmail address (example@gmail.com)"
            });
        }

        if (!password || password.trim() === "") {
            return res.status(400).json({
                status: false,
                message: "Password is required"
            });
        }


         const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(404).json({
                status: false,
                message: "Email is not registered"
            });
        }

        const matchPassword = await bcrypt.compare(password, user.password);
        if (!matchPassword) {
            return res.status(400).json({
                status: false,
                message: "Incorrect password"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        const otp = Math.floor(100000 + Math.random() * 900000);

       
        otpStore[email] = {
            otp,
            expiresIn: Date.now() + 1 * 60 * 1000
        };

        console.log(otpStore)
        
        await sendOtpEmail(email, otp);

        return res.status(200).json({
            status: true,
            message: "Login successful",
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({
            status: false,
            message: "Login failed",
            error: error.message
        });
    }
};

exports.verifyEmail = async (req, res) => { 
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                status: false,
                message: "Email is required"
            });
        }

        const emailid = await User.findOne({where: {email}});

        if(!emailid){
            return res.json({status:false, message:"email id is not registered"})
        }

        const otp = Math.floor(100000 + Math.random() * 900000);

       
        otpStore[email] = {
            otp,
            expiresAt:Date.now() + 1 * 60 * 1000
        };

        
        await sendOtpEmail(email, otp)

        return res.status(200).json({
            status: true,
            message: "OTP sent to email successfully"
        });

    } catch (error) {
        console.error("Verify Email Error:", error);
        return res.status(500).json({
            status: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};

exports.verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                status: false,
                message: "Email and OTP are required"
            });
        }



        const storedOtp = otpStore[email];
        console.log(storedOtp);

        if (!storedOtp) {
            return res.status(400).json({
                status: false,
                message: "OTP not found. Please request again."
            });
        }

       

        if (Date.now() > storedOtp.expiresIn) {
            delete otpStore[email];  
            return res.status(400).json({
                status: false,
                message: "OTP expired. Please request a new one."
            });
        }

        if (parseInt(otp) !== storedOtp.otp) {
            return res.status(400).json({
                status: false,
                message: "Incorrect OTP"
            });
        }

        
        delete otpStore[email];

        return res.status(200).json({
            status: true,
            message: "Email verified successfully"
        });

    } catch (error) {
        console.error("Verify OTP Error:", error);
        return res.status(500).json({
            status: false,
            message: "OTP verification failed",
            error: error.message
        });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { email, oldPassword, newPassword, confirmNewPassword } = req.body;


        if (!email || email.trim() === "") {
            return res.status(400).json({ status: false, message: "Invalid email id" });
        }

        if (!oldPassword || oldPassword.trim() === "") {
            return res.status(400).json({ status: false, message: "Old password field value is missing." });
        }

        if (!newPassword || newPassword.trim() === "") {
            return res.status(400).json({ status: false, message: "New password field is missing." });
        }

        if (!confirmNewPassword || confirmNewPassword.trim() === "") {
            return res.status(400).json({ status: false, message: "Confirm password field is missing." });
        }

      
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(200).json({ status: false, message: "Email id not registered." });
        }

       
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(403).json({ status: false, message: "Old password is incorrect." });
        }

         if (newPassword.length < 8) {
            return res.status(400).json({
                status: false,
                message: "Password must be at least 8 characters long"
            });
        }

        let hasUppercase = false;
        for (let char of newPassword) {
            if (char >= "A" && char <= "Z") {
                hasUppercase = true;
                break;
            }
        }
        if (!hasUppercase) {
            return res.status(400).json({
                status: false,
                message: "Password must contain at least one uppercase letter"
            });
        }

        let hasNumber = false;
        for (let char of newPassword) {
            if (char >= "0" && char <= "9") {
                hasNumber = true;
                break;
            }
        }
        if (!hasNumber) {
            return res.status(400).json({
                status: false,
                message: "Password must contain at least one number"
            });
        }


        
        if (newPassword !== confirmNewPassword) {
            return res.status(400).json({ status: false, message: "New password and confirm password do not match." });
        }

        
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        
        await User.update(
            { password: hashedNewPassword },
            { where: { email } }
        );

        return res.status(200).json({
            status: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change Password Error:", error);
        return res.status(500).json({
            status: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const {email, newPassword, confirmPassword} = req.body;

        if(!email || email.trim() === "" ) {
            return res.status(400).json({status:false, message: "email field is missing"})
        }

        if(!newPassword || newPassword.trim() === " ") {
            return res.status(400).json({status:false, message:"new password is missing"})
        }

         if (newPassword.length < 8) {
            return res.status(400).json({
                status: false,
                message: "Password must be at least 8 characters long"
            });
        }

        let hasUppercase = false;
        for (let char of newPassword) {
            if (char >= "A" && char <= "Z") {
                hasUppercase = true;
                break;
            }
        }
        if (!hasUppercase) {
            return res.status(400).json({
                status: false,
                message: "Password must contain at least one uppercase letter"
            });
        }

        let hasNumber = false;
        for (let char of newPassword) {
            if (char >= "0" && char <= "9") {
                hasNumber = true;
                break;
            }
        }
        if (!hasNumber) {
            return res.status(400).json({
                status: false,
                message: "Password must contain at least one number"
            });
        }


        if ( !confirmPassword || confirmPassword.trim() === "") {
            return res.status(400).json({status:false, message:"confirm password field is missing"})
        }

        if(newPassword != confirmPassword) {
            return res.status(400).json({status:false, message:"Password doesn't match"})
        }

        const emailid = await User.findOne({where: {email}});

        if (!emailid) {
            return res.status(400).json({status:true, message: "Email is not registered"})
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        
        await User.update(
            { password: hashedNewPassword },
            { where: { email } }
        );

        return res.status(200).json({
            status: true,
            message: "Password changed successfully"
        });


    } catch (error) {
        console.error("Change Password Error:", error);
        return res.status(500).json({
            status: false,
            message: "Something went wrong",
            error: error.message
        }); 
    }
}