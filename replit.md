# Discord Bot Vagos - Project Documentation

## Overview

This is a Discord bot application designed to automate the onboarding process for members joining the "Vagos💛" role in a Discord server. The bot monitors a specific channel (`#modulo-vagos💛`), automatically adds reaction confirmations to form submissions, and assigns roles when users confirm their applications.

**Primary functionality:**
1. Monitors messages in the designated channel
2. Automatically adds a ✅ reaction to every message
3. Detects when users click the reaction
4. Assigns the "vagos💛" role to confirmed users
5. Sends public confirmation messages

The application includes a full-stack web framework (Express + React/Vite) but the core functionality is the Discord bot component that operates independently of any web interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Architecture

**Discord Bot (Primary Component)**
- Built with Discord.js v14
- Event-driven architecture using Discord Gateway API
- Key events handled:
  - `ClientReady`: Confirms bot connection
  - `MessageCreate`: Detects new messages in target channel
  - `MessageReactionAdd`: Handles user reaction confirmations
- Bot runs as a persistent service, monitoring 24/7
- Implements partial message/reaction handling for events on cached messages

**Express Server**
- Node.js/Express backend with TypeScript
- Minimal API surface (routes.ts is a placeholder)
- Vite integration for development with HMR
- Production build uses esbuild for server bundling
- Session management via connect-pg-simple (PostgreSQL session store)

**Technology Stack:**
- Runtime: Node.js (ES Modules)
- Language: TypeScript
- Framework: Express.js
- Build Tool: Vite (frontend), esbuild (backend)

### Frontend Architecture

**React/Vite SPA**
- React 18 with TypeScript
- Wouter for client-side routing
- TanStack Query for server state management
- Shadcn UI component library (Radix UI primitives)
- Tailwind CSS for styling with custom design tokens

**Design System:**
- Custom theme variables for light/dark modes
- Radix UI primitives for accessibility
- Consistent component patterns (buttons, cards, dialogs, etc.)
- No visual interface required for core bot functionality (per design_guidelines.md)

**Note:** The frontend appears to be scaffolding for potential future features. The bot itself operates entirely through Discord's native interface.

### Data Storage

**Database Solution:**
- PostgreSQL database (Neon serverless)
- Drizzle ORM for type-safe database operations
- Schema defined in `shared/schema.ts`
- Currently includes basic user table (username/password)
- MemStorage fallback for in-memory operations during development

**Migration Strategy:**
- Drizzle Kit for schema migrations
- Migrations output to `./migrations` directory
- Push-based workflow (`npm run db:push`)

**Current Schema:**
- Users table with UUID primary key
- Username/password authentication fields
- Schema validation using Drizzle-Zod integration

### External Dependencies

**Discord Integration:**
- Discord.js library (v14.24.2)
- Requires `DISCORD_BOT_TOKEN` environment variable
- Bot permissions required:
  - Manage Roles
  - Add Reactions
  - Send Messages
  - Read Messages/View Channels
  - Read Message History
- Gateway Intents:
  - Guilds
  - GuildMessages
  - GuildMessageReactions
  - MessageContent
  - GuildMembers

**Database Service:**
- Neon Serverless PostgreSQL
- Requires `DATABASE_URL` environment variable
- Connection pooling via @neondatabase/serverless

**Third-Party UI Libraries:**
- Radix UI: Accessible component primitives
- Tailwind CSS: Utility-first styling
- Lucide React: Icon library
- TanStack Query: Async state management
- React Hook Form: Form validation (@hookform/resolvers)

**Development Tools:**
- Replit-specific plugins for development environment
- Vite plugins for runtime error overlay and dev experience
- TypeScript for type safety across the stack

**Build Dependencies:**
- esbuild: Production bundling
- tsx: TypeScript execution in development
- Vite: Frontend build tool and dev server
- PostCSS/Autoprefixer: CSS processing