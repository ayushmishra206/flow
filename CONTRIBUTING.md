# Contributing to Flow

Thank you for your interest in contributing to Flow! We welcome contributions from the community.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/flow.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Follow the [Setup Guide](SETUP.md) to configure your development environment

## Development Workflow

### 1. Making Changes

- Write clean, readable code
- Follow the existing code style
- Use TypeScript types for all functions and components
- Add comments for complex logic

### 2. Testing

Before submitting a PR:

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Build
npm run build
```

Load the extension in Chrome and test:
- Sign in/out flow
- Contact detection
- Deal creation and pipeline
- All UI interactions

### 3. Commit Messages

Use clear, descriptive commit messages:

```
feat: Add email template management
fix: Resolve contact parsing bug
docs: Update setup guide
refactor: Simplify pipeline component
```

### 4. Pull Requests

1. Push your changes to your fork
2. Create a Pull Request to the main repository
3. Describe what your PR does and why
4. Link any related issues

## Code Style Guidelines

### TypeScript

- Use explicit types (avoid `any`)
- Prefer interfaces over types for object shapes
- Use proper JSDoc comments for functions

```typescript
/**
 * Parse email signature to extract contact information
 * @param emailBody - The email body text
 * @returns Parsed contact data or null
 */
function parseEmailSignature(emailBody: string): Partial<Contact> | null {
  // ...
}
```

### React Components

- Use functional components with hooks
- Props should have explicit TypeScript interfaces
- Use meaningful component and prop names

```typescript
interface DealCardProps {
  deal: Deal;
  onUpdate?: (deal: Deal) => void;
}

const DealCard: React.FC<DealCardProps> = ({ deal, onUpdate }) => {
  // ...
};
```

### File Organization

```
src/
├── components/        # React components (PascalCase)
├── services/          # Business logic (camelCase)
├── hooks/             # Custom React hooks (use*.ts)
├── types/             # TypeScript types
└── utils/             # Helper functions
```

## What to Contribute

### High Priority

- **Phase 1 MVP Features** (see PRD)
  - Email tracking pixel implementation
  - Reply timer/nudge system
  - Email template editor
  - Deal auto-detection improvements

- **Bug Fixes**
  - Check [Issues](https://github.com/yourusername/flow/issues) for bugs

### Medium Priority

- **UI/UX Improvements**
  - Better animations and transitions
  - Dark mode support
  - Accessibility improvements

- **Documentation**
  - API documentation
  - Code examples
  - Video tutorials

### Feature Requests

Before working on a new feature:
1. Check if an issue exists
2. If not, create one to discuss the feature
3. Wait for maintainer approval
4. Then start working on it

## Architecture Guidelines

### State Management

- Use React hooks (`useState`, `useEffect`) for component state
- Use custom hooks for shared logic
- Firestore subscriptions for real-time data

### Firebase/Firestore

- All database operations go through `firestoreService.ts`
- Use real-time listeners for live updates
- Always include user ID in queries for security

### Chrome Extension

- Content script (`content.ts`) - Injects UI into Gmail
- Background script (`background.ts`) - Handles Gmail API and background tasks
- Popup (`popup.tsx`) - Extension popup UI

### Gmail API

- All Gmail operations go through `gmailService.ts`
- Handle rate limits gracefully
- Cache data when appropriate

## Security

- Never commit API keys or secrets
- Use environment variables for configuration
- Validate all user input
- Follow principle of least privilege for permissions

## Questions?

- Open an [Issue](https://github.com/yourusername/flow/issues)
- Join our [Discord](https://discord.gg/flow)
- Email: dev@flow-sales.com

## Code of Conduct

- Be respectful and inclusive
- Help others learn and grow
- Focus on constructive feedback
- No harassment or discrimination

Thank you for contributing to Flow! 🚀
