FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

# Install only runtime packages, then run the application as an unprivileged user.
COPY requirements.txt ./requirements.txt
RUN python -m pip install --no-cache-dir -r requirements.txt \
    && groupadd --system --gid 10001 appuser \
    && useradd --system --uid 10001 --gid appuser --create-home appuser

COPY --chown=appuser:appuser app ./app
COPY --chown=appuser:appuser run.py ./run.py

USER appuser

# Render uses PORT at runtime (default 10000); the local Docker instructions map it to 8000.
EXPOSE 10000
CMD ["python", "run.py"]
