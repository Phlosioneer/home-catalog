# Home Catalog

A home inventory management application built with SvelteKit.

## Getting Started

### Installation

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### Building

To create a production build:

```bash
npm run build
```

The built application will be in the `dist` directory.

### Preview

To preview the production build:

```bash
npm run preview
```

## Project Structure

- `src/lib/` - Shared components and modules
  - `components/` - Svelte components
  - `database.ts` - Database interface
- `src/routes/` - SvelteKit routes (pages)
  - `/` - Home page with location list
  - `/location-view` - Location detail view
  - `/settings` - Settings page
- `static/` - Static assets

## Features

- Browse locations and items
- Search functionality
- Item management with counters
- Location management
- Responsive design

## Technology Stack

- **Framework**: SvelteKit
- **Language**: TypeScript
- **Styling**: CSS (scoped in components)
- **Build Tool**: Vite

