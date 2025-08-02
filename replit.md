# Habit Buddy - Family Habit Tracking Application

## Overview

Habit Buddy is a family-oriented habit tracking application designed to help children build positive habits while keeping parents involved in the process. The app features a gamified approach with points, achievements, and rewards to motivate consistent habit completion. Built as a mobile-first progressive web application, it provides an engaging and child-friendly interface with colorful themes and intuitive navigation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom CSS variables for theming support
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Framework**: Express.js server with TypeScript
- **API Design**: RESTful API endpoints with consistent error handling
- **Development Mode**: Vite middleware integration for hot reloading in development
- **Session Management**: Express sessions with PostgreSQL storage via connect-pg-simple

### Authentication System
- **Provider**: Replit Auth using OpenID Connect (OIDC)
- **Strategy**: Passport.js with openid-client strategy
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **User Management**: Automatic user creation/update on authentication

### Data Storage
- **Database**: PostgreSQL with Neon serverless driver (@neondatabase/serverless)
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection**: WebSocket-enabled connection pool for Neon serverless

### Database Schema Design
- **Users**: Core user table with role-based access (parent/child), preferences (language, theme), and point tracking
- **Tasks**: User-specific tasks with categories, points, and completion tracking
- **Task Completions**: Daily completion records with point awards
- **Achievements**: Gamification system with unlockable badges
- **Rewards**: Parent-defined rewards that children can redeem with points
- **Family Invitations**: Email-based invitation system for adding children to families
- **Sessions**: Secure session storage for authentication state

### Mobile-First Design
- **Navigation**: Bottom navigation bar optimized for mobile interaction
- **Responsive**: Mobile-first responsive design with touch-friendly controls
- **Progressive Web App**: Configured for PWA installation and offline capabilities

### Internationalization
- **Languages**: English and German language support
- **Implementation**: Context-based translation system with persistent user preferences
- **Fallback**: Graceful fallback to English for missing translations

### Theming System
- **Themes**: Multiple color schemes (default, ocean, sunset) for personalization
- **Implementation**: CSS custom properties with dynamic theme switching
- **Persistence**: User theme preferences saved to database

### Gamification Features
- **Points System**: Tasks award points that accumulate over time
- **Achievements**: Automatic badge system based on completion milestones
- **Streaks**: Daily completion streak tracking for motivation
- **Rewards**: Point-based reward redemption system with parent approval

### Family Management System
- **Email Invitations**: Parents can send email invitations to children to join their family
- **Profile Management**: Users can upload custom profile pictures and manage personal information
- **Task Assignment**: Parents can assign tasks to specific children within their family
- **Family Overview**: View all family members and their progress in one place

### Error Handling
- **Client**: Comprehensive error boundaries with user-friendly messages
- **Server**: Centralized error handling middleware with proper HTTP status codes
- **Authentication**: Automatic re-authentication on session expiry

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Connection Pool**: @neondatabase/serverless for optimized database connections

### Authentication
- **Replit Auth**: OpenID Connect authentication provider
- **Passport.js**: Authentication middleware for Express.js
- **OpenID Client**: OIDC client implementation for secure authentication flows

### UI Framework
- **Radix UI**: Accessible component primitives for complex UI elements
- **Shadcn/ui**: Pre-built component library with consistent design patterns
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Build tool with hot reloading and optimized bundling
- **TypeScript**: Type safety across the entire application stack
- **Tailwind CSS**: Utility-first CSS framework for rapid styling

### State Management
- **TanStack React Query**: Server state management with caching and synchronization
- **React Context**: Client-side state for themes, language, and user preferences

### Development Environment
- **Replit Integration**: Special handling for Replit development environment
- **Runtime Error Modal**: Development-time error reporting for better debugging
- **Cartographer**: Replit-specific development tooling integration