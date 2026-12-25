# Backend

FastAPI service that removes image backgrounds with U²-Net (PyTorch). Setup, configuration, the API reference and design notes are in the [root README](../README.md).

Quick start:

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python download_model.py
cp .env.example .env
uvicorn main:app --reload --port 8000
```

Run the tests:

```bash
pip install -r requirements-dev.txt
pytest
```
