# Frontend

React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui single page app for ImgBGRemoval. Setup, configuration and the API contract are in the [root README](../README.md).

```bash
npm install
cp .env.example .env     # set VITE_API_BASE_URL (default http://localhost:8000)
npm run dev              # http://localhost:5173
```

| Script | Description |
|--------|-------------|
| `npm run dev` | Dev server on port 5173 |
| `npm run build` | Production build in `dist/` |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |

The backend only accepts requests from origins listed in its `ALLOWED_ORIGINS`, so add your deployed frontend URL there.
