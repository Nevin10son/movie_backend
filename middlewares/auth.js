const jwt = require("jsonwebtoken");

exports.verifyToken = (req, res, next) => {
    try {
        const token = req.headers.token;
        console.log(token)
        if (!token) {
            return res.status(401).json({ status: false, message: "Unauthorized access" });
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                return res.status(401).json({ status: false, message: "Invalid or expired token" });
            }
            next();
        });

    } catch (error) {
        res.status(500).json({ status: false, message: "Token verification failed", error: error.message });
    }
};

