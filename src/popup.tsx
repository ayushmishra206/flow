/**
 * Popup - Extension popup when clicking the extension icon
 */

import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/popup.css';

const Popup: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ email: string; displayName: string } | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      // Check if user is authenticated
      const response = await chrome.runtime.sendMessage({ type: 'GET_AUTH_TOKEN' });

      if (response.success) {
        setIsAuthenticated(true);
        // TODO: Fetch user info from Firebase
        setUser({ email: 'user@example.com', displayName: 'User' });
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_AUTH_TOKEN' });

      if (response.success) {
        setIsAuthenticated(true);
        checkAuth();
      }
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };

  const handleTogglePanel = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tab.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_PANEL' });
    }
  };

  const handleOpenGmail = () => {
    chrome.tabs.create({ url: 'https://mail.google.com' });
  };

  if (loading) {
    return (
      <div className="popup-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="popup-container">
        <div className="popup-header">
          <div className="logo">
            <div className="logo-icon">F</div>
            <h1>Flow</h1>
          </div>
        </div>

        <div className="popup-content">
          <div className="welcome-message">
            <h2>Welcome to Flow</h2>
            <p>Your inbox-integrated sales copilot</p>
          </div>

          <button className="btn btn-primary" onClick={handleSignIn}>
            Sign in with Google
          </button>

          <div className="features">
            <div className="feature">✨ Auto-detect contacts</div>
            <div className="feature">📊 Visual pipeline</div>
            <div className="feature">🔔 Never miss a follow-up</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="popup-container">
      <div className="popup-header">
        <div className="logo">
          <div className="logo-icon">F</div>
          <h1>Flow</h1>
        </div>
      </div>

      <div className="popup-content">
        <div className="user-info">
          <div className="user-avatar">
            {user?.displayName?.[0] || 'U'}
          </div>
          <div className="user-details">
            <div className="user-name">{user?.displayName}</div>
            <div className="user-email">{user?.email}</div>
          </div>
        </div>

        <div className="quick-actions">
          <button className="btn btn-secondary" onClick={handleOpenGmail}>
            Open Gmail
          </button>
          <button className="btn btn-secondary" onClick={handleTogglePanel}>
            Toggle Panel
          </button>
        </div>

        <div className="stats">
          <div className="stat">
            <div className="stat-value">12</div>
            <div className="stat-label">Active Deals</div>
          </div>
          <div className="stat">
            <div className="stat-value">3</div>
            <div className="stat-label">Due Today</div>
          </div>
        </div>

        <div className="footer">
          <a href="#" className="footer-link">Settings</a>
          <a href="#" className="footer-link">Help</a>
        </div>
      </div>
    </div>
  );
};

// Render popup
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}
