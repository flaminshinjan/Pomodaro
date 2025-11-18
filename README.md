# Pomodaro - Beautiful Pomodoro Timer

A modern, beautiful Pomodoro timer application built with Next.js, featuring Unsplash background integration, session tracking, statistics, and streak tracking.

## Features

- 🍅 **Pomodoro Timer**: Focus, Short Break, and Long Break modes
- 🖼️ **Unsplash Backgrounds**: Search and select beautiful background images
- 📊 **Statistics**: Track sessions, focus time, and view detailed graphs
- 🔥 **Streak Tracking**: Monitor your daily focus streaks
- 💾 **Persistent Storage**: All data is saved locally using Zustand
- 🎨 **Beautiful UI**: Modern, clean interface with smooth animations

## Project Structure

```
Pomodaro/
├── apps/
│   └── web/              # Next.js application
│       ├── app/          # Next.js app directory
│       ├── components/   # React components
│       └── lib/          # Utilities and API clients
├── packages/
│   └── store/            # Zustand store for state management
└── package.json          # Root package.json with workspaces
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn or pnpm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
The `.env.local` file is already configured with your Unsplash API credentials.

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Start a Session**: Click the "Start" button to begin a Pomodoro session
2. **Change Mode**: Select between Focus, Short Break, or Long Break
3. **Set Task Name**: Enter a task name to track what you're working on
4. **Change Background**: Click the settings icon to search and select Unsplash images
5. **View Statistics**: Click the stats icon to see your progress, graphs, and streaks

## Technologies

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **Zustand**: Lightweight state management
- **Recharts**: Beautiful charts and graphs
- **Unsplash API**: Background image integration
- **Lucide React**: Icon library
- **date-fns**: Date utility library

## License

MIT

