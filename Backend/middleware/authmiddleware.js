const jwt = require("jsonwebtoken");
const db = require('../config/db');
const cookie = require('cookie-parser');
const tokenBlacklist = new Set();

const authenticateToken = async (req, res, next) => {
    let accessToken;
    if (req.header("Authorization")) {
        accessToken = req.header("Authorization").replace("Bearer ", "");
    } else if (req.cookies && req.cookies.accessToken) {
        accessToken = req.cookies.accessToken;
    }

    if (!accessToken) {
        return res.status(401).json({ 
            success: false,
            message: "Access denied. No access token provided" 
        });
    }

    try {
        const secretKey = process.env.JWT_SECRET;
        const decoded = jwt.verify(accessToken, secretKey);

        if (tokenBlacklist.has(accessToken)) {
            return res.status(401).json({
                success: false,
                message: 'Access token has been invalidated. Please log in again.'
            });
        }

        const userResult = await db.query(
            'SELECT id, name, surname, email, is_admin FROM users WHERE id = $1',
            [decoded.user]
        );

        if (userResult.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        req.userId = userResult.rows[0].id; 
        req.user = userResult.rows[0]; 
        
        next();
    } catch (error) {
        console.error('Authentication error:', error);
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: "Access token expired. Please refresh your token."
            });
        }
        
        res.status(401).json({
            success: false,
            message: "Invalid access token."
        });
    }
};

const isAdmin = (req, res, next) => {
    if (req.user && req.user.is_admin === true) {
        next();
    } else {
        res.status(403).json({
          success: false,
          message: "Access denied. Admin privileges required." });
    }
};



module.exports = { 
    authenticateToken, 
    isAdmin,
};