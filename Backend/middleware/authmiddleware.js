const jwt = require("jsonwebtoken");
const db = require('../config/db');
const tokenBlacklist = new Set();

const authenticateToken = async (req, res, next) => {
    let accessToken;
    
    const authHeader = req.header("Authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
        accessToken = authHeader.split(" ")[1];
    }
    else if (req.cookies && req.cookies.accessToken) {
        accessToken = req.cookies.accessToken;
    }
    else if (req.query && req.query.accessToken) {
        accessToken = req.query.accessToken;
    }

    if (!accessToken) {
        return res.status(401).json({ 
            success: false,
            message: "Access denied. No access token provided",
            errorCode: "MISSING_TOKEN"
        });
    }

    try {
        const secretKey = process.env.JWT_SECRET;
        if (!secretKey) {
            throw new Error("JWT secret key is not configured");
        }

        const decoded = jwt.verify(accessToken, secretKey);

        if (tokenBlacklist.has(accessToken)) {
            return res.status(401).json({
                success: false,
                message: 'Access token has been invalidated',
                errorCode: "TOKEN_REVOKED"
            });
        }

        const userResult = await db.query(
            'SELECT id, name, surname, email, is_admin FROM users WHERE id = $1',
            [decoded.user]
        );

        if (userResult.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "User not found",
                errorCode: "USER_NOT_FOUND"
            });
        }

        req.userId = userResult.rows[0].id; 
        req.user = userResult.rows[0];
        
        console.log(`Authenticated user: ${req.user.email} (ID: ${req.userId})`);
        
        next();
    } catch (error) {
        console.error('Authentication error:', error);
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: "Access token expired",
                errorCode: "TOKEN_EXPIRED",
                solution: "Please refresh your token or log in again"
            });
        }
        else if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: "Invalid access token",
                errorCode: "INVALID_TOKEN",
                details: error.message
            });
        }
        
        res.status(500).json({
            success: false,
            message: "Authentication failed",
            errorCode: "AUTH_FAILURE",
            error: error.message
        });
    }
};

const isAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(500).json({
            success: false,
            message: "Authentication middleware not executed",
            errorCode: "AUTH_MIDDLEWARE_MISSING"
        });
    }

    if (req.user.is_admin === true) {
        console.log(`Admin access granted to: ${req.user.email}`);
        next();
    } else {
        console.warn(`Unauthorized admin access attempt by: ${req.user.email}`);
        res.status(403).json({
            success: false,
            message: "Access denied. Admin privileges required.",
            errorCode: "ADMIN_ACCESS_DENIED",
            user: {
                id: req.user.id,
                email: req.user.email
            }
        });
    }
};

const invalidateToken = (token) => {
    tokenBlacklist.add(token);
    console.log(`Token invalidated: ${token.substring(0, 10)}...`);
};

module.exports = { 
    authenticateToken, 
    isAdmin,
    invalidateToken
};