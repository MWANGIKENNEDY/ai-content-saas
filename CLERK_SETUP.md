# Clerk Authentication Setup Guide

This guide will help you set up Clerk authentication and webhooks for automatic user synchronization.

## 1. Create Clerk Account

1. Go to [clerk.com](https://clerk.com) and create an account
2. Create a new application
3. Choose your preferred sign-in methods (Email, Google, GitHub, etc.)

## 2. Get API Keys

From your Clerk Dashboard:

1. Go to **API Keys** section
2. Copy the **Publishable Key** and **Secret Key**
3. Add them to your `.env` file:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

## 3. Set Up Webhooks (Important!)

Webhooks automatically sync user data to your database when users sign up.

### Step 1: Create Webhook Endpoint

1. In Clerk Dashboard, go to **Webhooks**
2. Click **Add Endpoint**
3. Set the endpoint URL to: `https://yourdomain.com/api/webhooks/clerk`
   - For local development: `https://your-ngrok-url.ngrok.io/api/webhooks/clerk`
4. Select these events:
   - `user.created`
   - `user.updated` 
   - `user.deleted`

### Step 2: Get Webhook Secret

1. After creating the webhook, copy the **Signing Secret**
2. Add it to your `.env` file:

```env
CLERK_WEBHOOK_SECRET=whsec_...
```

## 4. Local Development with ngrok

For local testing of webhooks:

1. Install ngrok: `npm install -g ngrok`
2. Start your Next.js app: `npm run dev`
3. In another terminal: `ngrok http 3000`
4. Use the ngrok HTTPS URL for your webhook endpoint

## 5. Environment Variables

Your complete `.env` file should include:

```env
# OpenAI
OPENAI_API_KEY=your_openai_key

# Database
DATABASE_URL="postgresql://..."

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...
```

## 6. Test the Setup

1. Start your application
2. Sign up with a new user
3. Check your database - the user should be automatically created
4. Check the Clerk webhook logs to ensure events are being received

## Fallback Mechanism

Even if webhooks fail, the app has a fallback mechanism that creates users when they first use the dashboard. However, webhooks are the preferred method for real-time user sync.

## Production Deployment

When deploying to production:

1. Update webhook endpoint URL to your production domain
2. Ensure all environment variables are set in your hosting platform
3. Test webhook delivery in production environment

## Troubleshooting

- **Webhook not working**: Check the signing secret and endpoint URL
- **User not created**: Check webhook logs in Clerk dashboard
- **Local testing issues**: Ensure ngrok is running and URL is correct
- **Database errors**: Verify DATABASE_URL and run `npx prisma db push`