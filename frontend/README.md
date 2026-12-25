<div align="center">

# 🎨 ImgBGRemoval Frontend

**The React app: upload, tune, compare, preview and download.**

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

[Quick start](#-quick-start) &nbsp;•&nbsp; [Scripts](#-scripts) &nbsp;•&nbsp; [How it talks to the API](#-how-it-talks-to-the-api) &nbsp;•&nbsp; [Structure](#-structure) &nbsp;•&nbsp; [Tests](#-tests)

</div>

> [!TIP]
> The full project overview, demo images and design notes are in the [root README](../README.md).

<br />

## 🚀 Quick start

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
```

The backend must be running at the URL in `VITE_API_BASE_URL` (default `http://localhost:8000`).

<br />

## 📜 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Dev server on port 5173 |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Unit tests with Vitest |
| `npm run lint` | ESLint |

<br />

## 🔌 How it talks to the API

```mermaid
sequenceDiagram
    participant U as User
    participant A as React app
    participant B as FastAPI backend
    U->>A: Drop an image
    A->>A: Validate type and size
    A->>B: POST /api/remove-bg (multipart)
    B-->>A: JSON with image URLs
    A->>U: Before/after slider and export panel
    U->>A: Click Download
    A->>B: GET result URL
    B-->>A: Image blob
    A->>U: File saved to the device
```

- **Upload:** [`src/lib/apiClient.ts`](src/lib/apiClient.ts) sends the file with `threshold`, `feather`, `outputFormat`, `filename` and, for JPG, `bgColor`. HTTP errors become friendly messages for 413, 429 and 5xx.
- **Download:** [`src/lib/download.ts`](src/lib/download.ts) fetches the image as a blob and saves it with the right filename. Browsers ignore `download` on cross-origin links, so a plain link would only open the image. If the fetch fails, the image opens in a new tab.
- **History:** [`src/lib/history.ts`](src/lib/history.ts) keeps the last 20 results in `localStorage`.

> [!NOTE]
> The backend only accepts requests from origins in its `ALLOWED_ORIGINS`. Add your deployed frontend URL there.

<br />

## 🔧 Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:8000` | URL of the backend |

<br />

## 🧱 Structure

```text
src/
├── pages/
│   ├── Index.tsx          main page and processing flow
│   └── NotFound.tsx
├── components/
│   ├── UploadCard.tsx     drag and drop upload
│   ├── CompareSlider.tsx  before/after slider
│   ├── ControlsPanel.tsx  threshold, feather, format
│   ├── ResultsPanel.tsx   background preview and download
│   ├── HistoryPanel.tsx   recent results
│   ├── ...                landing page sections
│   └── ui/                shadcn/ui components
└── lib/
    ├── apiClient.ts       upload request and error mapping
    ├── download.ts        direct file download
    ├── history.ts         localStorage history
    ├── validators.ts      file, filename and color checks
    ├── constants.ts       limits, formats, repo and author links
    └── types.ts
```

<br />

## 🧪 Tests

```bash
npm test
```

| File | Covers |
|------|--------|
| `validators.test.ts` | Allowed types, size limit, filename and color helpers |
| `history.test.ts` | Order, 20 item cap, clearing, corrupt storage |
| `apiClient.test.ts` | Form fields, progress stages, error mapping |
| `download.test.ts` | Blob download and the new-tab fallback |

<div align="center">

<br />

Built by [Oussama Zbair](https://github.com/oussama-zbair) &nbsp;•&nbsp; [MIT License](../LICENSE)

</div>
