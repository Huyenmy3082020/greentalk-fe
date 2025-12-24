# --- Stage 1: Build app with Node 22-alpine and pnpm ---
FROM node:22-alpine AS builder

WORKDIR /app

# Cài pnpm (dùng corepack để đảm bảo version pnpm chuẩn)
RUN corepack enable && corepack prepare pnpm@8.15.5 --activate

# Copy lockfile và package.json trước để tận dụng cache layer
COPY package.json pnpm-lock.yaml ./

# Cài dependencies production và dev (build cần devDeps)
RUN pnpm install --force

# Copy toàn bộ source code (sau khi đã cài xong node_modules để cache tốt hơn)
COPY . .

# Nếu dùng env production thì uncomment dòng dưới
# COPY .env.production .env

# Build production bằng Vite (không cần tsc riêng)
RUN pnpm vite build

# --- Stage 2: Serve bằng Nginx ---
FROM nginx:alpine

# Copy file build từ stage trước
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]