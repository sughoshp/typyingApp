FROM python:3.12-slim

# Install uv directly
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uv/bin/

WORKDIR /app

# Ensure we don't use symlinks and compile for Linux
ENV UV_LINK_MODE=copy
ENV UV_COMPILE_BYTECODE=1
ENV PYTHONUNBUFFERED=1

# 1. Copy only dependency files first
COPY pyproject.toml uv.lock* ./

# 2. Create the venv and install dependencies locally in the container
RUN /uv/bin/uv sync --frozen --no-install-project --no-dev

# 3. Copy the rest of your app code
COPY . .

# 4. Set the path to use the internal venv
ENV PATH="/app/.venv/bin:$PATH"

EXPOSE 8000

# Use the absolute path to uvicorn inside the container
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]