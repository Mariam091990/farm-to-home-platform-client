# 🌾 KrishiHaat – Farm-to-Home Harvest Pre-Order Platform

KrishiHaat is a full-stack, role-based farm-to-home marketplace that connects farmers and agricultural operators directly with buyers. It allows operators to publish upcoming harvest batches and buyers to pre-order fresh agricultural products before harvest.

The platform helps reduce middlemen, improve farmers' earnings, and provide buyers with fresh, traceable produce at fair prices.

## 🌐 Live Website

**Live URL:** https://farm-to-home-platform-client.vercel.app

**Client Repository:** [https://github.com/Mariam091990/farm-to-home-platform-client.git]

**Server Repository:** [https://github.com/Mariam091990/farm-to-home-platform-sever.git]

## 🎯 Project Purpose

KrishiHaat aims to create a direct connection between agricultural producers and consumers through a harvest pre-order system.

Operators can publish harvest information, including crop details, location, expected harvest date, available quantity, and price per kilogram. Buyers can browse available batches, place pre-orders, and complete payments online.

## 👥 User Roles

### 1. Buyer (User)
- Browse available harvest batches.
- View detailed crop and harvest information.
- Place pre-orders.
- Pay securely through Stripe Checkout.
- Track orders and payment history.
- Manage personal profile.

### 2. Operator
- Manage operator profile and farm information.
- Create harvest batches.
- View and manage personal batches.
- View buyer and order information for each batch.
- Update batch delivery status.
- Monitor sold quantity, remaining quantity, and revenue.

### 3. Admin
- Access the admin dashboard.
- Manage crop information.
- Manage users and operator verification.
- Monitor all harvest batches.
- View all payment transactions.
- Monitor platform activities.

## ✨ Key Features

- Role-based authentication and protected dashboards.
- Harvest batch creation and management.
- Crop categorization and detailed batch information.
- Buyer pre-order functionality.
- Stripe Checkout payment integration.
- Stripe webhook-based payment verification.
- Automatic batch quantity updates after successful payment.
- Order tracking and payment history.
- Operator batch management and buyer information.
- Admin batch monitoring and transaction management.
- Responsive user interface.
- Secure server-side API communication.

## 🛠️ Technology Stack

### Frontend
- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Better Auth
- React Hot Toast

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- Better Auth integration
- Stripe

### Development and Deployment
- pnpm
- Git and GitHub
- Vercel
- MongoDB Atlas
- Stripe CLI

## 💳 Payment Integration

KrishiHaat uses Stripe Checkout for online payments.

Payment workflow:

1. Buyer submits a pre-order.
2. Backend validates the order and calculates the total amount.
3. A Stripe Checkout session is created.
4. Buyer completes payment through Stripe.
5. Stripe sends a webhook event to the backend.
6. Backend verifies the event and updates payment and order status.
7. Batch available quantity is automatically reduced after successful payment.

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- pnpm
- MongoDB Atlas account
- Stripe account

### 1. Clone the repositories

bash
git clone <https://github.com/Mariam091990/farm-to-home-platform-sever.git>
git clone <https://github.com/Mariam091990/farm-to-home-platform-client.git>


### 2. Backend Setup

bash
cd farm-to-home-platform-server
pnpm install
pnpm dev


Create a `.env` file in the backend root and configure:

env
PORT=8080
DATABASE_URL=your_mongodb_connection_string
CLIENT_URL=http://localhost:3000
INTERNAL_API_SECRET=your_internal_api_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
BETTER_AUTH_SECRET=your_better_auth_secret


Use the actual variable names required by your backend environment configuration.

### 3. Frontend Setup

bash
cd farm-to-home-platform-client/my-app
pnpm install
pnpm dev


Create a `.env.local` file:

env
NEXT_PUBLIC_API_URL=http://localhost:8080
INTERNAL_API_SECRET=your_internal_api_secret
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000


Use matching internal secrets in the frontend and backend environments.

### 4. Stripe Webhook Setup

For local webhook testing:

bash
stripe listen --events checkout.session.completed,checkout.session.expired,payment_intent.payment_failed --forward-to localhost:8080/api/v1/payments/webhook


Copy the generated webhook signing secret into the backend `.env` file.

**Important:** Never commit `.env` or `.env.local` files to GitHub. Keep all secret keys private.

## 📦 Important Packages

| Package | Purpose |
|---|---|
| next | Frontend framework |
| react | UI development |
| typescript | Type safety |
| tailwindcss | Styling |
| mongoose | MongoDB object modeling |
| express | Backend API |
| better-auth | Authentication |
| stripe | Payment processing |
| react-hot-toast | Notifications |
| cors | Cross-origin resource sharing |
| dotenv | Environment configuration |
| tsx | TypeScript development runtime |
| nodemon | Automatic backend restart |

## 🚀 Deployment

- Frontend: Vercel
- Backend: [Add deployed backend URL]
- Database: MongoDB Atlas
- Payment gateway: Stripe

## 🔐 Admin Access

**Admin Email:** [lavender@gmail.com]

**Admin Password:** [Lavender123]

*Use the actual project admin credentials when submitting. Do not publish real credentials in a public repository.*

## 👩‍💻 Developer

Developed as a full-stack web development project using Next.js, TypeScript, Express.js, MongoDB, and Stripe.