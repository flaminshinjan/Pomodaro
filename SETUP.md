# Setup Instructions

## Environment Variables

Create a `.env.local` file in the `apps/web` directory with the following content:

```
NEXT_PUBLIC_UNSPLASH_ACCESS_KEY=Q5nyAg3j-L7CBhlCr-vJjYj3SUDYiCyBb9rJM0q7JwY
UNSPLASH_SECRET_KEY=0paarSSkZKi6HCcecxQZhWMd-iEV-5UW5CGU8HJJ3dc
UNSPLASH_APP_ID=832245
UNSPLASH_REDIRECT_URI=urn:ietf:wg:oauth:2.0:oob
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- ✅ Pomodoro timer with Focus, Short Break, and Long Break modes
- ✅ Beautiful UI with Unsplash background images
- ✅ Search and select background images from Unsplash
- ✅ Session tracking and statistics
- ✅ Streak tracking
- ✅ Beautiful charts and graphs
- ✅ Persistent storage using Zustand
- ✅ Browser notifications when timer completes

