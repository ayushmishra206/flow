# Flow - Sales Copilot for Gmail

> Your inbox-integrated sales assistant that helps you close deals faster, without the CRM overhead.

Flow is a Chrome extension that transforms your Gmail inbox into a powerful sales workspace. It automatically detects contacts, tracks deals in a visual pipeline, and ensures you never miss a follow-up.

## 🎯 Vision

Sales reps shouldn't waste time on data entry and complex CRM systems. Flow lives where you already work—your inbox—and acts as an intelligent co-pilot that helps you sell, not report.

**For Sales Reps:** A tool that helps you close deals
**For Managers:** A happy, efficient team is the best report

## ✨ Key Features (Phase 1 MVP)

### Zero-Effort Contact Management
- **Auto-Contact Pull**: Automatically detects new contacts from email conversations
- **Smart Parsing**: Extracts names, titles, and companies from email signatures
- **One-Click Tracking**: "Track this as a deal?" prompts for easy deal creation

### Visual Pipeline
- **Kanban-Style View**: Drag-and-drop deals between stages (New → Demo → Proposal → Won)
- **In-Inbox Integration**: Manage your pipeline without leaving Gmail
- **Deal Insights**: See deal value, next steps, and tags at a glance

### Next Step Automation
- **Contextual Prompts**: Get smart suggestions for the next action on each deal
- **Reply Timers**: Get nudged when prospects haven't responded
- **Today's Tasks**: Simple task list showing what needs attention today

## 🛠️ Technology Stack

### Frontend
- **React** + **TypeScript** - Component-based UI with type safety
- **Chrome Extension** - Native Gmail integration
- **Vite** - Fast build tooling and HMR

### Backend
- **Firebase Authentication** - Secure Google OAuth sign-in
- **Cloud Firestore** - Real-time NoSQL database
- **Cloud Functions** - Serverless background processing

### APIs
- **Gmail API** - Read emails, send messages, manage labels
- **Google Calendar API** - Sync next steps and meetings
- **Google People API** - Enrich contact data

## 📦 Project Structure

```
flow/
├── src/
│   ├── components/         # React components
│   │   ├── Contact/       # Contact management
│   │   ├── Deal/          # Deal components
│   │   ├── Inbox/         # Main inbox panel
│   │   ├── Pipeline/      # Kanban pipeline view
│   │   └── Templates/     # Email templates
│   ├── services/          # Business logic
│   │   ├── firebase/      # Firebase config & Firestore
│   │   ├── gmail/         # Gmail API integration
│   │   └── auth/          # Authentication
│   ├── types/             # TypeScript type definitions
│   ├── utils/             # Utility functions
│   ├── hooks/             # React hooks
│   ├── background.ts      # Service worker
│   ├── content.ts         # Content script (injected into Gmail)
│   └── popup.tsx          # Extension popup
├── public/
│   └── manifest.json      # Chrome extension manifest
└── assets/                # Icons and images
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Chrome browser
- Firebase project
- Google Cloud project with Gmail API enabled

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/flow.git
   cd flow
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Authentication with Google provider
   - Enable Cloud Firestore
   - Copy `.env.example` to `.env` and fill in your Firebase credentials

   ```bash
   cp .env.example .env
   ```

4. **Configure Google Cloud**
   - Go to [console.cloud.google.com](https://console.cloud.google.com)
   - Enable Gmail API, Google Calendar API, and Google People API
   - Create OAuth 2.0 credentials (Chrome Extension type)
   - Update `public/manifest.json` with your OAuth client ID

5. **Build the extension**
   ```bash
   npm run build
   ```

6. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### Development

```bash
# Start development server with hot reload
npm run dev

# Type checking
npm run type-check

# Lint code
npm run lint

# Build for production
npm run build
```

## 🔐 Firebase Security Rules

Add these security rules to your Firestore database:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /contacts/{contactId} {
      allow read, write: if request.auth != null &&
                           resource.data.userId == request.auth.uid;
    }

    match /deals/{dealId} {
      allow read, write: if request.auth != null &&
                           resource.data.userId == request.auth.uid;
    }

    match /tasks/{taskId} {
      allow read, write: if request.auth != null &&
                           resource.data.userId == request.auth.uid;
    }

    match /templates/{templateId} {
      allow read, write: if request.auth != null &&
                           resource.data.userId == request.auth.uid;
    }
  }
}
```

## 📋 Roadmap

### Phase 1: MVP "The Organizer" ✅ (You are here)
- Gmail integration via Chrome extension
- Auto-contact detection
- Simple pipeline view
- Manual next steps

### Phase 2: "The Co-Pilot" (Next 2 months)
- Email & link tracking
- Reply timers and nudges
- Email templates
- Stripe payment integration
- Pro plan ($39/month)

### Phase 3: "The Platform" (Next 3 months)
- Team features & shared pipelines
- Email sequencing (Boost add-on)
- Simple reporting dashboard
- Mobile companion app

## 💰 Pricing

**Free Plan** - Perfect for testing
- Inbox integration
- Auto-contact pull
- Email tracking (50/month)
- 3 email templates

**Pro Plan** - $39/seat/month
- Everything in Free
- Unlimited email tracking
- Unlimited templates
- Pipeline management
- Deal-level next steps
- Team contacts

**Boost Add-on** - +$15/seat/month
- Email sequencing
- Meeting scheduler
- Team reporting

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by the frustrations of sales reps everywhere
- Built with modern tools: React, TypeScript, Firebase, Vite
- Designed for speed and simplicity

## 📞 Support

- 📧 Email: support@flow-sales.com
- 💬 Discord: [Join our community](https://discord.gg/flow)
- 📚 Docs: [docs.flow-sales.com](https://docs.flow-sales.com)

---

**Made with ❤️ for sales reps who just want to sell**
