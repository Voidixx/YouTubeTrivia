# YouTube Trivia Game

## Overview

This is a real-time multiplayer trivia game application that mimics a YouTube-style interactive experience. The application allows users to participate in live trivia sessions where they vote on categories, select difficulty levels, answer questions, and see results in real-time. The game features AI-powered question generation and supports multiple concurrent players through WebSocket connections.

The application consists of a React frontend with a modern UI using shadcn/ui components, an Express.js backend with WebSocket support, and uses Drizzle ORM for database operations. The game flow includes category voting, difficulty selection, question answering, and results display phases.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built using Vite
- **UI Framework**: shadcn/ui components with Radix UI primitives and Tailwind CSS
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Communication**: WebSocket connection for live game updates
- **Build System**: Vite with custom configuration for development and production builds

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Real-time Communication**: WebSocket Server (ws) for live game interactions
- **Database Layer**: Drizzle ORM with PostgreSQL dialect
- **Storage**: Abstracted storage interface with in-memory implementation for development
- **Session Management**: Express session handling with PostgreSQL store (connect-pg-simple)
- **Development**: Hot reload with Vite middleware integration

### Data Storage
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Structured tables for trivia categories, questions, game rounds, votes, and game state
- **Migrations**: Drizzle Kit for database schema migrations and management
- **Game State**: In-memory storage with database persistence for game rounds and voting data

### Game Flow Management
- **Phase System**: Multi-phase game flow (category voting → difficulty selection → questions → results)
- **Timer System**: Server-side countdown timers with real-time client updates
- **Voting System**: Real-time vote aggregation with duplicate vote prevention
- **Question Management**: Dynamic question selection based on category and difficulty
- **Results Processing**: Automatic answer validation with explanation display

### WebSocket Communication
- **Connection Management**: Automatic reconnection with exponential backoff
- **Message Types**: Structured message system for game states, votes, and updates
- **Client Management**: Unique client identification and connection tracking
- **Broadcasting**: Real-time updates to all connected clients during game phases

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **PostgreSQL**: Primary database engine with UUID generation and JSONB support

### UI Component Libraries
- **Radix UI**: Accessible component primitives for complex UI interactions
- **Lucide React**: Icon system for consistent visual elements
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **class-variance-authority**: Type-safe component variant management

### Development Tools
- **Vite**: Fast build tool with HMR and optimized production builds
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for server-side code
- **Replit Integration**: Development environment optimization and error handling

### Real-time Communication
- **WebSocket (ws)**: Native WebSocket implementation for real-time features
- **TanStack Query**: Server state synchronization and caching
- **Custom WebSocket Hook**: Abstracted WebSocket connection management

### Form and Validation
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema generation
- **Drizzle Zod**: Database schema to Zod schema conversion

The application is designed for deployment on Replit with optimized build processes for both development and production environments. The architecture supports horizontal scaling through WebSocket connection management and database connection pooling.