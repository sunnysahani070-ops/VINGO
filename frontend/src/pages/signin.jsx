import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaGoogle } from 'react-icons/fa';
import './Auth.css';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../../firebase.js';
import { useDispatch } from 'react-redux';
import { setuserdata } from '../redux/userSlice.js';

function Signin() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const dispatch=useDispatch();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleForgotSubmit = async () => {
    setForgotMessage('');
    if (!forgotEmail) return setForgotMessage('Please enter your email');
    setForgotLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Request failed');
      }
      const data = await res.json().catch(() => ({}));
      setForgotMessage(data.message || 'Check your email for reset instructions.');
    } catch (err) {
      setForgotMessage(err.message || 'Something went wrong.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setMessage('');
  setLoading(true);
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Login failed');
    }

    const data = await res.json().catch(() => ({}));
    dispatch(setuserdata(data.user));
    setMessage(data.message || 'Login successful!');
  } catch (err) {
    setMessage(err.message || 'Something went wrong.');
  } finally {
    setLoading(false);
  }
};


  const handleGoogleAuth = async () => {
  setLoading(true);
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    const idToken = await user.getIdToken();

    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Backend authentication failed');
    }

    const data = await res.json().catch(() => ({}));
    dispatch(setuserdata(data.user));
    setMessage(data.message || 'Signed in with Google successfully!');
  } catch (error) {
    setMessage(`Google sign-in failed: ${error.message}`);
  } finally {
    setLoading(false);
  }
};


  return (
    <>
      <div className="website-header">VINGO</div>
      <div className="auth-container">
        <div className="auth-card">
          <h2>Sign In</h2>
          <form onSubmit={handleSubmit}>
          <button type="button" className="google-button" onClick={handleGoogleAuth}>
            <FaGoogle style={{ marginRight: '8px' }} /> Continue with Google
          </button>
          <div className="input-group">
            <FaEnvelope className="input-icon" />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <FaLock className="input-icon" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', marginBottom: '0.5rem' }}>
            <button type="button" className="forgot-link" onClick={() => { setForgotMode(!forgotMode); setForgotMessage(''); }}>
              {forgotMode ? 'Back to sign in' : 'Forgot password?'}
            </button>
          </div>

          {forgotMode && (
            <div className="forgot-form">
              <div className="input-group">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  name="forgotEmail"
                  placeholder="Enter your account email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                />
              </div>
              <button type="button" className="forgot-button" onClick={handleForgotSubmit} disabled={forgotLoading}>
                {forgotLoading ? 'Sending...' : 'Send reset link'}
              </button>
              {forgotMessage && <div className="forgot-message">{forgotMessage}</div>}
            </div>
          )}

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
          {message && <div className="auth-message">{message}</div>}
          </form>
          <p>
            Don't have an account? <Link to="/signup">Sign Up</Link>
          </p>
        </div>
      </div>
    </>
  );
}

export default Signin;
