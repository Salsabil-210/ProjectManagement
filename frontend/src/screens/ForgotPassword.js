import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { forgotPassword, verifyResetCode, setNewPassword as apiSetNewPassword } from '../services/authApi';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: email, 2: code, 3: new password
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [codeExpiryTime, setCodeExpiryTime] = useState(null);

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await forgotPassword(email);
      console.log('Forgot password response:', response);
      
      if (response && response.success) {
        setSuccess('Reset code sent to your email. Please check your inbox.');
        setStep(2);
        
        // Set expiry time (3 minutes from now)
        const expiryTime = new Date(Date.now() + 3 * 60 * 1000);
        setCodeExpiryTime(expiryTime);
        setTimeLeft(3 * 60); // 3 minutes in seconds
      } else {
        setError(response?.message || 'Failed to send reset code.');
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      setError(err?.message || 'Failed to send reset code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await verifyResetCode({ email, code });
      console.log('Verify code response:', response);
      
      if (response && response.success) {
        setSuccess('Code verified successfully!');
        setStep(3);
        setTimeLeft(0);
        setCodeExpiryTime(null);
      } else {
        setError(response?.message || 'Invalid code.');
      }
    } catch (err) {
      console.error('Verify code error:', err);
      setError(err?.message || 'Failed to verify code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      const response = await apiSetNewPassword({ email, code, newPassword });
      console.log('Set new password response:', response);
      
      if (response && response.success) {
        setSuccess('Password reset successfully! Redirecting to login in 3 seconds...');
        setTimeLeft(0);
        setCodeExpiryTime(null);
        setTimeout(() => {
          navigate('/');
        }, 3000);
      } else {
        setError(response?.message || 'Failed to reset password.');
      }
    } catch (err) {
      console.error('Set new password error:', err);
      setError(err?.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Timer effect for countdown
  useEffect(() => {
    let interval = null;
    
    if (codeExpiryTime && timeLeft > 0) {
      interval = setInterval(() => {
        const now = new Date().getTime();
        const expiry = new Date(codeExpiryTime).getTime();
        const remaining = Math.max(0, Math.floor((expiry - now) / 1000));
        
        setTimeLeft(remaining);
        
        if (remaining <= 0) {
          setError('Reset code has expired. Please request a new one.');
          setStep(1);
          setCodeExpiryTime(null);
        }
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [codeExpiryTime, timeLeft]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const goBack = () => {
    if (step > 1) {
      setStep(step - 1);
      setError('');
      setSuccess('');
      setTimeLeft(0);
      setCodeExpiryTime(null);
    } else {
      navigate('/');
    }
  };

  const renderStep1 = () => (
    <form onSubmit={handleSendCode}>
      <h2 style={styles.title}>Forgot Password</h2>
      <p style={styles.subtitle}>Enter your email to receive a reset code</p>
      
      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}
      
      <label style={styles.label} htmlFor="email">Email Address</label>
      <input
        style={styles.input}
        id="email"
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        disabled={loading}
      />
      
      <div style={styles.buttonGroup}>
        <button type="button" onClick={goBack} style={styles.backButton}>
          Back
        </button>
        <button type="submit" style={styles.submit} disabled={loading}>
          {loading ? 'Sending...' : 'Send Reset Code'}
        </button>
      </div>
    </form>
  );

  const renderStep2 = () => (
    <form onSubmit={handleVerifyCode}>
      <h2 style={styles.title}>Enter Reset Code</h2>
      <p style={styles.subtitle}>Check your email for the 6-digit code</p>
      
      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}
      
      {/* Timer Display */}
      {timeLeft > 0 && (
        <div style={styles.timerContainer}>
          <div style={styles.timerLabel}>Code will expire in:</div>
          <div style={styles.timer}>
            <span style={timeLeft <= 60 ? styles.timerWarning : styles.timerNormal}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>
      )}
      
      <label style={styles.label} htmlFor="code">Reset Code</label>
      <input
        style={styles.input}
        id="code"
        type="text"
        placeholder="Enter 6-digit code"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        maxLength={6}
        required
        disabled={loading}
      />
      
      <div style={styles.buttonGroup}>
        <button type="button" onClick={goBack} style={styles.backButton}>
          Back
        </button>
        <button type="submit" style={styles.submit} disabled={loading}>
          {loading ? 'Verifying...' : 'Verify Code'}
        </button>
      </div>
    </form>
  );

  const renderStep3 = () => (
    <form onSubmit={handleResetPassword}>
      <h2 style={styles.title}>Set New Password</h2>
      <p style={styles.subtitle}>Enter your new password</p>
      
      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}
      
      <label style={styles.label} htmlFor="newPassword">New Password</label>
      <input
        style={styles.input}
        id="newPassword"
        type={showNewPassword ? 'text' : 'password'}
        placeholder="Enter new password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        required
        disabled={loading}
      />
      
      <label style={{...styles.label, marginTop: 20}} htmlFor="confirmPassword">Confirm Password</label>
      <input
        style={styles.input}
        id="confirmPassword"
        type={showNewPassword ? 'text' : 'password'}
        placeholder="Confirm new password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        disabled={loading}
      />
      
      <div style={styles.showPasswordRow}>
        <label style={styles.showPasswordLabel}>
          Show Password
          <input
            type="checkbox"
            checked={showNewPassword}
            onChange={() => setShowNewPassword(!showNewPassword)}
            style={styles.checkbox}
          />
        </label>
      </div>
      
      <div style={styles.buttonGroup}>
        <button type="button" onClick={goBack} style={styles.backButton}>
          Back
        </button>
        <button type="submit" style={styles.submit} disabled={loading}>
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </div>
    </form>
  );

  return (
    <div style={styles.bg}>
      <div style={styles.card}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>
    </div>
  );
};

const styles = {
  bg: {
    minHeight: '100vh',
    background: '#3a3847',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    background: '#23222a',
    borderRadius: 15,
    boxShadow: '0 4px 24px 0 rgba(0,0,0,0.3)',
    padding: '40px 40px 30px 40px',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 400,
    maxWidth: 400,
  },
  title: {
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: 600,
    fontSize: 28,
    letterSpacing: 1,
  },
  subtitle: {
    color: '#888',
    textAlign: 'center',
    marginBottom: 30,
    fontSize: 14,
  },
  error: {
    color: '#ff5252',
    background: '#2d1a1a',
    borderRadius: 6,
    padding: '12px',
    marginBottom: 20,
    textAlign: 'center',
    fontSize: 14,
  },
  success: {
    color: '#4caf50',
    background: '#1a2d1a',
    borderRadius: 6,
    padding: '12px',
    marginBottom: 20,
    textAlign: 'center',
    fontSize: 14,
  },
  label: {
    color: '#1de9f6',
    fontSize: 14,
    marginBottom: 4,
    marginLeft: 2,
    fontWeight: 400,
  },
  input: {
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid #888',
    color: '#fff',
    fontSize: 16,
    padding: '8px 0',
    marginBottom: 8,
    outline: 'none',
    transition: 'border-color 0.2s',
    width: '100%',
    '&:focus': {
      borderBottomColor: '#1de9f6',
    },
    '&:disabled': {
      opacity: 0.6,
    },
  },
  showPasswordRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    margin: '10px 0 20px 0',
  },
  showPasswordLabel: {
    color: '#fff',
    fontSize: 14,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    marginLeft: 8,
    width: 16,
    height: 16,
  },
  buttonGroup: {
    display: 'flex',
    gap: 15,
    marginTop: 20,
  },
  backButton: {
    background: 'none',
    color: '#888',
    border: '1px solid #888',
    borderRadius: 6,
    padding: '12px 24px',
    fontSize: 14,
    cursor: 'pointer',
    transition: 'all 0.2s',
    flex: 1,
    '&:hover': {
      color: '#fff',
      borderColor: '#fff',
    },
    '&:disabled': {
      opacity: 0.6,
      cursor: 'not-allowed',
    },
  },
  submit: {
    background: '#1de9f6',
    color: '#000',
    border: 'none',
    borderRadius: 6,
    padding: '12px 24px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
    flex: 2,
    '&:hover': {
      background: '#00bcd4',
    },
    '&:disabled': {
      opacity: 0.6,
      cursor: 'not-allowed',
    },
  },
  timerContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20,
    padding: '12px',
    background: '#1a1a1a',
    borderRadius: 8,
    border: '1px solid #333',
  },
  timerLabel: {
    color: '#888',
    fontSize: 14,
    fontWeight: 500,
  },
  timer: {
    display: 'flex',
    alignItems: 'center',
  },
  timerNormal: {
    color: '#1de9f6',
    fontSize: 18,
    fontWeight: 700,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  timerWarning: {
    color: '#ff5252',
    fontSize: 18,
    fontWeight: 700,
    fontFamily: 'monospace',
    letterSpacing: 2,
    animation: 'pulse 1s infinite',
  },
};

export default ForgotPassword;