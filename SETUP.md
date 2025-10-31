# Flow Setup Guide

This guide will walk you through setting up Flow for development.

## Prerequisites

Before you begin, ensure you have:

- **Node.js 18+** and npm installed
- **Chrome browser** (latest version)
- A **Google account** for testing
- A **Firebase account** ([console.firebase.google.com](https://console.firebase.google.com))
- A **Google Cloud account** ([console.cloud.google.com](https://console.cloud.google.com))

## Step 1: Firebase Setup

### 1.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project"
3. Enter project name: `flow-sales-copilot`
4. Disable Google Analytics (optional for MVP)
5. Click "Create project"

### 1.2 Enable Authentication

1. In your Firebase project, go to **Authentication** → **Sign-in method**
2. Enable **Google** as a sign-in provider
3. Configure the OAuth consent screen
4. Save your changes

### 1.3 Enable Firestore Database

1. Go to **Firestore Database** in the left sidebar
2. Click "Create database"
3. Select **"Start in test mode"** (we'll add security rules later)
4. Choose a Cloud Firestore location (preferably closest to you)
5. Click "Enable"

### 1.4 Get Firebase Configuration

1. Go to **Project Settings** (gear icon) → **General**
2. Scroll down to "Your apps"
3. Click the **Web** icon (`</>`)
4. Register app name: `Flow Chrome Extension`
5. Copy the `firebaseConfig` object

It should look like this:
```javascript
{
  apiKey: "AIza...",
  authDomain: "flow-sales-copilot.firebaseapp.com",
  projectId: "flow-sales-copilot",
  storageBucket: "flow-sales-copilot.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
}
```

### 1.5 Add Security Rules

1. Go to **Firestore Database** → **Rules**
2. Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isOwner(userId) {
      return request.auth != null && request.auth.uid == userId;
    }

    match /contacts/{contactId} {
      allow read, write: if isOwner(resource.data.userId);
      allow create: if isOwner(request.resource.data.userId);
    }

    match /deals/{dealId} {
      allow read, write: if isOwner(resource.data.userId);
      allow create: if isOwner(request.resource.data.userId);
    }

    match /tasks/{taskId} {
      allow read, write: if isOwner(resource.data.userId);
      allow create: if isOwner(request.resource.data.userId);
    }

    match /templates/{templateId} {
      allow read, write: if isOwner(resource.data.userId);
      allow create: if isOwner(request.resource.data.userId);
    }

    match /users/{userId} {
      allow read, write: if isOwner(userId);
    }
  }
}
```

3. Click "Publish"

## Step 2: Google Cloud Setup

### 2.1 Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select your Firebase project
3. Enable billing (required for API access, but free tier is generous)

### 2.2 Enable Required APIs

1. Go to **APIs & Services** → **Library**
2. Search for and enable these APIs:
   - **Gmail API**
   - **Google Calendar API**
   - **Google People API**

### 2.3 Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Select **External** user type
3. Fill in the required fields:
   - App name: `Flow Sales Copilot`
   - User support email: Your email
   - Developer contact: Your email
4. Click "Save and Continue"
5. Add scopes:
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/gmail.modify`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
   - `https://www.googleapis.com/auth/calendar.events`
6. Add test users (your Gmail account for testing)
7. Click "Save and Continue"

### 2.4 Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Select **Chrome extension** as application type
4. Enter a name: `Flow Chrome Extension`
5. For Extension ID: Leave blank for now (we'll update this later)
6. Click "Create"
7. Copy your **Client ID** (format: `xxxxx.apps.googleusercontent.com`)

## Step 3: Local Project Setup

### 3.1 Clone and Install

```bash
git clone https://github.com/yourusername/flow.git
cd flow
npm install
```

### 3.2 Configure Environment Variables

1. Copy the example env file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and fill in your Firebase configuration:
   ```
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id

   VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
   ```

### 3.3 Update Manifest

Edit `public/manifest.json` and replace the OAuth client ID:

```json
{
  "oauth2": {
    "client_id": "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com",
    ...
  }
}
```

## Step 4: Build and Load Extension

### 4.1 Build the Extension

```bash
npm run build
```

This creates a `dist` folder with your compiled extension.

### 4.2 Load in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Select the `dist` folder from your project
5. The extension should now appear in your extensions list

### 4.3 Get Extension ID

1. After loading, you'll see an Extension ID (e.g., `abcdefghijklmnop`)
2. Copy this ID

### 4.4 Update OAuth Credentials

1. Go back to Google Cloud Console → **Credentials**
2. Edit your OAuth client ID
3. Paste the Extension ID
4. Save changes

### 4.5 Update Manifest (Optional)

You can also add the extension ID to your manifest for consistency:

```json
{
  "key": "YOUR_EXTENSION_PUBLIC_KEY"
}
```

To get the public key, run:
```bash
openssl rsa -in ~/.config/google-chrome/Default/Extensions/YOUR_EXTENSION_ID/key.pem -pubout -outform DER | base64 -w 0
```

## Step 5: Test the Extension

### 5.1 Open Gmail

1. Navigate to [mail.google.com](https://mail.google.com)
2. You should see the Flow icon in your Chrome toolbar

### 5.2 Test Features

1. **Click the extension icon** - Should open the popup
2. **Sign in with Google** - Test authentication
3. **Check the sidebar** - Flow panel should inject into Gmail
4. **Open an email** - Test contact detection
5. **View pipeline** - Should see the Kanban board

### 5.3 Debug Issues

If something doesn't work:

1. **Check Console Errors**
   - Right-click the extension icon → Inspect popup
   - F12 in Gmail to check content script errors
   - chrome://extensions → Background page to check service worker

2. **Verify Permissions**
   - Check that OAuth scopes are correct
   - Ensure APIs are enabled in Google Cloud

3. **Test Firebase Connection**
   - Open browser console and check for Firebase errors
   - Verify Firestore rules allow your user ID

## Step 6: Development Workflow

### 6.1 Hot Reload (Recommended)

For development with hot reload:

```bash
npm run dev
```

Then:
1. Go to `chrome://extensions/`
2. Click the **Reload** button on your extension after each change
3. Refresh Gmail to see updates

### 6.2 Type Checking

```bash
npm run type-check
```

### 6.3 Linting

```bash
npm run lint
```

## Common Issues

### Issue: "OAuth client was deleted"
- **Solution**: Recreate OAuth credentials in Google Cloud Console

### Issue: "Gmail API not enabled"
- **Solution**: Enable Gmail API in Google Cloud Console

### Issue: "Permission denied" in Firestore
- **Solution**: Check Firestore security rules and ensure user is authenticated

### Issue: Extension not injecting into Gmail
- **Solution**:
  - Check content script is loading (F12 → Sources)
  - Verify `host_permissions` in manifest.json
  - Reload the extension

### Issue: Firebase auth not working
- **Solution**:
  - Verify OAuth client ID in manifest.json
  - Check that Google sign-in is enabled in Firebase
  - Ensure extension ID matches in OAuth credentials

## Next Steps

Once everything is working:

1. **Explore the code** - Start with `/src/content.ts` and follow the flow
2. **Add features** - Implement Phase 1 MVP features from the PRD
3. **Test with real data** - Use your actual Gmail account to test
4. **Customize** - Adjust styling, add your branding

## Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Gmail API Guide](https://developers.google.com/gmail/api/guides)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)

## Getting Help

If you run into issues:
- Check the [README.md](README.md) for general info
- Review Chrome extension logs at `chrome://extensions`
- Check Firebase/Firestore logs in Firebase Console
- Open an issue on GitHub

Happy coding! 🚀
