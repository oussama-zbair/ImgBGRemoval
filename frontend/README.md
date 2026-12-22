# ImgBGRemoval — AI Background Removal

A modern, production-ready React frontend for AI-powered background removal. Upload any image and get a clean, transparent result in seconds.

## Features

- Drag & drop image upload (PNG, JPG, WebP — up to 10MB)
- Real-time before/after comparison slider
- Fine-tune controls: threshold, feather, output format
- Custom background preview (checkerboard, color, custom)
- Session history panel
- Fully responsive, mobile-friendly UI
- Built with React 18, TypeScript, Tailwind CSS, shadcn/ui

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- Framer Motion
- React Router v6

## Getting Started

### Prerequisites

- Node.js 18+
- npm or bun

### Installation

```bash
npm install
```

### Configuration

Copy `.env.example` to `.env` and set your backend API URL:

```bash
cp .env.example .env
```

```env
VITE_API_BASE_URL=https://your-api-domain.com
```

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

Output is in the `dist/` folder — deploy to any static host (Vercel, Netlify, S3, etc.).

## Backend API

This frontend expects a backend endpoint at `POST /api/remove-bg` that accepts `multipart/form-data` with:

| Field | Type | Description |
|-------|------|-------------|
| `file` | File | The image to process |
| `threshold` | number | Segmentation threshold (0–1) |
| `feather` | number | Edge feathering amount |
| `outputFormat` | string | `png`, `webp`, or `jpg` |
| `filename` | string | Output filename |
| `bgColor` | string | Background color (JPG only) |

Expected JSON response:

```json
{
  "resultUrl": "https://...",
  "originalUrl": "https://...",
  "filename": "result.png",
  "processingTime": 1.23
}
```

## License

Extended License — for use in a single end product (including commercial SaaS).
