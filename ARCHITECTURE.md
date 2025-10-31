# Flow Architecture

This document describes the technical architecture of Flow Sales Copilot.

## Overview

Flow is a Chrome extension that integrates with Gmail to provide an intelligent sales pipeline directly in the inbox. The architecture follows a client-server model with real-time data synchronization.

```
┌─────────────────────────────────────────────────────────────┐
│                         Gmail UI                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                  Content Script                         │ │
│  │  - Injects Flow UI into Gmail                          │ │
│  │  - Monitors email interactions                         │ │
│  │  - Detects contacts and deals                          │ │
│  │  └──────────────────────────────────────────────────────┘ │
│                            │                                  │
└────────────────────────────┼──────────────────────────────────┘
                             │
                ┌────────────┴────────────┐
                │                         │
        ┌───────▼────────┐       ┌───────▼────────┐
        │  Background     │       │   Popup UI      │
        │  Service Worker │       │                 │
        │  - Gmail API    │       │  - Quick stats  │
        │  - Sync         │       │  - Settings     │
        │  - Webhooks     │       │  - Auth         │
        └────────┬────────┘       └─────────────────┘
                 │
        ┌────────▼────────────────────┐
        │      Firebase/GCP           │
        │  ┌────────────────────────┐ │
        │  │  Authentication        │ │
        │  │  (Google OAuth)        │ │
        │  └────────────────────────┘ │
        │  ┌────────────────────────┐ │
        │  │  Cloud Firestore       │ │
        │  │  (Real-time DB)        │ │
        │  └────────────────────────┘ │
        │  ┌────────────────────────┐ │
        │  │  Gmail API             │ │
        │  │  Calendar API          │ │
        │  └────────────────────────┘ │
        └─────────────────────────────┘
```

## Components

### 1. Content Script (`src/content.ts`)

**Purpose**: Runs in the context of mail.google.com and injects the Flow UI.

**Responsibilities**:
- Detect Gmail page load and inject UI
- Monitor current email being viewed
- Parse email content for contact/deal detection
- Handle user interactions with Flow panel
- Communicate with background script

**Key Features**:
- DOM manipulation to inject React app
- MutationObserver to watch for Gmail SPA navigation
- Message passing with background script

### 2. Background Service Worker (`src/background.ts`)

**Purpose**: Handles long-running tasks and API calls.

**Responsibilities**:
- Periodic Gmail API sync (every 5 minutes)
- Fetch and process new emails
- Email tracking (open/click events)
- Push notifications for important events
- Manage Chrome extension lifecycle

**Key Features**:
- Chrome Alarms API for periodic tasks
- Gmail API integration
- Firestore real-time sync
- OAuth token management

### 3. Popup UI (`src/popup.tsx`)

**Purpose**: Quick access panel when clicking extension icon.

**Responsibilities**:
- Display quick stats (deals, tasks)
- Authentication flow
- Extension settings
- Quick actions (open Gmail, toggle panel)

### 4. React Components

#### Main Panel (`src/components/Inbox/FlowInboxPanel.tsx`)
- Container for entire injected UI
- Navigation between views (Pipeline, Today, Contacts)
- Collapsible sidebar

#### Pipeline View (`src/components/Pipeline/PipelineView.tsx`)
- Kanban board with drag-and-drop
- Deal cards organized by stage
- Create new deals

#### Deal Card (`src/components/Pipeline/DealCard.tsx`)
- Individual deal display
- Value, next step, tags
- Click to view details

#### Contact Panel (`src/components/Contact/ContactPanel.tsx`)
- List of all contacts
- Search and filter
- Auto-detected badge

#### Today View (`src/components/Inbox/TodayView.tsx`)
- Tasks due today
- Priority follow-ups
- Quick actions

## Data Flow

### Contact Auto-Detection

```
1. User opens email in Gmail
2. Content script detects email opened
3. Parse "From" header → extract email address
4. Parse email signature → extract name, title, company
5. Check Firestore: contact already exists?
   - If YES: Update last contacted timestamp
   - If NO: Show "Track this contact?" prompt
6. User clicks "Yes"
7. Create contact in Firestore
8. Real-time listener updates UI
```

### Deal Creation

```
1. Content script analyzes email thread
2. Detect deal keywords (pricing, demo, proposal)
3. Calculate confidence score
4. If confidence > threshold: Show "Track as deal?" prompt
5. User clicks "Yes"
6. Show deal creation dialog:
   - Auto-fill: title (from subject), contact, value estimate
   - User confirms/edits
7. Create deal in Firestore with stage = "new"
8. Real-time listener updates pipeline
```

### Real-Time Sync

```
Firestore Real-time Listeners:

deals/{dealId} → onSnapshot() → Update Pipeline View
tasks/{taskId} → onSnapshot() → Update Today View
contacts/{contactId} → onSnapshot() → Update Contact Panel

When ANY change occurs in Firestore (from any device):
1. Firestore triggers onSnapshot callback
2. New data flows to React state
3. UI re-renders automatically
4. Zero manual refresh needed
```

## Services Layer

### Gmail Service (`src/services/gmail/gmailService.ts`)

Wraps Gmail API for:
- Fetching threads and messages
- Sending emails
- Modifying labels
- Setting up push notifications

**Key Methods**:
```typescript
getThreads(maxResults): Promise<Thread[]>
getThread(threadId): Promise<Thread>
sendEmail(to, subject, body): Promise<void>
watch(topicName): Promise<WatchResponse>
```

### Firestore Service (`src/services/firebase/firestoreService.ts`)

Manages all database operations:
- CRUD for contacts, deals, tasks, templates
- Real-time subscriptions
- User-scoped queries

**Key Methods**:
```typescript
getDeals(userId): Promise<Deal[]>
createDeal(deal): Promise<Deal>
subscribeToDeals(userId, callback): Unsubscribe
findContactByEmail(email, userId): Promise<Contact>
```

### Email Parser (`src/utils/emailParser.ts`)

Utility functions for parsing emails:
- Extract contact info from signatures
- Detect deal intent from content
- Parse name from email address
- Generate deal titles

## State Management

### Approach
- **Local State**: React `useState` for component-specific state
- **Global State**: Custom hooks (`useAuth`, `useDeals`, `useContacts`)
- **Persistence**: Firestore real-time sync

### Custom Hooks

#### `useAuth()`
```typescript
const { user, loading, signInWithGoogle, signOut } = useAuth();
```
Manages Firebase authentication state.

#### `useDeals(userId)`
```typescript
const { deals, createDeal, updateDeal, deleteDeal } = useDeals(userId);
```
Real-time deal state with Firestore sync.

#### `useContacts(userId)`
```typescript
const { contacts, createContact, findByEmail } = useContacts(userId);
```
Contact management with CRUD operations.

## Security

### Authentication
- Google OAuth 2.0 via Firebase Auth
- Required scopes:
  - `gmail.readonly` - Read emails
  - `gmail.modify` - Send emails, update labels
  - `userinfo.email` - User email
  - `userinfo.profile` - User profile
  - `calendar.events` - Create calendar events

### Authorization
- All Firestore queries scoped to `userId`
- Security rules enforce user ownership:

```javascript
match /deals/{dealId} {
  allow read, write: if request.auth.uid == resource.data.userId;
}
```

### Data Privacy
- Email content processed client-side
- Only metadata stored in Firestore
- No third-party analytics in MVP
- User can delete all data

## Performance Optimizations

### 1. Lazy Loading
- Components loaded on-demand
- Large dependencies code-split

### 2. Caching
- Gmail API responses cached locally
- Chrome storage for recent data
- Firestore offline persistence

### 3. Debouncing
- Search inputs debounced (300ms)
- Auto-save debounced (1s)

### 4. Virtual Scrolling
- Large contact lists use windowing
- Only render visible items

## Extension Permissions

Required Chrome permissions:
- `storage` - Local data caching
- `identity` - OAuth authentication
- `tabs` - Open Gmail tabs
- `host_permissions` - Access mail.google.com

## Build Process

```bash
npm run dev    # Development with HMR
npm run build  # Production build
```

### Vite Configuration

1. **Multi-entry build**:
   - `popup.html` → Popup UI
   - `content.ts` → Content script
   - `background.ts` → Service worker

2. **Output**:
   ```
   dist/
   ├── manifest.json
   ├── popup.html
   ├── popup.js
   ├── content.js
   ├── background.js
   ├── assets/
   └── chunks/
   ```

3. **Path aliases**:
   - `@/*` → `src/*`
   - `@components/*` → `src/components/*`
   - `@services/*` → `src/services/*`

## Future Architecture Considerations

### Phase 2: Email Tracking
- Implement tracking pixel service
- Webhook endpoint for open/click events
- Cloud Functions for processing

### Phase 3: Automation
- Email sequence engine
- Scheduled task runner
- AI-powered suggestions

### Scalability
- Move to Cloud Run for API backend
- PostgreSQL for relational data
- Redis for caching
- Pub/Sub for event processing

## Testing Strategy

### Unit Tests
- Services and utilities
- Pure functions (parsers, formatters)
- React hooks

### Integration Tests
- Firestore operations
- Gmail API calls
- Authentication flow

### E2E Tests
- Extension installation
- Gmail UI injection
- User workflows (contact detection, deal creation)

### Manual Testing Checklist
- [ ] Install extension
- [ ] Authenticate with Google
- [ ] Open Gmail
- [ ] Verify panel injects
- [ ] Create contact
- [ ] Create deal
- [ ] Drag deal between stages
- [ ] Add task
- [ ] Check real-time sync

## Monitoring & Logging

### Development
- `console.log()` for debugging
- Chrome DevTools for inspection
- React DevTools for component inspection

### Production (Phase 2+)
- Sentry for error tracking
- Google Analytics for usage metrics
- Firebase Performance Monitoring
- Custom logging to Firestore

## Resources

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Gmail API Reference](https://developers.google.com/gmail/api)
- [React TypeScript](https://react-typescript-cheatsheet.netlify.app/)

---

Last updated: 2025-10-31
