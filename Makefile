.DEFAULT_GOAL := help
SHELL := /bin/bash
.SHELLFLAGS := -ec

VENV := server/.venv
ifeq ($(OS),Windows_NT)
SERVER_PYTHON := .venv/Scripts/python.exe
else
SERVER_PYTHON := .venv/bin/python
endif
VENV_PYTHON := server/$(SERVER_PYTHON)

ifndef PYTHON
PYTHON := $(shell for cmd in "$(VENV_PYTHON)" python python3 py; do \
    if "$$cmd" -c "import sys; sys.exit(sys.version_info < (3, 11))" >/dev/null 2>&1; then \
        echo "$$cmd"; break; \
    fi; \
done)
endif
NODE ?= node
PNPM ?= $(shell if command -v pnpm >/dev/null 2>&1; then echo pnpm; else echo npx pnpm; fi)

.PHONY: help
help:
	@echo "RESQLINK commands"
	@echo "  make demo            Check dependencies and start the API and frontend"
	@echo "  make dev             Alias for make demo"
	@echo "  make install         Set up the backend and frontend"
	@echo "  make check-deps      Check runtimes, packages and environment files"
	@echo "  make test            Run backend and frontend tests"
	@echo "  make test-backend    Run pytest"
	@echo "  make test-frontend   Run TypeScript and Vite"
	@echo "  make lint            Run Ruff on backend code"
	@echo "  make build           Build the frontend for production"
	@echo "  make clean           Remove build artifacts and caches"

.PHONY: check-runtimes
check-runtimes:
	@echo "1/3 Checking system runtimes..."
	@"$(PYTHON)" -c "import sys; sys.exit(sys.version_info < (3, 11))" 2>/dev/null || \
		{ echo "Python 3.11+ required. Set PYTHON to a working interpreter." >&2; exit 1; }
	@"$(PYTHON)" --version
	@"$(NODE)" -e "if (parseInt(process.versions.node) < 20) process.exit(1)" || \
		{ echo "Node.js 20+ required." >&2; exit 1; }
	@version=$$("$(NODE)" --version) && echo "Node.js $$version"
	@version=$$($(PNPM) --version) && echo "pnpm $$version"

.PHONY: check-backend-deps
check-backend-deps: check-runtimes
	@echo "2/3 Checking backend virtual environment and packages..."
	@if [ ! -f "$(VENV_PYTHON)" ]; then \
		echo "Creating $(VENV)..."; \
		"$(PYTHON)" -m venv "$(VENV)"; \
	fi
	@"$(VENV_PYTHON)" -c "import sys; sys.exit(sys.version_info < (3, 11))" || \
		{ echo "$(VENV) needs a working Python 3.11+ interpreter." >&2; exit 1; }
	@test -f server/.env || cp server/.env.example server/.env
	@"$(VENV_PYTHON)" -m pip install --disable-pip-version-check --quiet -r server/requirements.txt ruff
	@"$(VENV_PYTHON)" -m pip check
	@echo "Backend packages ready in $(VENV)."

.PHONY: check-frontend-deps
check-frontend-deps: check-runtimes
	@echo "3/3 Checking frontend packages and configuration..."
	@test -f .env || cp .env.example .env
	@if [ ! -f node_modules/vite/bin/vite.js ] || [ ! -f node_modules/.bin/vite ]; then \
		$(PNPM) install; \
	fi
	@echo "Frontend packages ready."

.PHONY: check-deps install
check-deps: check-backend-deps check-frontend-deps
	@echo "Dependencies and environment files are ready."

install: check-deps

.PHONY: demo dev
demo dev: check-deps
	@"$(VENV_PYTHON)" scripts/demo.py $(PNPM)

.PHONY: test-backend test-frontend test lint build
test-backend: check-backend-deps
	@cd server && "$(SERVER_PYTHON)" -m pytest -v

test-frontend build: check-frontend-deps
	@$(PNPM) run build

test: test-backend test-frontend
	@echo "All tests passed."

lint: check-backend-deps
	@cd server && "$(SERVER_PYTHON)" -m ruff check app/ tests/ --select E,F,W,I --ignore E501

.PHONY: clean
clean:
	@echo "Cleaning build caches and temporary files..."
	@rm -rf dist/
	@rm -rf server/.pytest_cache server/__pycache__ server/app/__pycache__ server/app/**/__pycache__
	@rm -rf .cache .turbo
	@echo "Clean complete."
