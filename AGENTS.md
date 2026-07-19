# AGENTS.md

This is the entry point for any AI agent or developer working in this repo. Read this first. It routes you to the right file(s) — it is not the rules/specs itself.

## Project Overview

**Srimaccafes** is a B2B + B2C e-commerce platform for edible waffle cups with bilingual support (English/Tamil).

**Tech Stack:**
- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS 4
- **Database:** MongoDB Atlas with Prisma ORM
- **Cache:** Redis Cloud
- **File Storage:** Cloudinary
- **Payments:** Razorpay
- **Notifications:** Email (Nodemailer) + WhatsApp Business API
- **Authentication:** Custom JWT + Google OAuth

## Project Structure

```
srimaccafes/
├── apps/
│   ├── web/                     # Next.js main application
│   │   ├── app/                 # Next.js App Router pages
│   │   ├── components/          # React components
│   │   ├── lib/                 # Utility libraries
│   │   ├── prisma/              # Database schema and migrations
│   │   ├── config/              # Configuration files
│   │   └── public/              # Static assets
│   └── worker/                  # Background worker for CRON/WhatsApp
├── packages/
│   └── shared/                  # Shared types, constants, utilities
└── docs/                        # Project documentation
```

## Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB Atlas account
- Redis Cloud account
- Cloudinary account
- Razorpay account

### Initial Setup

1. **Clone and navigate to the web app:**
   ```bash
   cd apps/web
   npm install
   ```

2. **Configure environment variables:**
   - Copy `config/env.example.ts` to `config/env.local.ts`
   - Fill in your actual values
   - Reference `.agents/resources/.env.local` for the production credentials

3. **Set up database:**
   ```bash
   npm run prisma:generate
   npm run prisma:push
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

## Development Workflow

### Available Scripts (Web App)

- `npm run dev` - Start development server on http://localhost:3000
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run type-check` - Run TypeScript type checking
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:push` - Push schema changes to database
- `npm run prisma:studio` - Open Prisma Studio for database GUI

### Available Scripts (Shared Package)

```bash
cd packages/shared
npm run build    # Build TypeScript to dist/
npm run dev      # Watch mode for development
npm run clean    # Clean dist/ folder
```

## Key Configuration Files

### Web App
- `apps/web/config/env.ts` - Environment variables loader
- `apps/web/config/env.local.ts` - Local environment values (gitignored)
- `apps/web/tailwind.config.ts` - Tailwind CSS with design system
- `apps/web/next.config.ts` - Next.js configuration
- `apps/web/prisma/schema.prisma` - Database schema
- `apps/web/.prettierrc` - Prettier configuration

### Shared Package
- `packages/shared/src/types/` - TypeScript type definitions
- `packages/shared/src/constants/` - Application constants
- `packages/shared/src/i18n/` - Internationalization keys
- `packages/shared/src/utils/` - Utility functions

## Design System

### Brand Colors
- **Primary:** Deep Forest Green (#1B4332) - Eco-friendly, professional
- **Secondary:** Warm Amber (#D4880F) - Appetizing, warm
- **Accent:** Chocolate Brown (#5C3D2E) - Product-relevant, earthy

### Typography
- Sans-serif font family (Geist Sans)
- Mobile-first responsive design
- Accessible color contrasts (WCAG AA compliant)

### Spacing System
- Base scale: 4px
- Consistent spacing across components
- Responsive breakpoints

## Database Architecture

### Key Models
- `User` - B2C, B2B, and admin users with RBAC
- `Product` - Product catalog with variants and bilingual content
- `Order` - Full order lifecycle with status tracking
- `LogoArtwork` - Custom logo approval workflow
- `AdminStaff` - Admin panel users with role-based permissions

### Database Features
- MongoDB with Prisma ORM
- Bilingual text support (English/Tamil)
- Embedded documents for complex data
- Indexes for performance optimization

## Integration Points

### External Services
- **MongoDB Atlas:** Production database
- **Redis Cloud:** Caching and session management
- **Cloudinary:** Image and file storage
- **Razorpay:** Payment processing
- **Meta WhatsApp Business API:** WhatsApp notifications
- **Gmail SMTP:** Email notifications

### Library Files
- `lib/prisma.ts` - Database client with connection pooling
- `lib/redis.ts` - Redis client with helper functions
- `lib/cloudinary.ts` - Cloudinary integration
- `lib/razorpay.ts` - Razorpay payment integration
- `lib/email.ts` - Email service with templates

## Code Quality Standards

### Linting and Formatting
- **ESLint:** Code quality and error detection
- **Prettier:** Code formatting with consistent style
- **TypeScript:** Strict type checking enabled

### Pre-commit Checklist
1. Run `npm run type-check` - No TypeScript errors
2. Run `npm run lint` - No linting errors  
3. Run `npm run format:check` - Code properly formatted
4. Test functionality manually

## Architecture Patterns

### Frontend
- **App Router:** Next.js 16 App Router for routing
- **Server Components:** Default for better performance
- **Client Components:** Only when interactivity needed
- **API Routes:** Server-side endpoints
- **Server Actions:** Mutations and server-side logic

### Backend
- **Repository Pattern:** Data access abstraction
- **Service Layer:** Business logic separation
- **Middleware:** Authentication and authorization
- **Error Handling:** Consistent error responses

### State Management
- **Server State:** React Query/SWR for API data
- **Client State:** React Context for UI state
- **Form State:** React Hook Form for forms
- **Session State:** Redis-backed sessions

## Security Best Practices

- **Authentication:** JWT tokens with secure storage
- **Authorization:** Role-based access control (RBAC)
- **Data Validation:** Zod schemas for input validation
- **SQL Injection:** Prisma ORM prevents injection
- **XSS Prevention:** React's built-in escaping
- **CSRF Protection:** Next.js built-in CSRF protection
- **Rate Limiting:** Redis-based rate limiting
- **Secure Headers:** Next.js security headers

## Performance Optimization

- **Image Optimization:** Next.js Image component with Cloudinary
- **Code Splitting:** Automatic route-based splitting
- **Lazy Loading:** Components and images
- **Caching:** Redis for frequent database queries
- **Bundle Optimization:** Tree shaking and minification
- **CDN:** Vercel Edge Network for static assets

## Internationalization (i18n)

### Supported Languages
- English (en) - Default
- Tamil (ta) - Full support

### Implementation
- Bilingual text fields in database
- Locale-specific routing
- Language selector in UI
- SEO-friendly with hreflang tags

## Testing Strategy

### Unit Testing
- Utility functions
- Business logic
- Data validation

### Integration Testing
- API endpoints
- Database operations
- External service integrations

### E2E Testing
- Critical user flows
- Checkout process
- Authentication flows

## Deployment

### Environment Setup
1. **Development:** Local development with `.env.local`
2. **Staging:** Preview deployments on Vercel
3. **Production:** Vercel for web app, Railway/Render for worker

### Deployment Steps
1. Update environment variables
2. Run database migrations
3. Build application: `npm run build`
4. Test production build locally
5. Deploy to Vercel
6. Run smoke tests
7. Monitor for issues

### Monitoring
- **Error Tracking:** Sentry (to be configured)
- **Analytics:** Google Analytics (to be configured)
- **Performance:** Vercel Analytics
- **Uptime:** Uptime monitoring (to be configured)

## Troubleshooting

### Common Issues

**Database Connection Failed**
- Check MongoDB URI in environment variables
- Verify IP whitelist in MongoDB Atlas
- Ensure network connectivity

**Redis Connection Failed**
- Check Redis URI in environment variables
- Verify Redis Cloud instance is running
- Check network connectivity

**Build Errors**
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run type-check`

**Environment Variables Not Loading**
- Ensure `config/env.local.ts` exists
- Check file format matches example
- Verify no syntax errors in the file

## Documentation

### Additional Documentation
- `.agents/specs/` - Detailed project specifications
- `.agents/rules/` - Development rules and guidelines
- `docs/` - Additional project documentation

### Key Specification Files
- `PRD.md` - Product Requirements Document
- `Architecture.md` - System architecture
- `Database-Schema.md` - Detailed database schema
- `theme.md` - Design system and brand guidelines
- `features-spec.md` - Feature specifications

## Support and Contributing

### Getting Help
1. Check this AGENTS.md file first
2. Review relevant specification files
3. Check error logs and console output
4. Refer to official documentation for libraries

### Contributing Guidelines
1. Follow the code style standards
2. Write meaningful commit messages
3. Update documentation as needed
4. Test changes thoroughly
5. Ensure all checks pass before committing

## Phase Status

**Current Phase:** Phase 1 - Foundation & Infrastructure Setup ✅

**Completed:**
- ✅ Project structure created
- ✅ Next.js initialized with TypeScript
- ✅ Environment variables configured
- ✅ Tailwind CSS with design system
- ✅ Prisma with MongoDB connected
- ✅ Redis integration set up
- ✅ Shared packages created
- ✅ ESLint and Prettier configured

**Next Steps:**
- Phase 2: Database & Core Models Implementation
- Phase 3: Authentication & Authorization
- Phase 4: Design System & UI Components
- Phase 5: Storefront Development

---

*This project is being developed following the phase-wise implementation plan. Refer to the project documentation for detailed specifications and guidelines.*