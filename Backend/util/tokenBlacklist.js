/**
 * Shared token blacklist — singleton Set used by both
 * authController (to blacklist on logout) and
 * authmiddleware (to reject blacklisted tokens).
 *
 * NOTE: This is an in-memory store. Tokens are lost on server restart.
 * For production at scale, consider Redis or a database-backed store.
 */
const tokenBlacklist = new Set();

/**
 * Add a token to the blacklist.
 * @param {string} token
 */
const blacklistToken = (token) => {
    if (token) {
        tokenBlacklist.add(token);
    }
};

/**
 * Check whether a token has been blacklisted.
 * @param {string} token
 * @returns {boolean}
 */
const isTokenBlacklisted = (token) => {
    return tokenBlacklist.has(token);
};

module.exports = {
    blacklistToken,
    isTokenBlacklisted,
};
