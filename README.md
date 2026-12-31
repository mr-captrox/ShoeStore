<h1 align="center">ShoeStore</h1>

<p align="center">
  <strong>Footwear, considered.</strong><br />
  A full-stack footwear storefront and team operations dashboard for an independent shop in
  Agrabad, Chittagong.
</p>

<p align="center">
  <a href="https://github.com/mr-captrox/ShoeStore/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/mr-captrox/ShoeStore/ci.yml?branch=main&label=CI&style=flat-square&logo=githubactions&logoColor=white" alt="CI status" /></a>
  <a href="https://github.com/mr-captrox/ShoeStore/actions/workflows/pages.yml"><img src="https://img.shields.io/github/actions/workflow/status/mr-captrox/ShoeStore/pages.yml?branch=main&label=Deploy%20Pages&style=flat-square&logo=githubpages&logoColor=white" alt="Deploy Pages status" /></a>
  <a href="https://mr-captrox.github.io/ShoeStore/"><img src="https://img.shields.io/badge/storefront-GitHub%20Pages-d35400?style=flat-square&logo=githubpages&logoColor=white" alt="Storefront on GitHub Pages" /></a>
  <a href="https://github.com/mr-captrox/ShoeStore/actions/workflows/security.yml"><img src="https://img.shields.io/github/actions/workflow/status/mr-captrox/ShoeStore/security.yml?branch=main&label=Security&style=flat-square&logo=githubactions&logoColor=white" alt="Security workflow status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2ea44f?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Django-6.1-092E20?style=flat-square&logo=django&logoColor=white" alt="Django 6.1" />
  <img src="https://img.shields.io/badge/DRF-3.18-A30000?style=flat-square" alt="Django REST Framework 3.18" />
  <img src="https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 15" />
  <img src="https://img.shields.io/badge/Redis-7-DC382D?style=flat-square&logo=redis&logoColor=white" alt="Redis 7" />
</p>

<p align="center">
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#rest-api">REST API</a> ·
  <a href="#deployment">Deployment</a>
</p>

<p align="center">
  <img src="docs/screenshots/home.jpg" alt="ShoeStore storefront home page with hero, featured product and category tiles" width="100%" />
</p>

## Overview

ShoeStore began as a static HTML prototype and has grown into a complete e-commerce application:
a Django REST API and PostgreSQL database on the back, and a React 19 single-page storefront plus
staff dashboard on the front.

- **For customers:** an editorial storefront with search, category filters, sorting, product
  galleries, EU size selection, a persistent cart, guest checkout and a saved order receipt.
- **For the team:** a JWT-authenticated dashboard at `/admin` for handling orders, managing the
  catalogue, reviewing daily operations digests and administering team roles.
- **Under the hood:** checkout is server-authoritative. The browser sends only product IDs, sizes
  and quantities; prices, delivery fees, stock checks, row-locked stock decrements and order
  numbers are all computed inside a PostgreSQL transaction.

## Screenshots

| Catalogue | Product detail |
| :---: | :---: |
| <a href="docs/screenshots/products.jpg"><img src="docs/screenshots/products.jpg" alt="Product catalogue with search, category chips and sorting" width="100%" /></a><br/>**Catalogue** — search, category filters, sorting and stock-aware cards | <a href="docs/screenshots/product-detail.jpg"><img src="docs/screenshots/product-detail.jpg" alt="Product detail page with gallery, features and EU size selector" width="100%" /></a><br/>**Product detail** — gallery, features, EU sizes and related pairs |
| <a href="docs/screenshots/cart.jpg"><img src="docs/screenshots/cart.jpg" alt="Shopping cart with quantity controls and order summary" width="100%" /></a><br/>**Cart** — persistent lines, live totals and free-delivery progress | <a href="docs/screenshots/checkout.jpg"><img src="docs/screenshots/checkout.jpg" alt="Guest checkout form with delivery details and order summary" width="100%" /></a><br/>**Checkout** — guest details, validation and server-verified totals |
| <a href="docs/screenshots/about.jpg"><img src="docs/screenshots/about.jpg" alt="About ShoeStore page with store values and order steps" width="100%" /></a><br/>**About** — the store story and ordering steps | <a href="docs/screenshots/admin-orders.jpg"><img src="docs/screenshots/admin-orders.jpg" alt="Team dashboard order queue" width="100%" /></a><br/>**Team dashboard** — order queue with statuses and search |
| <a href="docs/screenshots/admin-digest.jpg"><img src="docs/screenshots/admin-digest.jpg" alt="Daily operations digest in the team dashboard" width="100%" /></a><br/>**Daily digest** — sales snapshot, top products and low-stock alerts | <a href="docs/screenshots/mobile-home.jpg"><img src="docs/screenshots/mobile-home.jpg" alt="ShoeStore home page on a mobile viewport" width="100%" /></a><br/>**Mobile storefront** — responsive navigation, hero and product hero card |

## Features

- **Editorial storefront** — a warm, responsive design built with Tailwind CSS v4, self-hosted
  Fraunces and Manrope typefaces, Lucide icons, Motion transitions (with reduced-motion support)
  and Sonner toast notifications.
- **Catalogue and product discovery** — full-text search, category chips, sorting by curated
  order, price, name or newest, stock badges, product detail pages with image galleries, feature
  lists and EU size selection.
- **Persistent cart** — cart lines survive reloads via `localStorage`, stay in sync across tabs and
  are re-validated against live catalogue data before checkout.
- **Server-authoritative guest checkout** — field-level validation, live order summary and a
  free-delivery progress bar. Placing an order calls a rate-limited API endpoint and stores an
  immutable receipt in `sessionStorage` for the confirmation page.
- **Full team dashboard** — order queue with status filters, order detail editing, cancellation
  with automatic restock, daily digest history, product catalogue management and team accounts.
- **Django admin** — back-office management for categories, products with gallery inline,
  read-only order events, users and daily digests.
- **Role-based access control** — four roles (`customer`, `staff`, `admin`, `owner`) enforced
  across API endpoints and dashboard routes.
- **Daily operations digest** — a scheduled Celery task and management command that freeze daily
  sales, top products, order-status breakdown and low-stock snapshots.
- **Documented API** — OpenAPI 3 schema with self-hosted Swagger UI and ReDoc, plus a
  database-backed `/api/v1/health/` endpoint.

## Tech stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Python `3.14`, Django `6.1.4`, Django REST Framework `3.18.3` |
| **Database** | PostgreSQL `15`, `psycopg[binary]` `3.3.11` |
| **Auth & RBAC** | `djangorestframework-simplejwt` `5.5.1` (rotating refresh tokens + blacklist), Django session auth for `/admin/` |
| **API tooling** | `django-filter` `26.2`, `django-cors-headers` `4.9.0`, `drf-spectacular` `0.30.0`, `drf-spectacular-sidecar` `2026.10.1` |
| **Async & scheduling** | Celery `5.7.0` (`celery[redis]`), Redis `7` (client `redis` `8.2.1`) |
| **Media & serving** | Pillow `13.0.0`, `django-environ` `0.14.0`, WhiteNoise `6.12.0`, Gunicorn `27.0.1` |
| **Frontend** | Node.js `24`, React `19.3.1`, TypeScript `6.0.3`, Vite `8.4.6`, React Router DOM `7.18.8` |
| **UI & motion** | Tailwind CSS `4.3.5` (`@tailwindcss/vite`), Lucide React `1.98.0`, Motion `15.0.4`, Sonner `2.0.8`, self-hosted `@fontsource-variable/fraunces` & `@fontsource-variable/manrope` |
| **Lint & checks** | Ruff `0.17.8`, ESLint `10.17.0` (`typescript-eslint`, React hooks/refresh plugins), GitHub Actions |

## Architecture

```mermaid
flowchart LR
  subgraph Client["Browser"]
    Storefront["Storefront<br/>React 19 · Vite · Tailwind"]
    Dashboard["Team dashboard<br/>/admin"]
  end

  subgraph API["Django REST API"]
    Views["DRF viewsets<br/>JWT · RBAC · throttling"]
    Orders["Order service<br/>atomic transactions + row locks"]
    Digests["Digest service<br/>daily snapshots"]
  end

  DB[("PostgreSQL 15")]
  Redis[("Redis 7")]
  Worker["Celery worker + beat"]

  Storefront -->|"JSON /api/v1"| Views
  Dashboard -->|"JWT /api/v1"| Views
  Views --> Orders --> DB
  Views --> DB
  Worker -->|"nightly 00:05 Asia/Dhaka"| Digests --> DB
  Redis --> Worker
```

Order placement locks each requested product row with `select_for_update()` inside
`transaction.atomic()`, checks stock and size validity, calculates all money values with
`Decimal`, decrements stock, generates an order number (`SS-YYMMDD-XXXXXX`) and appends an audit
event before committing. Cancelling an order restores stock exactly once.

## Repository layout

```text
ShoeStore/
├── backend/
│   ├── config/              # split settings (base/development/production), Celery app, URLs
│   ├── accounts/            # custom email User model, JWT auth views, RBAC permissions, user admin
│   ├── catalog/             # Category, Product, ProductImage, filters, image cleanup signals, seed command
│   ├── orders/              # Order, OrderItem, OrderEvent audit trail, transactional order/restock service
│   ├── insights/            # DailyDigest snapshots, stats aggregation, digest service, Celery task, command
│   ├── core/                # health check, pagination, exception handler, slug helper
│   ├── catalog/fixtures/    # starter catalogue JSON + 24 product photos
│   ├── requirements/        # base.txt, development.txt, production.txt
│   ├── build.sh             # Render build script (collectstatic, migrate, seed_catalog)
│   ├── pyproject.toml       # Ruff configuration
│   └── .env.example
├── frontend/
│   ├── public/              # favicon
│   ├── src/
│   │   ├── api/             # fetch client with abort/timeout/error normalization + authenticated admin API
│   │   ├── components/      # storefront & admin layout, cards, selectors, forms, motion wrapper
│   │   ├── context/         # CartContext (localStorage + cross-tab sync) & AuthContext (JWT)
│   │   ├── hooks/           # useApiResource
│   │   ├── lib/             # money/paisa math, validation, formatting, storage, roles, Tailwind recipes
│   │   ├── pages/           # storefront pages + admin/ dashboard pages
│   │   ├── types/           # shared API TypeScript interfaces
│   │   └── index.css        # Tailwind v4 import, design tokens, base styles
│   ├── package.json
│   ├── vite.config.ts
│   ├── eslint.config.js
│   └── .env.example
├── docs/screenshots/        # README screenshots
├── .github/
│   ├── ISSUE_TEMPLATE/      # bug report, feature request, security contact link
│   ├── workflows/           # ci.yml, security.yml, pages.yml
│   ├── dependabot.yml       # grouped pip, npm and GitHub Actions updates
│   └── pull_request_template.md
├── render.yaml              # Render Blueprint (API + PostgreSQL)
├── CONTRIBUTING.md          # development workflow and pull request guidelines
├── SECURITY.md              # vulnerability reporting policy
├── LICENSE                  # MIT
├── .editorconfig
└── .gitignore
```

## Quick start

### Prerequisites

- Python **3.14**
- PostgreSQL **15** running locally
- Redis **7+** locally (required only for the Celery worker/beat; the API runs without it)
- Node.js **24+** and npm

### 1. Backend

```bash
cd backend

python3.14 -m venv .venv
source .venv/bin/activate

python -m pip install --upgrade pip
python -m pip install -r requirements/development.txt

cp .env.example .env
# Edit backend/.env with a random DJANGO_SECRET_KEY and your DATABASE_URL

createdb shoestore

python manage.py migrate
python manage.py seed_catalog

# Create an owner account (required for /admin/ and the React dashboard)
python manage.py createsuperuser

python manage.py runserver 127.0.0.1:8001
```

`seed_catalog` is idempotent and copies the 24 fixture photos into `backend/media/products/…`.
Pass `--reset` to delete existing categories and products before re-seeding (order history is
preserved via `SET_NULL`). Both `backend/.env` and `backend/media/` are gitignored.

| URL | Purpose |
| --- | --- |
| `http://127.0.0.1:8001/api/v1/health/` | API + PostgreSQL health check |
| `http://127.0.0.1:8001/api/v1/products/` | Public product catalogue |
| `http://127.0.0.1:8001/api/docs/` | Swagger UI |
| `http://127.0.0.1:8001/api/redoc/` | ReDoc |
| `http://127.0.0.1:8001/api/schema/` | OpenAPI 3 schema |
| `http://127.0.0.1:8001/admin/` | Django admin |

### 2. Frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env    # defaults to http://127.0.0.1:8001/api/v1
npm ci
npm run dev
```

Open **http://127.0.0.1:5173** (or **http://localhost:5173** — both origins are allowed by the
default CORS settings).

### 3. Background worker and daily digest (optional)

From `backend/` with `.venv` active:

```bash
# Redis broker/result backend (skip if already running as a service)
redis-server --bind 127.0.0.1 --port 6379

# Celery worker and beat scheduler
celery -A config worker --loglevel=info
celery -A config beat --loglevel=info
```

Beat schedules `insights.tasks.generate_daily_digest` daily at **00:05 Asia/Dhaka** for the
previous day. Generate or refresh a digest on demand without Celery:

```bash
python manage.py generate_digest                  # yesterday (Asia/Dhaka)
python manage.py generate_digest --day 2026-12-30
```

To run the Celery task in-process without Redis:

```bash
CELERY_TASK_ALWAYS_EAGER=true python manage.py shell -c \
  "from insights.tasks import generate_daily_digest; print(generate_daily_digest.delay('2026-12-30').get())"
```

## Frontend routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Editorial hero, category tiles and featured products |
| `/products` | Public | Search, category filters and sorting (synced with URL query params) |
| `/products/:slug` | Public | Gallery, required EU size selector, stock-capped quantity, features and related products |
| `/cart` | Public | Persistent cart re-validated against live catalogue data |
| `/checkout` | Public | Guest checkout form + server-verified order summary |
| `/order-confirmation` | Public | Receipt for the order returned at checkout (`sessionStorage`) |
| `/about` | Public | Store story (Agrabad, Chittagong) and original project credits |
| `/admin/login` | Public | Team JWT sign-in |
| `/admin/orders`, `/admin/orders/:orderNumber` | Staff, Admin, Owner | Order queue, status updates, contact edits, cancellation/restock |
| `/admin/digest` | Staff, Admin, Owner | Daily operations digests and low-stock summaries |
| `/admin/products`, `/admin/products/new`, `/admin/products/:slug/edit` | Admin, Owner | Product catalogue management and image uploads |
| `/admin/team` | Owner | Create, edit, change roles and deactivate team accounts |

## REST API

Base URL: `/api/v1/`. Interactive documentation lives at `/api/docs/`, `/api/redoc/` and
`/api/schema/`.

| Endpoint | Access | Notes |
| --- | --- | --- |
| `GET /api/v1/health/` | Public | Returns `200` when API + DB are reachable, `503` otherwise |
| `GET /api/v1/categories/`, `GET /api/v1/categories/{slug}/` | Public | Categories with active product counts |
| `GET /api/v1/products/` | Public | Paginated list supporting `search`, `category`, `min_price`, `max_price`, `in_stock`, `ordering`, `page`, `page_size` |
| `POST /api/v1/products/` | Admin, Owner | Create product (JSON or multipart with `image`) |
| `GET /api/v1/products/{slug}/` | Public | Product detail + gallery URLs (inactive products visible only to Admin/Owner) |
| `PUT/PATCH /api/v1/products/{slug}/` | Admin, Owner | Update fields, stock, active status or photo |
| `DELETE /api/v1/products/{slug}/` | Owner | Delete product (past order items keep snapshots) |
| `POST /api/v1/orders/` | Public (throttled) | Place guest order from `{full_name, email, phone, address, note, items}` |
| `GET /api/v1/orders/`, `GET /api/v1/orders/{order_number}/` | Staff, Admin, Owner | List/search/filter/order and inspect orders |
| `PUT/PATCH /api/v1/orders/{order_number}/` | Staff, Admin, Owner | Update contact details or status (cancelling restores stock) |
| `DELETE /api/v1/orders/{order_number}/` | Admin, Owner | Delete order record without touching stock |
| `POST /api/v1/auth/login/` | Public (throttled) | Returns `access` (15m), `refresh` (7d) and `user` |
| `POST /api/v1/auth/refresh/` | Public (throttled) | Rotates the refresh token and blacklists the old one |
| `POST /api/v1/auth/logout/` | Public | Blacklists a refresh token |
| `GET/PATCH /api/v1/auth/me/` | Authenticated | Read profile or update `full_name` |
| `GET/POST /api/v1/users/`, `GET/PATCH/DELETE /api/v1/users/{id}/` | Owner | List, create, edit or deactivate team accounts |
| `GET /api/v1/insights/digests/`, `GET /api/v1/insights/digests/{day}/` | Staff, Admin, Owner | Read-only daily digests (`ordering` supported) |
| `GET /api/v1/insights/digests/latest/` | Staff, Admin, Owner | Latest digest (`404` if none exist yet) |

### Role matrix

| Capability | Guest | Customer | Staff | Admin | Owner |
| --- | :---: | :---: | :---: | :---: | :---: |
| Browse catalogue & categories; place guest order | Yes | Yes | Yes | Yes | Yes |
| View orders & daily digests; update order status/contact info | — | — | Yes | Yes | Yes |
| Delete an order record | — | — | — | Yes | Yes |
| View inactive products; create/edit products | — | — | — | Yes | Yes |
| Delete a product | — | — | — | — | Yes |
| Manage team accounts (`/api/v1/users/`) | — | — | — | — | Yes |

Owners cannot change their own role or deactivate themselves, and the store must retain at least
one active owner.

### `curl` examples

```bash
API=http://127.0.0.1:8001/api/v1

# Browse products
curl "$API/products/?search=running"
curl "$API/products/?category=outdoor&ordering=price"

# Place a guest order (totals are computed server-side)
curl -X POST "$API/orders/" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Nusrat Jahan",
    "email": "nusrat@example.com",
    "phone": "01712345678",
    "address": "House 12, Road 3, Agrabad, Chittagong",
    "note": "Please call before delivery.",
    "items": [{"product_id": 1, "size": 41, "quantity": 2}]
  }'

# Authenticate as admin/owner and create a product
TOKEN=$(curl -s -X POST "$API/auth/login/" \
  -H "Content-Type: application/json" \
  -d '{"email": "owner@shoestore.local", "password": "<password>"}' \
  | python -c 'import json, sys; print(json.load(sys.stdin)["access"])')

curl -X POST "$API/products/" \
  -H "Authorization: Bearer $TOKEN" \
  -F "name=Trail Runner" -F "category=running" \
  -F "description=Lightweight shoes built for daily runs." \
  -F "price=3200.00" -F "stock=8" -F "sizes=41" -F "sizes=42" \
  -F "features=Breathable mesh" -F "image=@/absolute/path/to/photo.jpg"
```

## Environment variables

### Backend (`backend/.env`)

See [`backend/.env.example`](backend/.env.example) for the complete annotated template.

| Variable | Default / example | Notes |
| --- | --- | --- |
| `DJANGO_SETTINGS_MODULE` | `config.settings.development` | Use `config.settings.production` when deployed |
| `DJANGO_SECRET_KEY` | required in production | Generate a long random string; never commit |
| `DJANGO_DEBUG` | `True` (dev), `False` (prod) | Always `False` in production |
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1` | Comma-separated hostnames (required in production) |
| `DATABASE_URL` | `postgres://localhost:5432/shoestore` | PostgreSQL URL (required in production) |
| `DB_CONN_MAX_AGE` | `60` | Persistent DB connection age in seconds |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed browser origins |
| `CSRF_TRUSTED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Trusted origins for session-authenticated requests |
| `DELIVERY_FEE` | `60.00` | Flat delivery charge in BDT |
| `FREE_DELIVERY_THRESHOLD` | `5000.00` | Order subtotal at or above which delivery is free |
| `ORDER_THROTTLE_RATE` | `10/min` | Per-client guest checkout rate limit |
| `AUTH_THROTTLE_RATE` | `10/min` | Per-client login and refresh rate limit |
| `JWT_ACCESS_TOKEN_MINUTES` | `15` | Access token lifetime |
| `JWT_REFRESH_TOKEN_DAYS` | `7` | Refresh token lifetime |
| `CELERY_BROKER_URL` | `redis://127.0.0.1:6379/0` | Celery message broker |
| `CELERY_RESULT_BACKEND` | `redis://127.0.0.1:6379/1` | Celery task result backend |
| `CELERY_TASK_ALWAYS_EAGER` | `False` | Run tasks in-process for quick local checks |
| `CACHE_URL` | `locmemcache://` | Use Redis in multi-worker production for shared throttling |
| `LOW_STOCK_THRESHOLD` | `5` | Active products at or below this count appear in digests |
| `DJANGO_SECURE_SSL_REDIRECT` | `True` (prod) | HTTPS redirect behind a TLS-terminating proxy |
| `DJANGO_SECURE_HSTS_SECONDS` | `2592000` (prod) | HSTS duration in seconds (30 days) |
| `DJANGO_LOG_LEVEL` | `INFO` | Root logging level |

### Frontend (`frontend/.env`)

See [`frontend/.env.example`](frontend/.env.example). Vite variables are embedded into the built
bundle at build time, so never place secrets in them.

| Variable | Default | Notes |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://127.0.0.1:8001/api/v1` | Base URL of the versioned API |
| `VITE_DELIVERY_FEE` | `60` | Display estimate in BDT (the server response is authoritative) |
| `VITE_FREE_DELIVERY_THRESHOLD` | `5000` | Display estimate in BDT (keep aligned with the backend) |

## Store rules & data integrity

- **Currency:** Bangladeshi Taka (`BDT`, displayed with `৳`). Frontend cart math uses integer
  paisa to avoid floating-point drift; Django uses `Decimal`.
- **Delivery:** Flat ৳60, free when the subtotal is **৳5,000 or more** (configurable via `.env`).
- **Limits:** Up to 20 distinct line items per order and up to 10 units per product/size line.
- **Sizes:** Required for sized products; omitted for one-size products.
- **Concurrency & restock:** Order placement locks product rows with `select_for_update()` inside
  `transaction.atomic()`. Cancelling an order restores stock exactly once; deleting an order
  record does not change stock.
- **Snapshots:** `OrderItem` stores `product_name`, `size`, `unit_price`, `quantity` and
  `line_total`. Deleting a product sets `product = NULL` without corrupting historical orders.
- **Database constraints:** PostgreSQL `CheckConstraint`s enforce positive prices/unit prices,
  non-negative stock/subtotal/delivery fee, `quantity >= 1`, `total = subtotal + delivery_fee`
  and `line_total = unit_price * quantity`.
- **Audit trail:** Every order creation, detail edit, status change and cancellation appends an
  `OrderEvent` row (`actor` is nulled if a team account is deleted), and `Order.updated_by`
  records the last acting account.
- **Composite indexes:**
  - `product_active_cat_price` on `(is_active, category_id, price)` for active category listings
    sorted by price.
  - `order_status_created` on `(status, created_at DESC)` for status-filtered order queues.

## Daily operations digest

`insights.DailyDigest` stores one frozen snapshot per local day (`Asia/Dhaka`): non-cancelled
order count, cancelled count, units sold, revenue, average order value, top products by units
sold, orders by status and active low-stock products. Each snapshot also keeps a plain-text
`summary` rendered deterministically from those figures by the built-in template.

```bash
# Generate or refresh a digest directly (no Redis needed)
python manage.py generate_digest
python manage.py generate_digest --day 2026-12-30

# Or schedule it through Celery Beat (daily at 00:05 Asia/Dhaka for the previous day)
celery -A config worker --loglevel=info
celery -A config beat --loglevel=info
```

Digests are read-only in the API at `/api/v1/insights/digests/`,
`/api/v1/insights/digests/{day}/` and `/api/v1/insights/digests/latest/` for Staff, Admin and
Owner accounts, and are displayed in the team dashboard under `/admin/digest`.

## Quality checks & CI

```bash
# Backend (from backend/ with .venv active)
python manage.py check
python manage.py makemigrations --check --dry-run
ruff check . --no-cache
ruff format --check .

# Frontend (from frontend/)
npm run lint
npm run typecheck
npm run build
```

GitHub Actions runs [`ci.yml`](.github/workflows/ci.yml) on pushes to `main` and on pull
requests against PostgreSQL 15 and Redis 7 services, and [`security.yml`](.github/workflows/security.yml)
audits Python and npm dependencies on pushes, pull requests and a weekly schedule.
[`dependabot.yml`](.github/dependabot.yml) keeps Python packages, npm packages and GitHub Actions
up to date. `main` is protected: changes land through pull requests and must pass all required
checks before merging.

## Deployment

### Render Blueprint + GitHub Pages

The repository includes [`render.yaml`](render.yaml) and [`backend/build.sh`](backend/build.sh)
for deploying the Django API and PostgreSQL 15 on Render (free tier, Singapore region), while
[`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds and deploys the React
frontend to GitHub Pages.

1. In [Render](https://dashboard.render.com), choose **New → Blueprint**, connect
   `mr-captrox/ShoeStore` (`main`), and apply [`render.yaml`](render.yaml).
2. Wait for `shoestore-api` to finish building (it runs `collectstatic`, `migrate` and
   `seed_catalog`) and copy its `https://<service>.onrender.com` URL.
3. Create your owner account in the Render web service Shell:
   ```bash
   python manage.py createsuperuser
   ```
4. In GitHub **Settings → Secrets and variables → Actions → Variables**, add:
   - `VITE_API_BASE_URL` = `https://<service>.onrender.com/api/v1`
5. Re-run **Actions → Deploy Pages** so GitHub Pages rebuilds against the live API.

`SERVE_MEDIA=true` lets Django serve the seeded photos on Render's free tier, and `seed_catalog`
restores any missing fixture photos automatically on rebuild. For permanent user-uploaded media
and scheduled digests on paid plans, attach object storage and Redis + Celery worker/beat
services.

### General notes

- **Backend:** Set `DJANGO_SETTINGS_MODULE=config.settings.production`, `DJANGO_DEBUG=False`, a
  strong `DJANGO_SECRET_KEY`, real `DJANGO_ALLOWED_HOSTS`, HTTPS `CORS_ALLOWED_ORIGINS` and
  `CSRF_TRUSTED_ORIGINS`, and a managed PostgreSQL `DATABASE_URL`. Install
  `backend/requirements/production.txt`, run `python manage.py migrate` and
  `python manage.py collectstatic --noinput`, then run
  `gunicorn config.wsgi:application --bind 0.0.0.0:8000` behind a TLS-terminating proxy.
- **Background services:** Run Redis (`CACHE_URL`, `CELERY_BROKER_URL`,
  `CELERY_RESULT_BACKEND`) alongside `celery -A config worker --loglevel=info` and
  `celery -A config beat --loglevel=info`.
- **Media:** Django serves `backend/media/` only when `DEBUG=True` or `SERVE_MEDIA=true`; use
  object storage or a reverse proxy for durable uploads.
- **Frontend:** Run `npm run build` with `VITE_API_BASE_URL` pointing at your deployed `/api/v1`
  endpoint and deploy `frontend/dist/` to any static host/CDN.

## Scope & limitations

- No online payment gateway is integrated yet: checkout records orders in `pending` status for
  team follow-up via `/admin/login` (React dashboard) or `/admin/` (Django admin).
- Guest order lookup is not public; the confirmation page displays the receipt returned when the
  order is placed.
- The starter catalogue contains the original eight men's products and 24 supplied photos.

## Contributing & security

Contributions are welcome — see [`CONTRIBUTING.md`](CONTRIBUTING.md) for local setup, required
checks and the pull request process. Please report vulnerabilities privately as described in
[`SECURITY.md`](SECURITY.md). This project is released under the [MIT License](LICENSE).

## Credits

Original ShoeStore concept and content: **Md Sourav Oyaj** and **Ashadul Islam Rafi**, 5th
Semester, 5DM, Department of CSE — IDs C221126 and C231126 (Agrabad, Chittagong).

<p align="center"><sub>ShoeStore · Agrabad, Chittagong · Footwear, considered.</sub></p>
