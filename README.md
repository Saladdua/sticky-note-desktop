# Sticky Notes Desktop

A desktop sticky notes application that improves upon Microsoft's Sticky Notes by staying out of Alt+Tab navigation while remaining accessible via the system tray.

## Features

- 🏷️ **Alt+Tab Friendly**: Doesn't clutter your Alt+Tab window switching
- 🔧 **System Tray Access**: Always accessible via the system tray icon
- 📝 **Rich Text Editing**: Clean, distraction-free note editing
- 🎨 **Color Themes**: Multiple note colors (yellow, pink, green, blue, purple, orange)
- 📌 **Always on Top**: Pin notes to stay visible above other windows
- 🔄 **Auto-Save**: Notes are automatically saved as you type
- ⚡ **Lightweight**: Built with Electron, React, and Tailwind CSS

## Quick Start

### Development

```bash
# Install dependencies
pnpm install

# Start development server (React + Electron)
pnpm dev

# Run in separate terminals for better debugging:
pnpm dev:react  # Start Vite dev server
pnpm dev:electron  # Start Electron with hot reload
```

### Building

```bash
# Build for production
pnpm build

# Start production app
pnpm start
```

### Testing

```bash
# Run tests
pnpm test

# Type checking
pnpm typecheck

# Linting
pnpm lint
```

## Project Structure

```
src/
├── main/           # Electron main process
│   ├── main.ts     # Main window management
│   └── preload.ts  # Safe IPC bridge
├── renderer/       # React renderer process
│   ├── index.html  # Entry HTML
│   ├── main.tsx    # React entry point
│   └── styles.css  # Global styles
├── components/     # React components
│   ├── App.tsx     # Main app component
│   └── StickyNote.tsx  # Individual note component
├── lib/           # Shared utilities
├── api/           # API handlers (future)
└── types/         # TypeScript definitions
```

## Key Technologies

- **Electron**: Desktop app framework
- **React 18**: UI framework with hooks
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Vite**: Fast development and building
- **pnpm**: Efficient package management

## Architecture Decisions

### Window Management
- Uses `skipTaskbar: true` to hide from Alt+Tab
- Frameless windows for clean appearance
- System tray integration for accessibility
- Each note is a separate Electron window

### Design System
- Based on warm, minimal aesthetic
- Optimized color palette for readability
- Consistent 8px spacing scale
- Mobile-first responsive approach

### State Management
- Local state with React hooks
- IPC for Electron communication
- Auto-save with debouncing
- Future: File-based persistence

## Development Guidelines

### Code Style
- TypeScript-first development
- `const` by default, `let` when needed
- ES modules with destructured imports
- Functional components with hooks

### Testing
- Tests alongside implementation
- Mock external services
- Descriptive test names
- Behavior testing over implementation

### UI Development
- Follow DESIGN.md specifications
- Use design system tokens
- Ensure accessibility (ARIA labels, keyboard nav)
- Test hover, focus, and disabled states

## Contributing

1. Read `CLAUDE.md` for full development guidelines
2. Follow the established code style and patterns
3. Write tests for new functionality
4. Update documentation for significant changes

## License

MIT