# GamzKit — Full-Stack E-Commerce Platform

<p align="center">
  A modern, full-stack e-commerce platform built with Next.js, PostgreSQL, Prisma, and Stripe.
</p>

<p align="center">
  <a href="https://gamzkit.com">Live Website</a>
</p>

---

## Overview

**GamzKit** is a modern full-stack e-commerce platform designed to provide a smooth online shopping experience with secure payments, product management, and an administrative dashboard.

The platform combines a responsive storefront with backend functionality to manage products, categories, orders, customers, and other essential e-commerce operations.

## Features

### Customer Features
- Modern and responsive storefront
- Product browsing and product details
- Product categories and navigation
- Shopping cart management
- Secure checkout experience
- Stripe payment integration
- Order tracking
- User authentication

### Admin Features
- Admin dashboard
- Product management
- Category management
- Order management
- Customer management
- Store settings
- Banner management
- Inventory and stock management

### Technical Features
- PostgreSQL database
- Prisma ORM
- Secure authentication
- Server-side validation
- API rate limiting
- Cloudinary media management
- Responsive UI
- State management with Zustand

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| PostgreSQL | Database |
| Prisma ORM | Database management |
| Better Auth | Authentication |
| Stripe | Payment processing |
| Zustand | State management |
| Cloudinary | Image and media storage |
| Upstash Redis | Rate limiting |
| Zod | Schema validation |

## Project Structure

```text
MyShop/
├── prisma/              # Database schema and migrations
├── public/              # Static assets
├── src/
│   ├── app/             # Application routes
│   ├── components/      # Reusable UI components
│   ├── lib/             # Utilities and configurations
│   ├── hooks/           # Custom React hooks
│   └── ...
├── .env.example         # Environment variable template
├── package.json
└── README.md
```

*The exact directory structure may vary depending on the current implementation.*

## Getting Started

Follow these instructions to run GamzKit locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Git

You may also need accounts or API credentials for Stripe, Cloudinary, and Upstash depending on the features you want to use.

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your own database URL, authentication secrets, and third-party service credentials.

Typical configuration includes:

```env
DATABASE_URL="your_postgresql_database_url"

BETTER_AUTH_SECRET="your_auth_secret"
BETTER_AUTH_URL="http://localhost:3000"

STRIPE_SECRET_KEY="your_stripe_secret_key"
STRIPE_WEBHOOK_SECRET="your_stripe_webhook_secret"

CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"

UPSTASH_REDIS_REST_URL="your_upstash_redis_url"
UPSTASH_REDIS_REST_TOKEN="your_upstash_redis_token"
```

**Important:** These are example variable names. Check `.env.example` in the repository for the exact variables required by the current implementation. Never commit real secrets or API keys.

### 3. Set Up the Database

Make sure PostgreSQL is running and your `DATABASE_URL` is configured.

Run:

```bash
npx prisma generate
npx prisma db push
```

If the project uses Prisma migrations, use the migration workflow configured in the repository instead.

### 4. Start the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

## Application Routes

| Route | Description |
|---|---|
| `/` | Homepage |
| `/products` | Product listing |
| `/track-order` | Order tracking |
| `/admin` | Admin dashboard |
| `/admin/settings` | Store settings |

*Some routes may require authentication or administrator permissions.*

## Payment Integration

GamzKit uses **Stripe** for payment processing.

To enable payment functionality:

1. Create a Stripe account.
2. Obtain your API keys from the Stripe Dashboard.
3. Configure the required environment variables.
4. Configure the webhook endpoint according to the application's Stripe integration.
5. Test payments using Stripe test mode before accepting real payments.

## Deployment

GamzKit can be deployed using platforms that support Next.js.

The production website is:

**https://gamzkit.com**

Before deployment, make sure to:

- Configure production environment variables.
- Set up a production PostgreSQL database.
- Configure Stripe production keys and webhooks.
- Configure Cloudinary and Upstash credentials.
- Add the production domain to authentication settings.
- Verify domain DNS and HTTPS configuration.

## Security

- Keep all API keys and secrets private.
- Use environment variables for sensitive configuration.
- Never expose secret keys in client-side code.
- Restrict admin functionality to authorized users.
- Validate user input on the server.
- Use Stripe webhooks to verify payment events.

## Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request.
