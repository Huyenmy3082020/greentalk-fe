# Setup Guide

Hướng dẫn setup project từ đầu.

## 📋 Prerequisites

Đảm bảo bạn đã cài đặt:

- **Node.js** >= 20.x
- **pnpm** >= 8.x
- **Git**

### Install pnpm

```bash
npm install -g pnpm
```

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone <repository-url>
cd green-talk-fe
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Environment Variables

Copy file `.env.example` (nếu có) hoặc tạo file `.env`:

```bash
cp .env.example .env
```

Cập nhật các biến môi trường:

```env
VITE_API_URL=http://localhost:3000/api
```

### 4. Start Development Server

```bash
pnpm dev
```

Mở browser tại `http://localhost:3000`

## 📝 Available Scripts

```bash
# Development
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm preview          # Preview production build

# Code Quality
pnpm lint             # Run ESLint
pnpm lint:fix         # Fix ESLint errors
pnpm format           # Format code with Prettier
pnpm format:check     # Check code formatting

# Testing
pnpm test             # Run tests
pnpm test:coverage    # Run tests with coverage
pnpm test:ui          # Run tests with UI
```

## 🔧 IDE Setup

### VS Code

Recommended extensions:

- ESLint
- Prettier
- TypeScript and JavaScript Language Features
- Tailwind CSS IntelliSense

### Settings

Tạo file `.vscode/settings.json`:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true
}
```

## 🐛 Troubleshooting

### Port Already in Use

Nếu port 3000 đã được sử dụng:

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Hoặc đổi port trong vite.config.ts
```

### Module Not Found

```bash
# Clear cache và reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### TypeScript Errors

```bash
# Restart TypeScript server trong VS Code
# Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"
```

## 📚 Next Steps

1. Đọc [Architecture Guide](./ARCHITECTURE.md)
2. Đọc [Contributing Guide](./CONTRIBUTING.md)
3. Đọc [Git Standards](./GIT-STANDARDS.md)

---

**Need Help?** Tạo issue hoặc liên hệ team lead.

