# Contributing Guide

Thank you for contributing to the project! This guide explains how to contribute effectively.

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20
- pnpm >= 8
- Git

### Setup Development Environment

```bash
# Clone repository
git clone <repository-url>
cd green-talk-fe

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Start development server
pnpm dev
```

## 📝 Development Workflow

### 1. Create a Branch

Create a branch from `develop` or `main`:

```bash
git checkout -b GRNT-1234
```

**Note:** Branch name must be the ISSUE-ID (e.g., GRNT-1234)

### 2. Make Changes

- Follow coding standards
- Ensure code passes lint and type checks
- Write commit messages following [Conventional Commits](./git-standards.md)

### 3. Commit Changes

```bash
git add .
git commit -m "feat(auth): add login functionality"
```

### 4. Push and Create PR

```bash
git push origin GTRF-1234
```

Then create a Pull Request on GitHub.

## 📋 Code Standards

### TypeScript

- Use TypeScript strict mode
- Define types/interfaces clearly
- Avoid `any`, use `unknown` if necessary

### Code Style

- Run `pnpm format` before committing
- Follow ESLint rules
- Use Prettier for formatting

### File Naming

- Components: PascalCase (e.g., `Button.tsx`)
- Utilities: camelCase (e.g., `utils.ts`)
- Constants: UPPER_SNAKE_CASE (e.g., `API_ENDPOINTS`)

## 🧪 Testing

```bash
# Run tests
pnpm test

# Run tests with coverage
pnpm test:coverage

# Run tests in watch mode
pnpm test:watch
```

## 📦 Project Structure

```
src/
├── app/              # Pages/routes
├── components/       # Reusable components
│   ├── atoms/        # Atomic components
│   ├── molecules/    # Composite components
│   ├── organisms/    # Complex components
│   └── ui/           # Shadcn UI components
├── hooks/            # Custom React hooks
├── lib/              # Utilities & helpers
│   ├── configs/      # Configuration files (env, routes, etc.)
│   ├── constants/    # App constants (error codes, etc.)
│   └── error-handler.ts  # Error handling utilities
├── middleware/       # Route middleware
├── providers/        # React context providers
├── services/         # API services
│   ├── api/          # API service functions
│   ├── hooks/        # Service hooks
│   └── axios.ts      # Axios instance
├── stores/           # Zustand stores
└── types/            # TypeScript types (api, auth, common, error)
```

See the [Architecture Guide](./ARCHITECTURE.md) for details.

## ✅ Checklist Before PR

- [ ] Code passes lint (`pnpm lint`)
- [ ] Code format check passes (`pnpm format:check`)
- [ ] Type check passes (`pnpm tsc --noEmit`)
- [ ] Tests pass (if any)
- [ ] No console.log in production code
- [ ] Commit message follows format
- [ ] PR description is clear

## 🐛 Reporting Bugs

When reporting a bug, please provide:

1. Description of the bug
2. Steps to reproduce
3. Expected behavior
4. Actual behavior
5. Screenshots (if any)
6. Environment (browser, OS, version)

## 💡 Suggesting Features

When proposing a feature:

1. Describe the feature and use case
2. Explain why the feature is useful
3. Suggest an implementation (if any)

## 📞 Questions?

If you have questions, open an issue or contact the team lead.

---

Thank you for contributing! 🎉
