/**
 * Background Service Worker
 *
 * Handles:
 * 1. Gmail API polling and sync
 * 2. Firebase real-time sync
 * 3. Email tracking (open/click detection)
 * 4. Background tasks (reply timers, nudges)
 */

console.log('Flow Sales Copilot: Background service worker loaded');

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Flow: Extension installed', details);

  if (details.reason === 'install') {
    // First time installation - open welcome page
    chrome.tabs.create({
      url: 'https://flow-sales.com/welcome'
    });
  }
});

// Listen for messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Flow Background: Received message', request);

  switch (request.type) {
    case 'TRACK_EMAIL_SENT':
      handleEmailTracking(request.data);
      sendResponse({ success: true });
      break;

    case 'SYNC_GMAIL':
      syncGmailData(request.userId);
      sendResponse({ success: true });
      break;

    case 'GET_AUTH_TOKEN':
      getAuthToken()
        .then(token => sendResponse({ success: true, token }))
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true; // Async response

    default:
      sendResponse({ success: false, error: 'Unknown message type' });
  }

  return true;
});

// Gmail API sync function
async function syncGmailData(userId: string) {
  try {
    console.log('Flow: Syncing Gmail data for user', userId);

    // Get auth token
    const token = await getAuthToken();

    // Fetch recent emails from Gmail API
    const response = await fetch(
      'https://www.googleapis.com/gmail/v1/users/me/threads?maxResults=20',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    const data = await response.json();
    console.log('Flow: Gmail threads fetched', data);

    // TODO: Process threads and detect new contacts/deals

  } catch (error) {
    console.error('Flow: Gmail sync error', error);
  }
}

// Email tracking handler
async function handleEmailTracking(data: { messageId: string; threadId: string }) {
  console.log('Flow: Setting up tracking for email', data);

  // TODO: Store tracking pixel data in Firestore
  // TODO: Set up webhook endpoint for tracking
}

// Get Google OAuth token
async function getAuthToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive: true }, (token) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else if (token) {
        resolve(token);
      } else {
        reject(new Error('No token received'));
      }
    });
  });
}

// Periodic sync (every 5 minutes)
chrome.alarms.create('gmail-sync', { periodInMinutes: 5 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'gmail-sync') {
    console.log('Flow: Running periodic Gmail sync');
    // TODO: Get current user ID from storage and sync
  }
});

export {};
