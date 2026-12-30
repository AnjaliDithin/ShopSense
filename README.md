# ShopSense AI

An AI-powered e-commerce storefront built with Next.js 16 (App Router, Turbopack) and React 19.

**Live demo:** https://zesty-lokum-5dd21c.netlify.app/

## Features

- Product catalog, product pages and shop listing
- Cart, wishlist and checkout with Razorpay
- AI shopping assistant
- Order tracking and confirmation
- Admin area with passcode login and inline content editing
- Design system page

## Tech stack

- Next.js 16 / React 19 / TypeScript
- Tailwind CSS
- Razorpay payments
- Deployed on Netlify

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Environment variables

Create `.env.local` in the project root:

```
ADMIN_PASSCODE=your-passcode
ADMIN_SESSION_SECRET=a-long-random-string
```

Never commit `.env.local`. On Netlify, add the same variables under
**Site configuration → Environment variables**.

## Production build

```bash
npm run build
npm run start
```

Needs a Node.js runtime (Netlify or Vercel). Plain static hosting is not supported because the pages and API routes are server-rendered.
