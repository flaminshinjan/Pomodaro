# Installation Guide

## Step 1: Install Dependencies

From the root directory, run:

```bash
npm install
```

This will install all dependencies for the monorepo, including:
- Turbo for monorepo management
- Next.js and React dependencies
- Zustand for state management
- Recharts for graphs
- Unsplash SDK
- And all other required packages

## Step 2: Create Environment File

Create a `.env.local` file in the `apps/web` directory:

```bash
cd apps/web
cat > .env.local << EOF
NEXT_PUBLIC_UNSPLASH_ACCESS_KEY=Q5nyAg3j-L7CBhlCr-vJjYj3SUDYiCyBb9rJM0q7JwY
UNSPLASH_SECRET_KEY=0paarSSkZKi6HCcecxQZhWMd-iEV-5UW5CGU8HJJ3dc
UNSPLASH_APP_ID=832245
UNSPLASH_REDIRECT_URI=urn:ietf:wg:oauth:2.0:oob
EOF
```

Or manually create the file with the above content.

## Step 3: Run Development Server

From the root directory:

```bash
npm run dev
```

Or directly from the web app:

```bash
cd apps/web
npm run dev
```

The app will be available at http://localhost:3000

## Troubleshooting

If you get "turbo: command not found", make sure you've run `npm install` from the root directory first.

If you get module resolution errors, try:
```bash
npm install
cd apps/web
npm install
cd ../../packages/store
npm install
```

