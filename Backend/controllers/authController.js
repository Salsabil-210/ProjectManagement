const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { generateSecureToken } = require('../util/passwordUtils');
const cookie = require ('cookie-parser');
const winston = require('winston');
const tokenBlacklist = new Set();
const failedLoginAttempts = {};
const isAdmin = require('../middleware/authmiddleware');
const { boolean } = require('joi');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.Console(),
    ],
});

const generateAccessToken = (userId) => {
    return jwt.sign(
      { user: userId },                     
      process.env.JWT_SECRET,              
      { expiresIn: '15m' }                
    );
  };
  
  const generateRefreshToken = (userId) => {
    return jwt.sign(
        { user: userId },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: '7d' }
    );
};

const verifyToken = (token) => {
    try {
        if (!token) {
            return null;
        }
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        console.error('Token verification error:', error);
        return null;
    }
};

const strictPasswordRegex = /^(?=.*[A-Za-z])[A-Za-z\d\W]{6,20}$/;

const generateEmailVerificationToken = () => {
    return generateSecureToken();
};

const validateSecureToken = (providedToken, storedToken) => {
    if (!providedToken || !storedToken) return false;
    return crypto.timingSafeEqual(
        Buffer.from(providedToken, 'utf8'),
        Buffer.from(storedToken, 'utf8')
    );
};

// const isTokenExpired = (expiresAt) => {
//     return new Date() > new Date(expiresAt);
// };


exports.register = async (req, res) => {
    try {
        const { name, surname, email, password, is_admin} = req.body;
        
        const existingUser = await db.query(
            'SELECT id FROM users WHERE email = $1', 
            [email]
        ); 
        
        if(is_admin == false){
            return res.status(403).json({
                sucess: false,
                message:`Only admin can register`
            });

        }
        
        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Email already exists"
            });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await db.query(
            `INSERT INTO users (name, surname, email, password, is_admin) 
             VALUES ($1, $2, $3, $4,$5) 
             RETURNING id, name, surname, email, created_at, is_admin`,
            [name, surname, email, hashedPassword,is_admin]
        );
        
        const user = newUser.rows[0];
        const token = generateAccessToken(user.id);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: user,
            token
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error creating user' 
        });
    }
};

exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const userResult = await db.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (!failedLoginAttempts[email]) {
            failedLoginAttempts[email] = 0;
        }

        if (userResult.rows.length === 0) {
            failedLoginAttempts[email] += 1;
            if (failedLoginAttempts[email] > 5) {
                logger.warn(`it maight be Brute force : More than 5 failed login attempts for email: ${email}`);
            }
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = userResult.rows[0];
        const isPasswordcorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordcorrect) {
            failedLoginAttempts[email] += 1;
            if (failedLoginAttempts[email] > 5) {
                logger.warn(`Brute force detected: More than 5 failed login attempts for email: ${email}`);
            }
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        failedLoginAttempts[email] = 0;

        const accesstoken = generateAccessToken(user.id);
        const refreshtoken = generateRefreshToken(user.id);

        res.cookie('accessToken', accesstoken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 20 * 60 * 60 * 1000
        });
        
        res.cookie('refreshtoken', refreshtoken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 
        });

        const { password: _, ...userWithoutPassword } = user;

        res.json({
            success: true,
            message: 'Login successful',
            data: userWithoutPassword,
            is_admin :user.is_admin,
            accesstoken,
            refreshtoken
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.logout = async (req, res) => {
    try {
    const {refreshtoken } = req.cookies;
    let accesstoken;

        if (req.cookies && req.cookies.accesstoken) {
            accesstoken = req.cookies.accesstoken;
        }
        if (!accesstoken && req.body && req.body.accesstoken) {
            accesstoken = req.body.accesstoken;
        }
        if (accesstoken) {
            tokenBlacklist.add(accesstoken);
        }
        res.clearCookie('accesstoken',accesstoken,{
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });

        res.clearCookie ('refreshtoken',refreshtoken,{
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });

        res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during logout'
        });
    }
};

exports.updateUsers = async (req, res) => {
    try {
        console.log('Request body:', req.body); 
        const { name, surname, email, password, is_admin } = req.body;
        const userId = req.user.id;
        console.log('User ID to update:', userId); 

        if (email) {
            console.log('Checking email availability...'); 
            const existingUser = await db.query(
                'SELECT id FROM users WHERE email = $1 AND id != $2',
                [email, userId]
            );
            
            if (existingUser.rows.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already in use'
                });
            }
        }

        console.log('Fetching current user data...'); 
        const currentUser = await db.query(
            'SELECT * FROM users WHERE id = $1',
            [userId]
        );
        
        if (currentUser.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const updatedName = name || currentUser.rows[0].name;
        const updatedSurname = surname || currentUser.rows[0].surname;
        const updatedEmail = email || currentUser.rows[0].email;
        const updatedIsAdmin = is_admin !== undefined ? is_admin : currentUser.rows[0].is_admin;
        console.log('Password update:', password ? 'Yes' : 'No'); 
        const updatedPassword = password ? await bcrypt.hash(password, 10) : currentUser.rows[0].password;

        console.log('Executing update query...'); 
        const updateResult = await db.query(
            `UPDATE users 
             SET name = $1, surname = $2, email = $3, 
                 is_admin = $4, password = $5 
             WHERE id = $6`,
            [updatedName, updatedSurname, updatedEmail, 
             updatedIsAdmin, updatedPassword, userId]
        );

        console.log('Update result:', updateResult.rowCount); 
        
        if (updateResult.rowCount === 0) {
            return res.status(400).json({
                success: false,
                message: 'No changes made or user not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: {
                id: userId,
                name: updatedName,
                surname: updatedSurname,
                email: updatedEmail,
                is_admin: updatedIsAdmin
            }
        });

    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.addUser = async (req, res) => {
    try {

        const { name, surname, email, password, is_admin } = req.body;

        if (!name || !surname || !email || !password || typeof is_admin !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'All fields (name, surname, email, password, is_admin) are required.'
            });
        }

        const existingUser = await db.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );
        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await db.query(
            `INSERT INTO users (name, surname, email, password, is_admin) 
             VALUES ($1, $2, $3, $4, $5) 
             RETURNING id, name, surname, email, is_admin, created_at`,
            [name, surname, email, hashedPassword, is_admin]
        );

        res.status(201).json({
            success: true,
            message: 'User added successfully',
            data: newUser.rows[0]
        });
    } catch (error) {
        console.error('Error adding user:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding user'
        });
    }
};

exports.deleteUser = async (req,res)=>{
    try{
      const {userId}=req.params;
      
      await db.query('BEGIN');
      
      try {
        await db.query(
          `DELETE FROM tasks WHERE user_id = $1`,
          [userId]
        );
                await db.query(
          `DELETE FROM project_users WHERE user_id = $1`,
          [userId]
        );
        
        const result = await db.query(
          `DELETE FROM users WHERE id = $1 RETURNING id`,
          [userId]
        );
    
        if(result.rows.length === 0){
            await db.query('ROLLBACK');
            return res.status(404).json({
                sucess: false,
                message: `User Not found to delete`
            });
        }
        
        await db.query('COMMIT');
        
        res.status(200).json({
            sucess: true,
            message: `User deleted Successfully`
        });
        
      } catch (innerError) {
        await db.query('ROLLBACK');
        throw innerError;
      }
  
    } catch(error){
      console.log('Error deleting the user:', error);
      res.status(500).json({
          sucess: false,
          message: `Error deleting the user: ${error.message}`
      });
    }
  }

exports.verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Verification token is required'
            });
        }

        const userResult = await db.query(
            'SELECT * FROM users WHERE email_verification_token = $1',
            [token]
        );

        if (userResult.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired verification token'
            });
        }

        const user = userResult.rows[0];

        if (!validateSecureToken(token, user.email_verification_token)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid verification token'
            });
        }

        await db.query(
            'UPDATE users SET email_verified = true, email_verification_token = NULL WHERE id = $1',
            [user.id]
        );

        res.json({
            success: true,
            message: 'Email verified successfully'
        });

    } catch (error) {
        console.error('Error verifying email:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false,
                message: "Please provide a valid email address" 
            });
        }

        // Check if user exists
        const userResult = await db.query(
            'SELECT id, name, email FROM users WHERE email = $1',
            [email]
        );
        
        // Always return success to prevent email enumeration attacks
        if (userResult.rows.length === 0) {
            return res.status(200).json({ 
                success: true,
                message: "If this email exists, a reset code was sent to your email." 
            });
        }

        const user = userResult.rows[0];
        
        // Generate 6-digit reset code
        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        const resetCodeExpires = new Date(Date.now() + 3 * 60 * 1000); // 3 minutes

        // Update user with reset code
        await db.query(
            'UPDATE users SET reset_password_code = $1, reset_password_code_expires = $2 WHERE id = $3',
            [resetCode, resetCodeExpires, user.id]
        );

        // Configure email transporter
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.FROM_EMAIL,
                pass: process.env.GMAIL_APP_PASSWORD,
            },
        });

        // Send email with reset code
        const mailOptions = {
            from: process.env.FROM_EMAIL,
            to: email,
            subject: "Password Reset Code - Task Management System",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">Password Reset Request</h2>
                    <p>Hello ${user.name},</p>
                    <p>You requested a password reset for your account. Here is your reset code:</p>
                    <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
                        <h1 style="color: #007bff; font-size: 32px; margin: 0; letter-spacing: 5px;">${resetCode}</h1>
                    </div>
                    <p><strong>Important:</strong></p>
                    <ul>
                        <li>This code will expire in 3 minutes</li>
                        <li>Do not share this code with anyone</li>
                        <li>If you didn't request this, please ignore this email</li>
                    </ul>
                    <p>Best regards,<br>Task Management Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        // Log the reset attempt for security
        logger.info(`Password reset code sent to email: ${email}`);

        res.status(200).json({ 
            success: true,
            message: "Reset code sent to your email. Please check your inbox." 
        });
    } catch (error) {
        console.error("Forgot Password Error:", error);
        
        // Log error for debugging
        logger.error(`Password reset error for email ${req.body.email}:`, error);
        
        res.status(500).json({ 
            success: false,
            message: "Unable to send reset code. Please try again later." 
        });
    }
};

exports.verifyResetCode = async (req, res) => {
    try {
        const { email, code } = req.body;

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false,
                message: "Please provide a valid email address" 
            });
        }

        // Validate code format (6 digits)
        if (!code || !/^\d{6}$/.test(code)) {
            return res.status(400).json({ 
                success: false,
                message: "Please provide a valid 6-digit reset code" 
            });
        }

        // Check if user exists and has reset code
        const userResult = await db.query(
            'SELECT id, email, reset_password_code, reset_password_code_expires FROM users WHERE email = $1',
            [email]
        );

        if (userResult.rows.length === 0) {
            return res.status(400).json({ 
                success: false,
                message: "No reset request found for this email" 
            });
        }

        const user = userResult.rows[0];

        // Check if reset code exists
        if (!user.reset_password_code || !user.reset_password_code_expires) {
            return res.status(400).json({ 
                success: false,
                message: "No reset code found. Please request a new one." 
            });
        }

        // Check if code has expired
        if (new Date() > new Date(user.reset_password_code_expires)) {
            // Clear expired code
            await db.query(
                'UPDATE users SET reset_password_code = NULL, reset_password_code_expires = NULL WHERE id = $1',
                [user.id]
            );
            
            return res.status(400).json({ 
                success: false,
                message: "Reset code has expired. Please request a new one." 
            });
        }

        // Verify the code
        if (user.reset_password_code !== code) {
            return res.status(400).json({ 
                success: false,
                message: "Invalid reset code. Please check and try again." 
            });
        }

        // Log successful verification
        logger.info(`Reset code verified successfully for email: ${email}`);

        res.status(200).json({ 
            success: true,
            message: "Reset code verified successfully. You can now set your new password." 
        });
    } catch (error) {
        console.error("Verify Code Error:", error);
        logger.error(`Reset code verification error for email ${req.body.email}:`, error);
        
        res.status(500).json({ 
            success: false,
            message: "Unable to verify code. Please try again later." 
        });
    }
};

exports.setNewPassword = async (req, res) => {
    try {
        const { email, code, newPassword } = req.body;

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false,
                message: "Please provide a valid email address" 
            });
        }

        // Validate code format (6 digits)
        if (!code || !/^\d{6}$/.test(code)) {
            return res.status(400).json({ 
                success: false,
                message: "Please provide a valid 6-digit reset code" 
            });
        }

        // Validate new password
        if (!newPassword || !strictPasswordRegex.test(newPassword)) {
            return res.status(400).json({
                success: false,
                message: "Password must be 6-20 characters, contain at least one letter, and not be only digits or symbols."
            });
        }

        // Check if user exists and has reset code
        const userResult = await db.query(
            'SELECT id, email, reset_password_code, reset_password_code_expires FROM users WHERE email = $1',
            [email]
        );

        if (userResult.rows.length === 0) {
            return res.status(400).json({ 
                success: false,
                message: "No reset request found for this email" 
            });
        }

        const user = userResult.rows[0];

        // Check if reset code exists
        if (!user.reset_password_code || !user.reset_password_code_expires) {
            return res.status(400).json({ 
                success: false,
                message: "No reset code found. Please request a new one." 
            });
        }

        // Check if code has expired
        if (new Date() > new Date(user.reset_password_code_expires)) {
            // Clear expired code
            await db.query(
                'UPDATE users SET reset_password_code = NULL, reset_password_code_expires = NULL WHERE id = $1',
                [user.id]
            );
            
            return res.status(400).json({ 
                success: false,
                message: "Reset code has expired. Please request a new one." 
            });
        }

        // Verify the code
        if (user.reset_password_code !== code) {
            return res.status(400).json({ 
                success: false,
                message: "Invalid reset code. Please check and try again." 
            });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        
        // Update password and clear reset code
        await db.query(
            'UPDATE users SET password = $1, reset_password_code = NULL, reset_password_code_expires = NULL WHERE id = $2',
            [hashedPassword, user.id]
        );

        // Log successful password reset
        logger.info(`Password reset successfully for email: ${email}`);

        res.status(200).json({ 
            success: true,
            message: "Password reset successfully. You can now login with your new password." 
        });
    } catch (error) {
        console.error("Set Password Error:", error);
        logger.error(`Password reset error for email ${req.body.email}:`, error);
        
        res.status(500).json({ 
            success: false,
            message: "Unable to reset password. Please try again later." 
        });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const userResult = await db.query(
            'SELECT id, name, surname, email, is_admin, created_at FROM users WHERE id = $1',
            [req.user.id]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ 
                success: false,
                message: 'User not found' 
            });
        }

        const user = userResult.rows[0];

        const projectsResult = await db.query(
            'SELECT id, name, description FROM projects WHERE admin_id = $1',
            [user.id]
        );

        const tasksResult = await db.query(
            'SELECT id, name, status, is_completed FROM tasks WHERE user_id = $1',
            [user.id]
        );

        res.json({
            ...user,
            projects: projectsResult.rows,
            assignedTasks: tasksResult.rows
        });
    } catch (error) {
        console.error('Error getting profile:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        const userResult = await db.query(
            'SELECT * FROM users WHERE id = $1',
            [userId]
        );
        
        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const user = userResult.rows[0];

        const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
        
        if (!isCurrentPasswordValid) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await db.query(
            'UPDATE users SET password = $1 WHERE id = $2',
            [hashedPassword, user.id]
        );

        res.json({
            success: true,
            message: 'Password changed successfully'
        });

    } catch (error) {
        console.error('Error changing password:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        if (!req.user.is_admin) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin privileges required.'
            });
        }

        const users = await db.query(
            'SELECT id, name, surname, email, is_admin, created_at FROM users ORDER BY created_at DESC'
        );

        res.json({
            success: true,
            data: users.rows
        });

    } catch (error) {
        console.error('Error getting all users:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

exports.refreshToken = async (req, res) => {
    try {
        const { refreshtoken } = req.body;
        
        if (!refreshtoken) {
            return res.status(401).json({
                success: false,
                message: 'No refresh token provided'
            });
        }

        let payload;
        try {
            payload = jwt.verify(refreshtoken, process.env.REFRESH_TOKEN_SECRET);
        } catch (err) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired refresh token'
            });
        }

        // Verify user still exists
        const user = await db.query('SELECT id FROM users WHERE id = $1', [payload.user]);
        if (user.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'User no longer exists'
            });
        }

        const newAccessToken = generateAccessToken(payload.user);
        const newRefreshToken = generateRefreshToken(payload.user);

        res.cookie('accessToken', newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000 // 15 minutes
        });

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.status(200).json({
            success: true,
            accesstoken: newAccessToken,
            refreshtoken: newRefreshToken
        });
    } catch (error) {
        console.error('Refresh token error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};



