# 🛡️ Evana vocal pro — Enterprise Code Quality System

Multi-layered protection that catches bugs **before they reach production**.

---

## 📋 What's Installed

| Tool | Purpose |
|------|---------|
| **ESLint v10** + `typescript-eslint` | Catch logic & syntax bugs while typing |
| **Prettier v3** | Auto-format code consistently |
| **eslint-plugin-react-hooks** | Enforce React Hook rules (prevents stale closures, infinite loops) |
| **eslint-plugin-react-refresh** | HMR safety in dev |
| **Husky v9** | Git hooks engine |
| **lint-staged v16** | Run linters only on changed files (fast) |
| **Custom Logger** (`src/utils/logger.ts`) | Structured error telemetry |
| **Error Boundary** (`src/components/ErrorBoundary.tsx`) | Prevent white screens of death |

---

## 🚀 Quick Start

### One-time setup (after cloning)

```bash
npm install
npm run prepare    # installs Husky git hooks
```

### Daily commands

```bash
npm run dev           # Start dev server with HMR
npm run lint          # Check for code issues
npm run lint:fix      # Auto-fix what can be fixed
npm run format        # Auto-format all files
npm run typecheck     # Run TypeScript type checker
npm run validate      # Run ALL checks (typecheck + lint + format check)
npm run build         # Production build
```

---

## 🛡️ Layer 1 — Proactive Bug Prevention (ESLint)

`eslint.config.js` enforces:

- **React Hook rules** — catches dependency array bugs, conditional hooks
- **TypeScript strict checks** — no floating promises, no misused promises
- **Code quality** — `prefer-const`, `no-var`, `eqeqeq`, `no-debugger`
- **Async safety** — `no-floating-promises`, `await-thenable`
- **Import hygiene** — `no-duplicate-imports`, `consistent-type-imports`
- **Prettier integration** — formatting issues become lint errors

### Editor integration

**VS Code** — Install these extensions:
- `dbaeumer.vscode-eslint` (ESLint)
- `esbenp.prettier-vscode` (Prettier)

Add to `.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

---

## 🚪 Layer 2 — Autonomous Gatekeeping (Husky + lint-staged)

`.husky/pre-commit` runs **before every commit**. If it fails, the commit is **blocked**.

### What it checks:
1. **Prettier** auto-formats staged files
2. **ESLint** runs with `--max-warnings=0` (zero tolerance)
3. **TypeScript** type-checks the entire project

### Bypass (emergency only):
```bash
git commit --no-verify -m "Emergency commit"
```
⚠️ This skips all safety checks. Don't make it a habit.

---

## 🚨 Layer 3 — Fault-Tolerant UI (Error Boundary)

Wraps the entire app in `<ErrorBoundary>` (see `src/main.tsx`).

When a React render error occurs, users see:
- Beautiful fallback UI (no white screen)
- Stack trace (in dev mode only)
- "Try Again", "Reload App", "Copy Diagnostics" buttons
- Unique error ID for support tickets

### Catches:
✅ Render errors in any component
✅ `componentDidMount` errors
✅ `useEffect` synchronous errors

### Does NOT catch (use try/catch + logger.error):
❌ Event handler errors
❌ Async errors (use `unhandledrejection` handler — already installed)
❌ SSR errors

---

## 🔍 Layer 4 — Easy Tracing & Debugging

### Source Maps
- **Development**: Full inline source maps — every error traces to exact line in your `.tsx` file
- **Production**: `hidden` source maps — generated but not referenced (upload to Sentry/Bugsnag)
- **TypeScript** preserves function names with `keepNames: true`

### Structured Logger Usage

```typescript
import { logger } from "@/utils/logger";

// Info / debug
logger.info("user.login", { userId: "abc123" });
logger.debug("audio.context.created", { sampleRate: 44100 });

// Warnings
logger.warn("api.slow_response", { endpoint: "/v1/songs", ms: 4500 });

// Errors with full context
try {
  await fetchSong(id);
} catch (err) {
  logger.error("api.fetch.failed", err, { songId: id, retryCount: 3 });
}

// Fatal (auto-included in error boundary)
logger.fatal("payment.system.down", err, { provider: "Chapa" });
```

### Console output (dev mode):

```
🔍 [DEBUG]   audio.context.created  { sampleRate: 44100 }
ℹ️ [INFO]    user.login             { userId: "abc123" }
⚠️ [WARN]    api.slow_response      { endpoint: "/v1/songs", ms: 4500 }
❌ [ERROR]   api.fetch.failed
   ▼ collapsed group with full stack trace
   Error: Network timeout
   Stack trace: ...
   Context: { songId: "x", retryCount: 3 }
```

### Production output (JSON for log aggregators):

```json
{
  "level": "error",
  "message": "api.fetch.failed",
  "timestamp": "2026-01-15T14:32:18.234Z",
  "context": { "songId": "x", "retryCount": 3 },
  "error": { "name": "Error", "message": "Network timeout", "stack": "..." },
  "meta": { "url": "...", "userAgent": "...", "appVersion": "1.0.0", "sessionId": "..." }
}
```

---

## 🎯 Recommended Workflow

```
┌─────────────────────────────────────────────────────────────┐
│  1. Code in editor → ESLint catches bugs as you type        │
│  2. Save file → Prettier auto-formats                        │
│  3. git add → stages files                                   │
│  4. git commit → Husky runs lint-staged + tsc                │
│  5. If anything fails → commit blocked, fix issues           │
│  6. If passes → commit goes through                          │
│  7. CI/CD → npm run validate before deploy                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🆘 Troubleshooting

### "Husky hook not running"
```bash
npm run prepare
chmod +x .husky/pre-commit
```

### "ESLint version conflicts"
```bash
rm -rf node_modules package-lock.json
npm install
```

### "Source maps not loading in browser"
Open DevTools → Settings → Preferences → check "Enable JavaScript source maps"

---

**Built for Evana vocal pro — Enterprise Edition**
