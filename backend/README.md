# AI OS API scaffold

This is the Phase 1 FastAPI mock API described in [the product requirements](../docs/PRODUCT-REQUIREMENTS.md), based on `prd/AI OS — MASTER BACKEND PRD.pdf`.

## Run locally

```sh
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Open `/docs` for generated OpenAPI. Set `FRONTEND_ORIGINS` to the frontend origin. The scaffold uses in-memory demonstration records and a deterministic mock model adapter; restarts clear created demo records. It has no real authentication, persistence, external model, or government integration and must not be deployed as a production service.

## Included endpoints

- `GET /health`, `GET /api/v1/system/status`
- `GET /api/v1/services`, `GET /api/v1/services/{service_id}`
- `POST /api/v1/chat` (mock intent detection and modular agent routing)
- `POST /api/v1/complaints`, `GET /api/v1/complaints`, `GET /api/v1/complaints/{complaint_id}`
- `POST /api/v1/services/income-certificate/start`

Next modules follow the master PRD: auth/users, voice, documents/OCR, schemes, education, navigation, contacts, emergency, accessibility, IoT, notifications, worker/admin, and audit. Add database/models only through the Lovable-approved schema workflow; do not hand-edit managed migration folders.
