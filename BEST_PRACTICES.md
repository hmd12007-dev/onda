# Best Practices — Onda Music Platform

This document outlines coding standards, architectural patterns, and best practices used in the Onda codebase.

## Table of Contents
- [Project Architecture](#project-architecture)
- [Code Style](#code-style)
- [Component Patterns](#component-patterns)
- [State Management](#state-management)
- [Performance](#performance)
- [Security](#security)
- [Accessibility](#accessibility)
- [Testing](#testing)

## Project Architecture

### Folder Structure
```
src/
├── components/     # Reusable UI components
│   ├── brand/     # Logo, branding
│   ├── common/    # Shared components (ErrorBoundary, Loading)
│   ├── layout/    # Layout components (AppShell, Navbar)
│   ├── music/     # Music-specific (MediaCard, TrackRow)
│   ├── player/    # Audio player components
│   └── ui/        # Generic UI primitives (Button, Input)
├── context/       # React Context providers
├── hooks/         # Custom React hooks
├── lib/           # External service integrations
├── pages/         # Route components
├── services/      # Business logic & API calls
├── styles/        # Global styles & design tokens
└── utils/         # Pure utility functions
```

### Design Principles
1. **Separation of Concerns**: UI, business logic, and data are separated
2. **Single Responsibility**: Each file/component has one clear purpose
3. **DRY (Don't Repeat Yourself)**: Reuse components and utilities
4. **Composition over Inheritance**: Build complex UIs from simple pieces

## Code Style

### JavaScript/JSX

**Use modern ES6+ features**:
```javascript
// ✓ Good
const getUserName = (user) => user?.display_name || 'Guest';
const { id, name } = artist;

// ✗ Avoid
function getUserName(user) {
  return user && user.display_name ? user.display_name : 'Guest';
}
var id = artist.id;
var name = artist.name;
```

**Prefer named exports for utilities**:
```javascript
// ✓ Good - utils/validation.js
export function validateEmail(email) { ... }
export function validatePassword(pwd) { ... }

// ✗ Avoid - Makes imports unclear
export default { validateEmail, validatePassword };
```

**Use default exports for components**:
```javascript
// ✓ Good - components/Button.jsx
export function Button({ children, ...props }) { ... }
// or
export default function Button({ children, ...props }) { ... }
```

### Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `MediaCard`, `TrackRow` |
| Functions | camelCase | `fetchTracks`, `togglePlay` |
| Hooks | camelCase with 'use' | `useAuth`, `usePlayer` |
| Constants | UPPER_SNAKE_CASE | `MAX_TRACKS`, `API_URL` |
| Files | Match export name | `MediaCard.jsx`, `useAuth.js` |

### Comments

**Use JSDoc for functions**:
```javascript
/**
 * Fetch user's liked tracks from database
 * @param {string} userId - User ID
 * @param {Object} options - Query options
 * @param {number} options.limit - Max results
 * @returns {Promise<Array>} Array of track objects
 */
export async function fetchLikedTracks(userId, { limit = 20 } = {}) {
  // Implementation
}
```

**Explain "why", not "what"**:
```javascript
// ✓ Good
// Debounce search to avoid excessive API calls during typing
const debouncedSearch = useDebounce(handleSearch, 300);

// ✗ Avoid
// Call debounced search
const debouncedSearch = useDebounce(handleSearch, 300);
```

## Component Patterns

### Functional Components with Hooks

Always use functional components with hooks:
```javascript
// ✓ Good
export function ProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    // Load user data
  }, []);
  
  return <div>...</div>;
}

// ✗ Avoid class components (except ErrorBoundary)
class ProfilePage extends Component { ... }
```

### Props Destructuring

Destructure props for clarity:
```javascript
// ✓ Good
export function Button({ children, variant = 'primary', isLoading, onClick }) {
  return <button className={variant} disabled={isLoading} onClick={onClick}>
    {children}
  </button>;
}

// ✗ Avoid
export function Button(props) {
  return <button className={props.variant}>
    {props.children}
  </button>;
}
```

### Conditional Rendering

Use short-circuit and ternary operators:
```javascript
// ✓ Good
{isLoading && <LoadingSpinner />}
{error ? <ErrorMessage /> : <Content />}

// ✗ Avoid
{isLoading ? <LoadingSpinner /> : null}
{error && <ErrorMessage />}
{!error && <Content />}
```

### Component Composition

Build complex UIs from smaller pieces:
```javascript
// ✓ Good
export function MediaCard({ to, title, imageUrl, onPlay }) {
  return (
    <TiltCard>
      <CardImage src={imageUrl} alt={title} />
      <CardContent>
        <CardTitle to={to}>{title}</CardTitle>
        {onPlay && <PlayButton onClick={onPlay} />}
      </CardContent>
    </TiltCard>
  );
}

// ✗ Avoid monolithic components with too many responsibilities
```

## State Management

### Context Pattern

Use React Context for global state:
```javascript
// ✓ Good - Separate concerns
const AuthContext = createContext();   // User authentication
const PlayerContext = createContext(); // Audio player
const UIContext = createContext();     // UI state (toasts, modals)
```

### Local State

Keep state as local as possible:
```javascript
// ✓ Good - State only in components that need it
function SearchPage() {
  const [query, setQuery] = useState('');
  // query is only used here
}

// ✗ Avoid - Unnecessary global state
// Don't put everything in Context
```

### State Updates

Use functional updates for state that depends on previous value:
```javascript
// ✓ Good
setCount(prev => prev + 1);
setItems(prev => [...prev, newItem]);

// ✗ Avoid
setCount(count + 1); // Can cause stale closure bugs
```

## Performance

### Memoization

Use `React.memo` for expensive components:
```javascript
// ✓ Good - Prevents unnecessary re-renders
export const TrackRow = memo(function TrackRow({ track, onPlay }) {
  return <div>...</div>;
});
```

Use `useMemo` for expensive calculations:
```javascript
// ✓ Good
const sortedTracks = useMemo(() => {
  return tracks.sort((a, b) => b.play_count - a.play_count);
}, [tracks]);
```

Use `useCallback` for event handlers passed to children:
```javascript
// ✓ Good
const handlePlay = useCallback((track) => {
  playTrack(track);
}, [playTrack]);
```

### Lazy Loading

Load routes lazily:
```javascript
// ✓ Good - Already implemented in App.jsx
const HomePage = lazy(() => import('@/pages/HomePage'));
```

### Image Optimization

Always use optimized images:
```javascript
// ✓ Good
<OptimizedImage 
  src={imageUrl} 
  alt="Album cover"
  width={300}
  height={300}
/>

// Or use Cloudinary transformations
<img src={optimizeImageUrl(url, { width: 300 })} />
```

## Security

### Input Validation

Always validate and sanitize user input:
```javascript
// ✓ Good
const handleSubmit = (e) => {
  e.preventDefault();
  const { valid, message } = validateEmail(email);
  if (!valid) {
    toast.error(message);
    return;
  }
  const sanitized = sanitizeText(bio);
  updateProfile({ bio: sanitized });
};
```

### XSS Prevention

Never use `dangerouslySetInnerHTML` without sanitization:
```javascript
// ✗ Dangerous
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✓ Good
<div>{sanitizeHtml(userInput)}</div>
```

### Authentication

Always check authentication state:
```javascript
// ✓ Good
const { isAuthenticated, user } = useAuth();

if (!isAuthenticated) {
  return <Navigate to="/login" />;
}
```

## Accessibility

### Semantic HTML

Use semantic elements:
```javascript
// ✓ Good
<nav>
  <ul>
    <li><a href="/home">Home</a></li>
  </ul>
</nav>

// ✗ Avoid
<div onClick={goHome}>Home</div>
```

### ARIA Labels

Add ARIA labels to interactive elements:
```javascript
// ✓ Good
<button 
  aria-label={isPlaying ? 'Pause' : 'Play'}
  onClick={togglePlay}
>
  <PlayIcon />
</button>
```

### Keyboard Navigation

Ensure keyboard accessibility:
```javascript
// ✓ Good
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handleClick();
    }
  }}
>
  Click me
</div>
```

### Focus Management

Manage focus in modals:
```javascript
// ✓ Good
useEffect(() => {
  if (isOpen) {
    return trapFocus(modalRef.current);
  }
}, [isOpen]);
```

## Testing

### Unit Tests (Recommended Setup)

```javascript
// Example with Vitest
import { describe, it, expect } from 'vitest';
import { validateEmail } from './validation';

describe('validateEmail', () => {
  it('should accept valid emails', () => {
    expect(validateEmail('test@example.com').valid).toBe(true);
  });
  
  it('should reject invalid emails', () => {
    expect(validateEmail('invalid').valid).toBe(false);
  });
});
```

### Component Tests (Recommended Setup)

```javascript
// Example with React Testing Library
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

test('calls onClick when clicked', () => {
  const handleClick = vi.fn();
  render(<Button onClick={handleClick}>Click me</Button>);
  
  fireEvent.click(screen.getByText('Click me'));
  expect(handleClick).toHaveBeenCalledTimes(1);
});
```

## Error Handling

### Try-Catch for Async Operations

```javascript
// ✓ Good
async function fetchData() {
  try {
    const data = await api.getData();
    return data;
  } catch (error) {
    captureError(error, { context: 'fetchData' });
    toast.error('Failed to load data');
    return null;
  }
}
```

### Error Boundaries

Wrap components in ErrorBoundary:
```javascript
// ✓ Good - Already in App.jsx
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

## Git Workflow

### Commit Messages

Follow conventional commits:
```bash
# Format: <type>(<scope>): <subject>

✓ Good:
feat(player): add shuffle functionality
fix(auth): resolve login redirect loop
docs(readme): update deployment instructions
refactor(ui): extract Button variants to separate file

✗ Avoid:
Fixed bug
Updated files
WIP
```

### Branch Strategy

```bash
main          # Production-ready code
develop       # Integration branch
feature/xxx   # New features
fix/xxx       # Bug fixes
hotfix/xxx    # Urgent production fixes
```

## Code Review Checklist

- [ ] Code follows style guide
- [ ] No console.log statements left
- [ ] Proper error handling
- [ ] Accessibility tested (keyboard, screen reader)
- [ ] Performance considered (memoization, lazy loading)
- [ ] Security best practices followed
- [ ] Comments explain complex logic
- [ ] No hardcoded sensitive data
- [ ] Tests added/updated
- [ ] Documentation updated

## Resources

- [React Best Practices](https://react.dev/learn)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Web.dev Performance](https://web.dev/performance)
- [WCAG Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Supabase Documentation](https://supabase.com/docs)

---

**Maintained by**: Development Team  
**Last Updated**: December 11, 2026
