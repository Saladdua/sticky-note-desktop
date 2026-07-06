# Sticky Notes Desktop

A desktop sticky notes application that improves upon Microsoft's Sticky Notes by staying out of Alt+Tab navigation while remaining accessible via the system tray.

## Features

- 🏷️ **Alt+Tab Friendly**: Notes are hidden from the taskbar and Alt+Tab switching
- 🔧 **System Tray Access**: New note, show all, autostart, and quit from the tray icon
- 📝 **Text & Checklist Modes**: Toggle any note between free text and a checklist
- 🎨 **Color Themes**: Six note colors (yellow, pink, green, blue, purple, orange)
- 📌 **Always on Top**: Pin individual notes above other windows
- 🔄 **Auto-Save**: Content, color, position, and size persist automatically
- 🚀 **Start with Windows**: Optional autostart, toggleable from the tray menu
- ⚡ **Lightweight**: Built with Tauri 2, React, and Tailwind CSS

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm
- Rust toolchain (for Tauri)

### Development

```bash
# Install dependencies
pnpm install

# Start the app in dev mode (Vite + Tauri)
pnpm dev

# Frontend only (no native window)
pnpm dev:frontend
```

### Building

```bash
# Build the production bundle + installer
pnpm build
```

### Testing

```bash
pnpm test        # run tests (vitest)
pnpm typecheck   # TypeScript check
pnpm lint        # ESLint

# Rust backend
cd src-tauri && cargo check
```

## Project Structure

```
src/                  # React frontend
├── components/       # UI components
│   ├── App.tsx       # Per-window bootstrap (loads note data)
│   └── StickyNote.tsx# Note UI: editing, checklist, colors, controls
├── renderer/         # Entry point (index.html, main.tsx, styles)
├── types/            # Shared TypeScript types
└── test/             # Vitest setup

src-tauri/            # Rust backend (Tauri 2)
├── src/lib.rs        # Tray, windows, commands, autostart
├── src/store.rs      # Note persistence (JSON in app data dir)
└── capabilities/     # Window permission grants
```

## Key Technologies

- **Tauri 2**: Native desktop shell (Rust)
- **React 18**: UI framework with hooks
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Vite**: Fast development and building
- **pnpm**: Efficient package management

## Architecture

### Window Management
- Each note is its own frameless, transparent Tauri webview window
- `skip_taskbar` keeps notes out of the taskbar and Alt+Tab
- All windows are created by the Rust backend (`new_note` command / tray menu)
- Closing the app is prevented; it lives in the tray until Quit

### Persistence
- Notes are stored as JSON in the app data directory (`notes.json`)
- The frontend debounces saves (500 ms) for content, color, move, and resize
- File writes happen on a background thread, off the IPC path
- On launch, every saved note reopens at its last position and size

### IPC Commands
| Command | Purpose |
|---|---|
| `get_initial_data` | Load a note's saved state for its window |
| `new_note` | Create a new note window |
| `save_note` | Upsert a note and persist to disk |
| `delete_note` | Remove a note and close its window |

## Development Guidelines

- Read `CLAUDE.md` for full development guidelines
- Follow `DESIGN.md` for UI work (colors, spacing, typography)
- Write tests alongside implementation (`*.test.tsx` next to the component)

## License

MIT
