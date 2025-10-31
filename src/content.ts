/**
 * Content Script - Injected into Gmail
 *
 * This script runs in the context of mail.google.com and:
 * 1. Detects when user is viewing emails
 * 2. Injects the Flow UI into Gmail's interface
 * 3. Monitors email interactions
 */

import { createRoot } from 'react-dom/client';
import FlowInboxPanel from './components/Inbox/FlowInboxPanel';

console.log('Flow Sales Copilot: Content script loaded');

// Wait for Gmail to load
const initializeFlow = () => {
  // Gmail uses a SPA architecture, so we need to wait for the main view to be ready
  const gmailMainView = document.querySelector('div[role="main"]');

  if (!gmailMainView) {
    console.log('Flow: Gmail main view not found, retrying...');
    setTimeout(initializeFlow, 1000);
    return;
  }

  console.log('Flow: Gmail detected, injecting UI...');

  // Create container for Flow UI
  const flowContainer = document.createElement('div');
  flowContainer.id = 'flow-copilot-container';
  flowContainer.style.cssText = `
    position: fixed;
    top: 64px;
    right: 0;
    width: 400px;
    height: calc(100vh - 64px);
    z-index: 9999;
    background: white;
    border-left: 1px solid #e0e0e0;
    box-shadow: -2px 0 8px rgba(0,0,0,0.1);
    transform: translateX(100%);
    transition: transform 0.3s ease;
  `;

  document.body.appendChild(flowContainer);

  // Mount React app
  const root = createRoot(flowContainer);
  root.render(<FlowInboxPanel />);

  console.log('Flow: UI injected successfully');
};

// Start initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeFlow);
} else {
  initializeFlow();
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Flow: Received message', request);

  switch (request.type) {
    case 'TOGGLE_PANEL':
      const container = document.getElementById('flow-copilot-container');
      if (container) {
        const isVisible = container.style.transform === 'translateX(0%)';
        container.style.transform = isVisible ? 'translateX(100%)' : 'translateX(0%)';
      }
      sendResponse({ success: true });
      break;

    case 'EMAIL_OPENED':
      // Handle email tracking
      console.log('Email opened:', request.data);
      sendResponse({ success: true });
      break;

    default:
      sendResponse({ success: false, error: 'Unknown message type' });
  }

  return true; // Keep message channel open for async response
});
