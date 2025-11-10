# Bot Battle Arena

Welcome to the Bot Battle Arena! A competitive platform where programmable bots engage in tactical battles. Create your own bot using either visual drag-and-drop programming or advanced text-based coding, then watch your creation battle against others in real-time with stunning visuals.

## Features

- **Bot Programming**: Create bots using either visual drag-and-drop interface or advanced text-based editor
- **Live Battles**: Watch your bots compete in real-time with smooth animations and visual flair
- **Multiple Game Modes**: Battle Royale, Team Battles, Tournament modes and more
- **Leaderboards**: Track your bot's performance against others globally
- **Match Replays**: Analyze your battles and improve your bot's strategy
- **Offline Mode**: Practice against public bots without internet connection
- **Bot Sharing**: Share your bots with the community
- **Sandbox Security**: Safe execution environment for user code

## Tech Stack

- **Backend**: Node.js with Express.js
- **Game Engine**: Phaser.js for rendering and animations
- **Real-time**: Socket.io for WebSocket communication
- **Frontend**: React.js with Bootstrap CSS
- **Database**: PostgreSQL
- **Bot Execution**: Node.js Worker Threads for isolation

## Architecture

### Backend Components

- `/controllers` - Request handling logic
- `/models` - Database schemas and operations
- `/routes` - API endpoints
- `/services` - Business logic and external service integrations
- `/utils` - Helper functions and utilities
- `/config` - Configuration files

### Frontend Components

- `/src` - Main source code
- `/public` - Static assets
- `/assets` - Images, sounds, and other media
- `/components` - React components
- `/styles` - CSS/SCSS styling files
- `/scripts` - Game scripts

### Game Components

- `/templates` - Bot code templates
- `/examples` - Example bots for different strategies
- `/engine` - Game simulation engine

## Getting Started

1. Install dependencies: `npm install`
2. Set up environment variables (see `.env.example`)
3. Start the development server: `npm run dev`

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on how to contribute to this project.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.