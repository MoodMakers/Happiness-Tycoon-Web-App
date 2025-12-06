# Pulse Mood Web Application

A Next.js 14 web application for the Pulse Mood system, allowing users to submit mood entries and view analytics. This application integrates with Supabase for authentication and data storage.

## Project Description

The Pulse Mood web application provides a user-friendly interface for:
- User authentication (Google OAuth)
- Mood submission (1-5 scale)
- Personal mood analytics and charts
- Admin dashboard for viewing aggregated mood data

Built with Next.js 14 App Router, TypeScript, Tailwind CSS, and HeroUI components.

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Supabase project with database schema and Edge Functions deployed
- Environment variables configured

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

2. **Configure environment variables:**
   
   Create a `.env.local` file in the `web-app` directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. **Open your browser:**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Configuration Steps

### Environment Variables

Required environment variables:

- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous key

### Supabase Setup

Ensure the following are set up in your Supabase project:

1. **Database Schema:**
   - `profiles` table
   - `mood_entries` table
   - RLS policies configured

2. **Edge Functions:**
   - `registerRobloxUser` (optional, for Roblox integration)
   - `submitMood`
   - `getAnalytics`

3. **Authentication:**
   - Google OAuth provider enabled
   - Redirect URLs configured

## Usage Examples

### Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

### Authentication Flow

1. Navigate to `/login`
2. Sign in with Google
3. Redirected to `/moods` after authentication

### Submitting a Mood

1. Navigate to `/moods`
2. Select a mood value (1-5)
3. Optionally add context
4. Submit the mood entry

### Viewing Analytics

- **Personal Analytics:** Navigate to `/moods` to see your mood history
- **Admin Dashboard:** Navigate to `/dashboard` (admin role required)

## File Structure Overview

```
web-app/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Auth route group
│   │   └── login/         # Login page
│   ├── auth/              # Auth callbacks
│   │   └── callback/      # OAuth callback handler
│   ├── dashboard/         # Admin dashboard
│   ├── moods/             # Mood submission page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── providers.tsx      # React context providers
├── components/            # React components
│   ├── AnalyticsChart.tsx # Mood analytics chart
│   └── MoodPicker.tsx     # Mood selection component
├── hooks/                 # Custom React hooks
├── lib/                   # Utility libraries
│   └── supabase/          # Supabase client setup
│       ├── client.ts      # Browser client
│       └── server.ts      # Server client
├── types/                 # TypeScript type definitions
│   ├── database.ts        # Database types
│   └── index.ts           # Shared types
├── middleware.ts          # Next.js middleware (auth)
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
├── tailwind.config.js     # Tailwind CSS config
├── next.config.js         # Next.js config
└── postcss.config.js      # PostCSS config
```

## Troubleshooting

### Common Issues

**1. Environment variables not loading:**
- Ensure `.env.local` is in the `web-app` directory
- Restart the development server after adding variables
- Check that variable names start with `NEXT_PUBLIC_` for client-side access

**2. Authentication not working:**
- Verify Supabase URL and anon key are correct
- Check that Google OAuth is enabled in Supabase dashboard
- Ensure redirect URLs are configured in Supabase

**3. Build errors:**
- Run `npm install` to ensure all dependencies are installed
- Check TypeScript errors with `npm run lint`
- Verify all environment variables are set

**4. API errors:**
- Ensure Supabase Edge Functions are deployed
- Check network tab in browser DevTools for error details
- Verify RLS policies allow the required operations

**5. Styling issues:**
- Ensure Tailwind CSS is properly configured
- Check that `globals.css` includes Tailwind directives
- Verify HeroUI theme is configured in `tailwind.config.js`

### Getting Help

- Check the [Next.js documentation](https://nextjs.org/docs)
- Review [Supabase documentation](https://supabase.com/docs)
- Check browser console for detailed error messages
- Review server logs for backend errors

## Technologies Used

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS framework
- **HeroUI** - React component library
- **Supabase** - Backend as a service (auth, database, Edge Functions)
- **Recharts** - Chart library for analytics
- **Zod** - Schema validation
- **Framer Motion** - Animation library

## Development Notes

- Uses Next.js 14 App Router (not Pages Router)
- Server and client components are separated appropriately
- Authentication handled via Supabase SSR package
- Middleware protects routes based on authentication and roles
- Type-safe database queries using generated types

