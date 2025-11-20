# CODEBUDDY.md This file provides guidance to CodeBuddy Code when working with code in this repository.

## Project Overview

**Mini Game PLUS** is a game development competition/exhibition platform built with Next.js 15, featuring bilingual support (Chinese/English), voting system, admin dashboard, and automatic translation capabilities powered by Tencent Cloud API.

**Tech Stack:**
- Next.js 15.2.4 (React 19, App Router)
- TypeScript 5
- Prisma ORM + MySQL
- NextAuth.js v5 (beta) with JWT sessions
- TailwindCSS + Radix UI components
- Docker + Docker Compose for deployment
- Tencent Cloud Translation API

**Production URL:** https://minigame.gdhsc.edu.cn

---

## Essential Commands

### Development

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Type checking
pnpm typecheck

# Linting
pnpm lint
```

### Database Operations

```bash
# Push schema changes to database
pnpm prisma db push

# Seed database with initial data
pnpm seed
# (equivalent to: npx prisma db push && node prisma/seed.js)

# Create admin user
node scripts/create-admin.js

# Initialize contest configuration
node scripts/init-contest-config.js

# Initialize voting settings
node scripts/init-voting-config.js

# Apply database indexes for performance
node scripts/apply-indexes.js

# Migrate categories to database
node scripts/migrate-categories-to-db.js

# Open Prisma Studio (database GUI)
npx prisma studio
```

### Translation System

```bash
# Test translation extension
node scripts/test-translation-extension.js

# Test translation middleware
node scripts/test-translation-middleware.js

# Verify translation setup
node scripts/verify-translation-setup.js
```

### Docker Deployment

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f app
docker-compose logs -f db

# Stop services
docker-compose down

# Restart specific service
docker-compose restart app

# Execute command in container
docker-compose exec app bash

# Database backup
docker exec minigames-db-1 sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" minigame_db' > backup.sql
```

### Utility Scripts

```bash
# Clear production cache
node scripts/clear-production-cache.js

# Performance testing
node scripts/performance-test.js

# Verify works statistics
node scripts/verify-works-stats.js

# Check registration config
node scripts/check-registration-config.js
```

---

## Architecture & Critical Patterns

### 1. Edge Runtime vs Node.js Runtime Separation

**CRITICAL:** This project has a specific pattern to handle Prisma's incompatibility with Edge Runtime.

**Files:**
- `auth-edge.ts` - Edge Runtime compatible auth (NO Prisma imports)
- `auth.ts` - Node.js Runtime auth (with Prisma)
- `middleware.ts` - Uses `auth-edge.ts` for route protection
- `lib/prisma.ts` - Throws error if run in Edge Runtime

**Pattern:**
```typescript
// middleware.ts (runs in Edge Runtime)
import { auth } from '@/auth-edge'; // ✅ Edge-compatible

// app/api/*/route.ts (runs in Node.js Runtime)
import { auth } from '@/auth'; // ✅ Has Prisma access

// lib/prisma.ts
if (process.env.NEXT_RUNTIME === 'edge') {
  throw new Error('PrismaClient cannot be used in Edge Runtime');
}
```

**NEVER:**
- Import Prisma in middleware
- Import Prisma in any Edge Runtime code
- Use `auth.ts` in middleware

### 2. Translation System Architecture

The project implements automatic translation using a **multi-layer approach**:

**Components:**
1. **Translation Extension** (`lib/prisma-translation-extension.ts`) - Prisma extension that intercepts queries
2. **Translation Middleware** (`lib/auto-translation-middleware.ts`) - Legacy middleware approach (currently disabled)
3. **Translation Service** (`lib/translation-service.ts`) - Core Tencent Cloud API integration
4. **Translation Cache** (`lib/translation-cache.ts`) - Memory + Database dual-layer caching

**Configuration:** `TRANSLATION_CONFIGS` in `auto-translation-middleware.ts` defines which models/fields auto-translate:
```typescript
{
  model: 'Work',
  fields: ['title', 'description', 'tech', 'reviewFeedback'],
  sourceLocale: 'zh',
  targetLocales: ['en']
}
```

**How it Works:**
- When data is created/updated, translation extension pre-translates to cache
- On query with different locale, cached translations are retrieved
- Rate limiting prevents API quota exhaustion

**Enable/Disable:**
```env
ENABLE_AUTO_TRANSLATION=false  # Disable translation extension
```

### 3. NextAuth Configuration

**Key Files:**
- `auth.config.ts` - Shared config (pages, callbacks, session strategy)
- `auth.ts` - Node.js runtime auth with Prisma adapter
- `auth-edge.ts` - Edge runtime auth (JWT only, no database)

**Important Settings:**
```typescript
session: { 
  strategy: "jwt",
  maxAge: 24 * 60 * 60  // 24 hours
}

debug: true  // ⚠️ Should be false in production!
```

**Known Issue:** `debug: true` in production exposes sensitive info - should be:
```typescript
debug: process.env.NODE_ENV === 'development'
```

### 4. Database Connection Management

**Pattern:** Global singleton to prevent connection pool exhaustion during hot reload:

```typescript
// lib/prisma.ts
declare global {
  var prisma: ExtendedPrismaClient | undefined
}

export const prisma = global.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma
}
```

**Connection Pool:** Configured for 20 connections with 60s timeout.

### 5. Voting System Rate Limiting

**CRITICAL SECURITY ISSUE:** Current rate limiter uses in-memory Map:

```typescript
// app/api/vote/route.ts
const rateLimiter = {
  requests: new Map<string, number[]>()  // ❌ Only works for single instance
}
```

**Problem:** Fails in multi-instance Docker deployments (each container has separate memory).

**TODO:** Implement Redis-based or database-backed rate limiting for production scaling.

### 6. File Storage Architecture

**Pattern:** Files stored in `public/` directory, accessed via universal API:

```
public/
├── images/
│   ├── works/uploads/    # Work thumbnails
│   └── site/             # Site branding
├── videos/
│   └── works/uploads/    # Demo videos
└── games/
    └── uploads/          # Downloadable games (up to 500MB)
```

**API Route:** `app/api/files/[...path]/route.ts` - Universal file access with:
- Range request support (for video streaming)
- Content-Type detection
- Security validation

**Nginx Configuration:** Rewrites file requests to API:
```nginx
location ~ ^/(images|videos|games|favicon)/ {
  rewrite ^/(.*)$ /api/files/$1 break;
  proxy_pass http://localhost:3000;
}
```

### 7. Internationalization (i18n) & Multi-Engine Translation

**Structure:**
- `lib/i18n/locales/zh.ts` - Chinese translations
- `lib/i18n/locales/en.ts` - English translations
- `lib/i18n/language-context.tsx` - React context for language switching
- `lib/translation-engines.ts` - **10 translation engines** (6 免费 + 4 付费)
- `lib/translation-service-enhanced.ts` - Multi-engine service with failover

**Pattern:** Two-tier translation:
1. **Static UI translations:** `locales/zh.ts` and `locales/en.ts`
2. **Dynamic content translation:** Auto-translation extension for database content

**🆕 Major Upgrade (v2.1.0 - 2025-11-19):**
- ✅ **10 translation engines** (previously 5) - 100% increase!
- ✅ **6 free engines** (DeepL, MyMemory, Google, Bing, LibreTranslate, Reverso)
- ✅ **Zero-config startup** - Works out of the box without API keys
- ✅ **Timeout control** - All engines have 5-8s timeout (prevent hanging)
- ✅ **99.9%+ availability** - Multiple fallback engines
- ✅ Automatic failover (switches to backup engine if primary fails)
- ✅ Load balancing (selects best-performing engine)
- ✅ Intelligent caching (memory + database, 80%+ hit rate)
- ✅ Performance monitoring (real-time engine stats)
- ✅ 100% backward compatible (no code changes needed)

**Translation Strategies:**
```bash
# failover (default) - High availability, auto-switches engines
TRANSLATION_STRATEGY="failover"

# load-balance - Optimal performance, distributes load
TRANSLATION_STRATEGY="load-balance"

# preferred-only - Single engine only
TRANSLATION_STRATEGY="preferred-only"
```

**Available Engines (按优先级排序):**
```bash
# 🆓 Free Engines (No API key needed)
1. DeepL          # ⭐⭐⭐⭐⭐ Highest quality, recommended
2. MyMemory       # ⭐⭐⭐⭐ Stable and reliable
3. Google         # ⭐⭐⭐⭐ Wide support (improved timeout)
4. Bing           # ⭐⭐⭐⭐ Fast (Microsoft)
5. LibreTranslate # ⭐⭐⭐ Open-source, can self-host
6. Reverso        # ⭐⭐⭐ Free with context support

# 💰 Paid Engines (Require API keys)
1. Tencent Cloud  # ⭐⭐⭐⭐⭐ Highest quality (primary)
2. Papago (Naver) # ⭐⭐⭐⭐ NEW! Good for Asian languages
3. Youdao         # ⭐⭐⭐ Has free quota
4. Baidu          # ⭐⭐⭐ Has free quota
```

**Recommended Setup:**
```bash
# 🆓 Complete Free Setup (No API keys needed):
ENABLE_DEEPL="true"
ENABLE_MYMEMORY="true"
ENABLE_GOOGLE_TRANSLATE="true"
ENABLE_BING_TRANSLATE="true"
ENABLE_REVERSO="true"
ENABLE_LIBRE="true"
# Now you have 6 free engines!

# 🎯 Production (High quality + High availability):
TENCENT_SECRET_ID="..."      # Paid, highest quality
ENABLE_DEEPL="true"           # Free backup, high quality
ENABLE_MYMEMORY="true"        # Free backup, stable
TRANSLATION_STRATEGY="failover"

# ⚡ High Concurrency (Load balancing):
# Enable all free engines
TRANSLATION_STRATEGY="load-balance"
```

**Test Engines:**
```bash
# Test all available engines
node scripts/test-new-translation-engines.js

# Expected: 6+ engines available
# ✅ deepl, mymemory, google, bing, libre, reverso
```

**Docs:** See `docs/MULTI_ENGINE_TRANSLATION_GUIDE.md` for complete guide

### 8. System Configuration Service

**Pattern:** Centralized config management with caching:

**File:** `lib/system-config.ts`

**Features:**
- Group-based config storage (site, voting, features)
- In-memory cache with 5-minute TTL
- JSON schema validation
- Batch updates

**Models:**
- `SystemSettings` - Key-value settings
- `ContestConfig` - JSON-based competition configuration

### 9. Real-time Features

**File:** `lib/realtime.ts`

**Pattern:** Server-Sent Events (SSE) for live updates:
- Vote count updates
- Admin dashboard real-time stats
- Event-driven architecture with memory-based event bus

**Usage:**
```typescript
// Subscribe to events
GET /api/realtime?events=vote,stats

// Emit events from server
emitEvent('vote', { workId, newVoteCount })
```

---

## Project Structure Deep Dive

### Directory Organization

```
app/
├── [locale]/                 # Internationalized routes (zh/en)
│   ├── page.tsx             # Homepage
│   ├── works/               # Work showcase pages
│   ├── admin/               # Admin dashboard
│   ├── account/             # User account pages
│   └── login/               # Auth pages
└── api/                     # API routes (Node.js runtime)
    ├── auth/                # NextAuth endpoints
    ├── works/               # Work CRUD
    ├── vote/                # Voting system
    ├── translation/         # Translation API
    ├── files/               # File serving
    └── admin/               # Admin operations

components/
├── ui/                      # Radix UI primitives
├── auth/                    # Login/register forms
├── works/                   # Work cards, filters
└── admin/                   # Admin panels, charts

lib/
├── i18n/                    # Internationalization
├── interfaces/              # TypeScript interfaces
├── prisma.ts                # Database client
├── auth.ts & auth-edge.ts   # Authentication
├── translation-*.ts         # Translation system
└── system-config.ts         # Config management

prisma/
├── schema.prisma            # Database schema
├── seed.js                  # Database seeding
└── migrations/              # SQL migration scripts

scripts/
├── create-admin.js          # Admin user creation
├── init-*.js                # Data initialization
└── test-*.js                # Testing utilities
```

### Key Models (Prisma Schema)

**Core Entities:**
- `User` - Users with roles (user/admin)
- `Work` - Game submissions
- `Author` - Work creators (linked to users or standalone)
- `VoteRecord` - IP-based voting records
- `WorkReview` - Admin review workflow
- `TranslationCache` - Translation caching

**Configuration:**
- `SystemSettings` - Key-value settings
- `ContestConfig` - JSON contest configuration

**Analytics:**
- `ViewRecord` - Work views tracking
- `PlayRecord` - Game play tracking

### Environment Variables

**Required:**
```env
DATABASE_URL=mysql://user:pass@host:3306/db
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>
```

**Optional:**
```env
# Translation (disable to avoid API costs)
TENCENT_SECRET_ID=your_secret_id
TENCENT_SECRET_KEY=your_secret_key
ENABLE_AUTO_TRANSLATION=false

# Development
NODE_ENV=development|production
```

---

## Common Workflows

### Adding a New Translatable Model

1. Update `TRANSLATION_CONFIGS` in `lib/auto-translation-middleware.ts`:
```typescript
{
  model: 'YourModel',
  fields: ['fieldToTranslate'],
  sourceLocale: 'zh',
  targetLocales: ['en']
}
```

2. Fields are automatically translated on create/update
3. No code changes needed for queries - extension handles it

### Creating Admin User

```bash
node scripts/create-admin.js
# Follow prompts to enter email/password
```

### Deploying Updates

```bash
# On server
cd /home/hsxy/MiniGame
git pull  # or upload files
docker-compose down
docker-compose up -d --build
docker-compose logs -f app  # Monitor startup
```

### Database Schema Changes

```bash
# 1. Modify prisma/schema.prisma
# 2. Push changes
pnpm prisma db push

# 3. For production with existing data, create migration
pnpm prisma migrate dev --name your_migration_name
```

### Debugging Edge Runtime Issues

**Symptoms:** "PrismaClient is unable to run in this browser environment"

**Check:**
1. Ensure middleware uses `auth-edge.ts` not `auth.ts`
2. Verify no Prisma imports in middleware
3. Check `lib/prisma.ts` has runtime guard
4. Rebuild Docker image: `docker-compose up -d --build`

---

## Known Issues & TODOs

### Security Issues (from PROJECT_AUDIT_REPORT.md)

1. **[MEDIUM] Debug mode in production**
   - `auth.config.ts` has `debug: true`
   - Should be environment-conditional

2. **[HIGH] Rate limiter fails in multi-instance**
   - `app/api/vote/route.ts` uses in-memory Map
   - Bypassed in Docker multi-replica deployment
   - Needs Redis or database implementation

3. **[MEDIUM] Translation middleware disabled**
   - Commented out in `lib/prisma.ts` due to Edge runtime conflicts
   - Now resolved via Prisma extension approach
   - Can be safely removed

### Performance Optimizations Needed

**Missing Database Indexes:**
```sql
CREATE INDEX idx_vote_ip_date ON VoteRecord(ip, voteDate);
CREATE INDEX idx_vote_work_date ON VoteRecord(workId, voteDate);
CREATE INDEX idx_work_status_active ON Work(status, isActive);
CREATE INDEX idx_work_category_year ON Work(category, year);
CREATE INDEX idx_translation_cache_lookup 
  ON TranslationCache(sourceLocale, targetLocale, expiresAt);
```

Run: `node scripts/apply-indexes.js`

---

## Testing Guidelines

### Manual Testing Checklist

**Authentication:**
- [ ] User registration
- [ ] User login/logout
- [ ] Admin login
- [ ] Protected route access (/admin, /account)

**Works:**
- [ ] Browse works
- [ ] Filter by category/year
- [ ] View work details
- [ ] Play embedded games
- [ ] Download games

**Voting:**
- [ ] Vote for a work
- [ ] Daily limit enforcement (10 votes)
- [ ] IP rate limiting (5 votes/minute)
- [ ] Vote count updates

**Translation:**
- [ ] Switch language (zh/en)
- [ ] New content auto-translates
- [ ] Cached translations load quickly

**Admin:**
- [ ] Dashboard statistics
- [ ] Work approval workflow
- [ ] User management
- [ ] File uploads (images, videos, games up to 500MB)

### Performance Testing

```bash
node scripts/performance-test.js
```

---

## Deployment Checklist

Before deploying to production:

- [ ] Set `debug: false` in `auth.config.ts`
- [ ] Generate strong `NEXTAUTH_SECRET`
- [ ] Configure database with strong passwords
- [ ] Apply database indexes (`scripts/apply-indexes.js`)
- [ ] Verify `auth-edge.ts` is present
- [ ] Test file uploads (max 600MB configured)
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure Nginx with proper cache headers
- [ ] Set up log rotation
- [ ] Configure automated database backups
- [ ] Test translation API quota limits

---

## Important Configuration Files

### `next.config.mjs`
- `output: 'standalone'` - Required for Docker
- `cache: false` in dev - Prevents Windows file locking
- `maxRequestBodySize: '600mb'` - Supports large game uploads

### `docker-compose.yml`
- App container on port 3000
- MySQL container on port 3306
- Persistent volume for MySQL data
- Environment variables for both services

### `ecosystem.config.js`
- PM2 configuration for non-Docker deployment
- Cluster mode for multi-core utilization
- Log file locations

### `nginx.conf` (in deployment guide)
- HTTPS redirect
- File serving with range requests
- 600MB upload limit
- Proxy configuration with proper headers

---

## Troubleshooting

**Build fails with Prisma error:**
```bash
npx prisma generate
pnpm build
```

**Docker container won't start:**
```bash
docker-compose logs app
# Check for Edge Runtime errors
# Verify auth-edge.ts exists
```

**Translation not working:**
```bash
# Check API credentials
node scripts/verify-translation-setup.js

# Test manually
node scripts/test-translation-extension.js
```

**Database connection issues:**
```bash
# Verify connection string
docker-compose exec app env | grep DATABASE_URL

# Test database
docker-compose exec db mysql -u minigame -p
```

**File upload 413 error:**
- Check Nginx `client_max_body_size`
- Verify `serverRuntimeConfig.maxRequestBodySize` in `next.config.mjs`

---

## Additional Resources

- **Production Deployment Guide:** `production-deployment-guide.md`
- **Project Audit Report:** `PROJECT_AUDIT_REPORT.md`
- **Translation Documentation:** `docs/TRANSLATION_EXTENSION_GUIDE.md`
- **README:** `README.md`
