# Common Struct

A UI framework for rapid desktop application development, providing a versatile architecture, smooth and flexible animations, and a fair degree of extensibility and automation.

Open sourced under the **MIT** license.

[中文](README.md) | [Detailed Docs (Chinese)](docs/Overview.md)

## Screenshots

![Home](screenshots/home.png)

![Settings](screenshots/settings.png)

![More Pages](screenshots/more.png)

![Matsu Theme - Home](screenshots/matsu-home.png)

## Features

- **Automatic Animations** — Write ordinary pages and components; the framework automatically applies staggered animations to child elements
- **Routing System** — Convention-based page declaration with automatic route registration, consistent component behavior, and a handy back button
- **Three-Tier Configuration** — Internal config → Default app config → User app config; auto-generates a settings page, giving users maximum freedom
- **Dual Theme** — Light & dark mode with automatic OS color preference detection
- **External Extensions** — Load external pages (iframe) with injected APIs to call internal program functions, enabling plugin systems
- **Flash Prevention** — Hides the window until the WebView finishes rendering to avoid white flashes
- **Rich Themes** — 19 built-in third-party DaisyUI custom themes

## Tech Stack

| Category | Technology |
|----------|-------------|
| App Framework | [Tauri V2](https://v2.tauri.app/) |
| Frontend Framework | [React](https://react.dev/) |
| Build Tool | [Vite](https://vite.dev/) |
| Languages | Frontend: [TypeScript](https://www.typescriptlang.org/); Backend: [Rust](https://rust-lang.org/) |
| CSS | [TailwindCSS](https://tailwindcss.com/) |
| UI Framework | [DaisyUI](https://daisyui.com/) |
| Toast | [Sonner](https://sonner.emilkowal.ski/) |
| Icons | [React Icons](https://react-icons.github.io/react-icons/) |
| Animation | [Motion](https://motion.dev/docs/react) |

## Quick Start

First, copy the `.exampleApp` directory to `/src-tauri/target/debug` (otherwise the external page examples won't load):

```bash
# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

To get started, simply copy the existing `home` and `settings` pages from `src/pages` — you'll have your own page in no time. No docs needed, just copy and paste.

## Frontend Directory Structure

```
src/
├── component/    # Custom components (Card, HCard, etc.)
├── config/       # Configuration system (internal config + app config + utilities)
├── layout/       # Layout components (Header, etc.)
├── pages/        # Routing system and page definitions
├── themes/       # DaisyUI custom theme CSS files
├── tests/        # Test modules
├── App.tsx       # Main application entry point
├── context.tsx   # Context definitions (internal use)
└── index.css     # Core CSS, imports TailwindCSS and DaisyUI
```

> `@` refers to the frontend root directory, i.e., the `src` directory.

## Core Concepts

### Configuration System (Three Tiers)

| Tier | Location | Description |
|------|----------|-------------|
| IC (Internal Config) | `@/config/internal/*.tsx` | Built-in, read-only, aggregated at build time. Read via `getInternalConfig("module.key")` |
| ADC (Default App Config) | `@/config/app/*.json` | Default app configuration, aggregated at build time as a template. Can be overridden by the user |
| AUC (User App Config) | External `config.json` | User-modified configuration, persisted at runtime |

Read config: `new AC().get("module.key")` (sync)

Write config: `new AC().set("module.key", newValue)` (async)

The configuration system auto-generates the settings page and supports field disabling, module hiding, and reload behavior control.

### Routing System

Pages are stored in `@/pages/[pid]`. Each page directory contains:

- `Definition.tsx` — Page definition (title, panel mode, body component)
- `Body.tsx` — Page body
- `Side.tsx` (optional) — Side panel

SidePanel modes:

| Mode | Description |
|------|-------------|
| `hide` | Hidden sidebar (width: 0) |
| `list` | Navigation list mode, auto-rendered |
| `custom` | Custom component |

Switch pages: `changePage(pid)`, defined in `@/pages/lib.tsx`.

### External Page API

External pages are loaded via iframe. The framework injects the `__api` object:

| API | Type | Description |
|-----|------|-------------|
| `__api.isDark` | `boolean` | Whether the parent window is in dark mode |
| `__api.navigate(pid)` | `(pid: string) => void` | Navigate to a specified page |
| `__api.navigateBody(pid)` | `(pid: string) => void` | Navigate the body content area |

### Card Principle

For the best animation results, follow these guidelines when designing Body pages:

1. Wrap content with the `<Card></Card>` component
2. Avoid outer containers — use `<></>` to wrap sibling elements so staggered animations work correctly
3. Avoid flex layout — the Card component's default document flow already provides good layout

## Custom Themes

Drop your CSS file into `@/themes` and Vite will load it automatically. 19 built-in themes covering both dark and light modes.

Theme sources:
- [HMarzban/daisyui-matsu-theme](https://github.com/HMarzban/daisyui-matsu-theme)
- [dachinat/daisyui-themes](https://github.com/dachinat/daisyui-themes)

## Documentation

Detailed documentation is available in the [docs/](docs/) directory (Chinese only):

- [Overview](docs/Overview.md) — Complete framework guide
- [Configuration](docs/initial/Configuration.md) — Original configuration system design
- [Pages](docs/initial/Page.md) — Original page & routing design

## Development Tools

- [VSCode](https://code.visualstudio.com/) — Code editor
- [Typora](https://typora.io/) — Document editor
- [Git](https://git-scm.com/) — Version control
- [KiloCode](https://marketplace.visualstudio.com/items?itemName=kilocode.Kilo-Code) / [Claude Code](https://claude.com/product/claude-code) — AI-assisted coding

## License

MIT
