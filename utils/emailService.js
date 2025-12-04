
const nodemailer = require("nodemailer");
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.sendOtpEmail = async (email, otp) => {
    const mailOptions = {
        from: `"Security Alert" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Login Successful - Email Verification Required",
        html: `
        <div style="font-family: Arial, sans-serif; background:#f4f4f4; padding:20px;">
            <div style="
                max-width:500px;
                margin:auto;
                background:white;
                padding:25px;
                border-radius:8px;
                box-shadow:0 2px 10px rgba(0,0,0,0.1);
            ">
                <h2 style="color:#333; text-align:center;">Verify Your Login</h2>

                <p style="font-size:15px; color:#555;">
                    Your account login was successful.  
                    To continue, please verify your email address using the OTP below:
                </p>

                <div style="
                    text-align:center;
                    margin:20px 0;
                    padding:15px;
                    background:#e7f3ff;
                    border-radius:6px;
                ">
                    <span style="
                        font-size:32px;
                        font-weight:bold;
                        letter-spacing:5px;
                        color:#2c3e50;
                    ">
                        ${otp}
                    </span>
                </div>

                <p style="font-size:14px; color:#555;">
                    This OTP is valid for 5 minutes.  
                    If this login wasn't initiated by you, please reset your password immediately.
                </p>

                <div style="margin-top:25px; text-align:center;">
                    <p style="font-size:13px; color:#888;">
                        Stay safe,<br>
                        <strong>Your App Team</strong>
                    </p>
                </div>

                <p style="font-size:12px; color:#aaa; margin-top:25px; text-align:center;">
                    © ${new Date().getFullYear()} Your App Name. All rights reserved.
                </p>
            </div>
        </div>
        `
    };

    return await transporter.sendMail(mailOptions);
};
