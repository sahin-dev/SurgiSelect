# SurgiSelect API

NestJS backend API for SurgiSelect. The project uses Prisma with MongoDB and serves uploaded files from the local `uploads/` directory.

## Requirements

- Node.js 22 or newer
- pnpm
- MongoDB database, either local MongoDB or MongoDB Atlas

## 1. Install dependencies

```bash
pnpm install
```

## 2. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
BASE_PATH=http://localhost:3000

DATABASE_URL="mongodb://localhost:27017/surgiselect"

JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"

MAILER_HOST="smtp.example.com"
MAILER_PORT="587"
MAILER_MAIL="your-email@example.com"
MAILER_PASSWORD="your-email-password"
MAILER_SERVICE="gmail"

EMAIL_TEMP_IMAGE="http://localhost:3000/uploads/email-template.png"

# Optional, only needed for features that use these integrations
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
S3_BUCKET_NAME=""
AWS_REGION=""
STRIPE_KEY=""
STRIPE_WEBHOOK=""
FIREBASE_SERVICE_ACCOUNT_PATH=""
FIREBASE_SERVICE_ACCOUNT_JSON=""
FIREBASE_PROJECT_ID=""
FIREBASE_SECRETS=""
```

For MongoDB Atlas, replace `DATABASE_URL` with your Atlas connection string.

## 3. Generate the Prisma client

The Prisma client is generated into `generated/prisma`, which is ignored by Git. Generate it before running the app:

```bash
pnpm prisma generate
```

## 4. Sync the database schema

This project uses MongoDB, so use Prisma db push instead of SQL migrations:

```bash
pnpm prisma db push
```

## 5. Run the app

For local development with watch mode:

```bash
pnpm run start:dev
```

For a normal start:

```bash
pnpm run start
```

The API will run on:

```text
http://localhost:3000
```

Most routes are prefixed with:

```text
http://localhost:3000/api/v1
```

Uploaded files are served from:

```text
http://localhost:3000/uploads
```

## Production build

Build the project:

```bash
pnpm run build
```

Run the compiled app:

```bash
pnpm run start:prod
```

Before production start, make sure `.env` is configured and the Prisma client has been generated.

## Tests and checks

Run unit tests:

```bash
pnpm run test
```

Run end-to-end tests:

```bash
pnpm run test:e2e
```

Run tests with coverage:

```bash
pnpm run test:cov
```

Run linting:

```bash
pnpm run lint
```

Format source and test files:

```bash
pnpm run format
```

## Troubleshooting

If TypeScript cannot find `generated/prisma/client`, run:

```bash
pnpm prisma generate
```

If the app starts but cannot connect to the database, verify `DATABASE_URL` and confirm MongoDB is running or reachable.

If authentication fails unexpectedly, confirm `JWT_SECRET` and `JWT_EXPIRES_IN` are set.

If email verification or password reset email fails, confirm the `MAILER_*` variables are valid for your SMTP provider.
