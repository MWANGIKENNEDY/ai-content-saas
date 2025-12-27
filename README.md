# AI Content Repurposing Platform

Transform your content into multiple formats for different platforms using AI. Turn 1 piece of content into 10+ variations optimized for Twitter, LinkedIn, Instagram, blogs, and email newsletters.

## Features

- **User Authentication**: Secure sign-up/sign-in with Clerk
- **Multi-format Content Generation**: Convert text, video transcripts, or audio transcripts into platform-specific content
- **AI-Powered Repurposing**: Uses OpenAI GPT to maintain your brand voice while optimizing for each platform
- **Platform Optimization**: Each output is tailored for specific platform requirements and best practices
- **Project History**: Save and view all your repurposed content projects
- **Real-time Processing**: Fast content generation with immediate results
- **Clean UI**: Simple, intuitive interface for content creators

## Supported Platforms

- **Twitter**: Engaging thread format with proper character limits
- **LinkedIn**: Professional posts with industry insights
- **Instagram**: Visual-friendly captions with emojis and hashtags
- **Blog**: Compelling summaries and excerpts
- **Email**: Newsletter-ready content with subject lines

## Quick Start

1. **Clone and Install**
   ```bash
   git clone <your-repo>
   cd ai-content-repurposer
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Add your API keys:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   DATABASE_URL="postgresql://username:password@localhost:5432/content_repurposer"
   
   # Clerk Authentication (see CLERK_SETUP.md for detailed instructions)
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key
   CLERK_WEBHOOK_SECRET=your_clerk_webhook_secret
   ```

3. **Database Setup**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Open** http://localhost:3000

## Usage

1. **Sign Up**: Create an account using Clerk authentication
2. **Upload Content**: Paste your text content or upload video/audio files
3. **Select Type**: Choose between text, video, or audio content
4. **Generate**: Click "Repurpose Content" to generate platform-specific versions
5. **View History**: Check your projects page to see all previous work
6. **Download**: Copy or download the generated content for each platform

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Authentication**: Clerk
- **AI**: OpenAI GPT-3.5-turbo
- **Database**: PostgreSQL with Prisma ORM
- **Payments**: Stripe (ready for integration)
- **Deployment**: Vercel-ready

## Project Structure

```
├── app/                    # Next.js 13+ app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Main dashboard page
│   └── globals.css        # Global styles
├── components/            # Reusable components
├── lib/                   # Utility functions
├── prisma/               # Database schema
└── public/               # Static assets
```

## Roadmap

### Phase 1 (Current)
- ✅ Core content repurposing
- ✅ 5 platform formats
- ✅ User authentication with Clerk
- ✅ Project history and management
- ✅ Basic UI/UX

### Phase 2 (Next)
- [ ] Custom templates
- [ ] Brand voice training
- [ ] Stripe integration
- [ ] Usage analytics
- [ ] Team collaboration features

### Phase 3 (Future)
- [ ] Team collaboration
- [ ] Analytics dashboard
- [ ] API integrations
- [ ] White-label options

## Clerk Webhook Setup

### For Local Development

**Important**: Webhooks don't work with `localhost` directly because Clerk's servers can't reach your local machine.

#### Option 1: Use ngrok (For webhook testing)

1. **Install ngrok**:
   ```bash
   npm install -g ngrok
   ```

2. **Start your Next.js app**:
   ```bash
   npm run dev
   ```

3. **In another terminal, start ngrok**:
   ```bash
   ngrok http 3000
   ```

4. **Copy the HTTPS URL** (e.g., `https://abc123.ngrok.io`)

5. **Use this endpoint in Clerk webhook setup**:
   ```
   https://abc123.ngrok.io/api/webhooks/clerk
   ```

#### Option 2: Skip webhooks for local development (Recommended)

Since webhooks are mainly for production, you can skip them locally:

1. Sign in to your app at http://localhost:3000
2. Visit the dashboard - it automatically syncs your user to the database
3. Check your database - user should appear

### For Production

1. **Deploy your app** to Vercel/Netlify
2. **In Clerk Dashboard**, go to Webhooks → Add Endpoint
3. **Set endpoint URL**: `https://yourdomain.com/api/webhooks/clerk`
4. **Subscribe to events**:
   - `user.created`
   - `user.updated` 
   - `user.deleted`
5. **Copy the webhook secret** and add to your environment variables:
   ```env
   CLERK_WEBHOOK_SECRET=whsec_...
   ```

### Webhook Endpoints Summary

- ❌ **Localhost**: `http://localhost:3000/api/webhooks/clerk` (won't work)
- ✅ **With ngrok**: `https://your-ngrok-url.ngrok.io/api/webhooks/clerk` 
- ✅ **Production**: `https://yourdomain.com/api/webhooks/clerk`

### Troubleshooting User Sync

If users aren't appearing in your database:

1. **Check authentication**: Visit http://localhost:3000/test to debug
2. **Manual sync**: Go to dashboard while signed in
3. **API sync**: Call `/api/user/sync` endpoint
4. **Bulk sync**: Use `/api/admin/sync-users` for multiple users

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support, email support@contentai.com or create an issue in this repository.