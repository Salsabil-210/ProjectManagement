const jwt = require('jsonwebtoken');

/**
 * Generate a JWT access token for a user
 * @param {number} userId - The user ID
 * @returns {string} - Access token valid for 24 hours
 */
const generateAccessToken = (userId) => {
    return jwt.sign(
        { user: userId },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
    );
};

/**
 * Generate a JWT refresh token for a user
 * @param {number} userId - The user ID
 * @returns {string} - Refresh token valid for 7 days
 */
const generateRefreshToken = (userId) => {
    return jwt.sign(
        { user: userId },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: '7d' }
    );
};

/**
 * Verify an access token
 * @param {string} token - The access token to verify
 * @returns {object|null} - Decoded token payload or null if invalid
 */
const verifyAccessToken = (token) => {
    try {
        if (!token) {
            return null;
        }
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        console.error('Access token verification error:', error.message);
        return null;
    }
};

/**
 * Verify a refresh token
 * @param {string} token - The refresh token to verify
 * @returns {object|null} - Decoded token payload or null if invalid
 */
const verifyRefreshToken = (token) => {
    try {
        if (!token) {
            return null;
        }
        return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch (error) {
        console.error('Refresh token verification error:', error.message);
        return null;
    }
};

/**
 * Set token cookies in the response
 * @param {object} res - Express response object
 * @param {string} accessToken - Access token
 * @param {string} refreshToken - Refresh token
 */
const setTokenCookies = (res, accessToken, refreshToken) => {
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    };

    res.cookie('accessToken', accessToken, {
        ...cookieOptions,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.cookie('refreshToken', refreshToken, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
};

/**
 * Clear token cookies from the response
 * @param {object} res - Express response object
 */
const clearTokenCookies = (res) => {
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    };

    res.clearCookie('accessToken', cookieOptions);
    res.clearCookie('refreshToken', cookieOptions);
};

/**
 * Extract refresh token from request (body or cookies)
 * @param {object} req - Express request object
 * @returns {string|null} - Refresh token or null if not found
 */
const getRefreshTokenFromRequest = (req) => {
    // Check in request body first
    if (req.body && req.body.refreshToken) {
        return req.body.refreshToken;
    }
    if (req.body && req.body.refreshtoken) {
        return req.body.refreshtoken;
    }

    // Check in cookies
    if (req.cookies && req.cookies.refreshToken) {
        return req.cookies.refreshToken;
    }
    if (req.cookies && req.cookies.refreshtoken) {
        return req.cookies.refreshtoken;
    }

    return null;
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
    setTokenCookies,
    clearTokenCookies,
    getRefreshTokenFromRequest
};
