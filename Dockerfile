# Dockerfile for Next.js application with pnpm

# Stage 1: Install dependencies
FROM node:20-alpine3.19 AS deps
# Install pnpm and Playwright dependencies
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy dependency-related files
COPY package.json pnpm-lock.yaml .npmrc ./

# Copy prisma schema
# Ensure you have a `prisma` directory with `schema.prisma` if you use it
COPY prisma ./prisma/

# Install dependencies using pnpm
RUN pnpm install --frozen-lockfile

# If you are using Prisma, generate the client
# RUN pnpm prisma generate


# Stage 2: Build the application
FROM node:20-alpine3.19 AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/prisma ./prisma

# Re-install pnpm in this stage
RUN npm install -g pnpm

COPY . .

# Disable Next.js telemetry
ENV NEXT_TELEMETRY_DISABLED 1

# Generate Prisma Client before building
RUN pnpm prisma generate

# Set build-time environment variables
ARG DATABASE_URL
ARG NEXTAUTH_SECRET
ARG NEXTAUTH_URL
ARG NEXT_PUBLIC_APP_URL
ARG TENCENT_SECRET_ID
ARG TENCENT_SECRET_KEY

# Set environment variables for build
# 提供默认值以避免构建时缺少环境变量导致失败
ENV DATABASE_URL=${DATABASE_URL:-mysql://minigame:HSxy@123@db:3306/minigame_db}
ENV NEXTAUTH_SECRET=${NEXTAUTH_SECRET:-dev-build-secret}
ENV NEXTAUTH_URL=${NEXTAUTH_URL:-http://localhost:3000}
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL:-http://localhost:3000}
ENV TENCENT_SECRET_ID=${TENCENT_SECRET_ID:-}
ENV TENCENT_SECRET_KEY=${TENCENT_SECRET_KEY:-}
ENV NODE_ENV=production

# Build the Next.js application (skip linting for faster builds)
RUN BUILD_STANDALONE=true pnpm build --no-lint


# Stage 3: Production image
FROM node:20-alpine3.19 AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED 1

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy standalone output
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Create upload directories with proper permissions
RUN mkdir -p /app/public/images/works/uploads \
    && mkdir -p /app/public/videos/works/uploads \
    && mkdir -p /app/public/games/uploads \
    && chown -R nextjs:nodejs /app/public

# Copy the entrypoint script
COPY --chown=nextjs:nodejs docker-entrypoint.sh .
RUN chmod +x docker-entrypoint.sh

USER nextjs

EXPOSE 3000

ENV PORT 3000

# Set the entrypoint script
ENTRYPOINT ["./docker-entrypoint.sh"]

# Start the server using the entrypoint script
CMD ["node", "server.js"]