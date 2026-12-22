# ImgBGRemoval

AI background removal. FastAPI + U2-Net backend, React + Vite frontend.

## Layout

| Folder | Contents |
|--------|----------|
| `backend/` | FastAPI API, U2-Net inference, local or S3 storage |
| `frontend/` | React 18, TypeScript, Tailwind, shadcn/ui |

## Run locally

Backend (http://localhost:8000):

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python download_model.py
copy .env.example .env
uvicorn main:app --reload --port 8000
```

Frontend (http://localhost:5173):

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

See `backend/README.md` and `frontend/README.md` for details.
