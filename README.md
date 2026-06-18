# Inventory Management System

A two-day assessment MVP for managing inventory across categories, suppliers, warehouses, products, stock movement, low-stock alerts, and dashboard reporting.

The project is fully containerized with Docker Compose and includes:

- FastAPI backend with PostgreSQL
- SQLAlchemy models and Alembic migrations
- JWT authentication with bcrypt password hashing
- React frontend with protected routes
- Production frontend build served by Nginx
- Seed data for a ready demo

## Tech Stack

### Backend

- Python 3.12
- FastAPI
- PostgreSQL 16
- SQLAlchemy
- Alembic
- JWT authentication
- passlib bcrypt

### Frontend

- React
- Vite
- React Router DOM
- Axios
- React Hook Form
- Tailwind CSS
- Lucide React
- Nginx

### DevOps

- Docker
- Docker Compose

## Features

- Admin login/logout with JWT
- Protected dashboard and management pages
- Dashboard summary cards
- Recent transactions preview
- Low-stock preview
- CRUD for categories
- CRUD for suppliers
- CRUD for warehouses
- CRUD for products
- Product soft delete
- Product search, filters, sorting, and pagination
- Stock In API and UI
- Stock Out API and UI
- Oversell prevention
- Row locking for concurrent stock updates
- Inventory transaction history
- Low-stock product list
- Toast notifications
- Inline form validation
- Delete confirmation modal
- Mobile-friendly sidebar

## Project Structure

```text
inventory/
├── backend/
│   ├── app/
│   │   ├── api/v1/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── alembic/
│   ├── alembic.ini
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── test/
│   │   └── utils/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
├── .env.example
└── README.md
```

## Prerequisites

- Docker Desktop
- Docker Compose

Optional for local frontend development:

- Node.js 22+
- npm

## Run With Docker

From the project root:

```bash
cd /Users/shivam.kasoudhan/shivam_work_space/inventory
docker compose up --build
```

To run in the background:

```bash
docker compose up --build -d
```

## Database Migration

Run this once after the containers are up:

```bash
docker compose exec backend alembic upgrade head
```

## Seed Demo Data

Run this after migrations:

```bash
docker compose exec backend python -m app.db.seed
```

The seed script is idempotent, so running it again will not duplicate the default records.

## Application URLs

```text
Frontend: http://localhost:5173
Backend:  http://localhost:8000
Swagger:  http://localhost:8000/docs
```

## Login Credentials

```text
Email:    admin@example.com
Password: admin123
```

## Demo Flow

1. Start the app with Docker Compose.
2. Run migrations.
3. Run seed data.
4. Open `http://localhost:5173`.
5. Login with the default admin credentials.
6. Review dashboard cards and low-stock preview.
7. Create or edit categories, suppliers, and warehouses.
8. Create or edit products.
9. Use Stock In to increase product quantity.
10. Use Stock Out to reduce product quantity.
11. Try a Stock Out quantity greater than available stock to see validation.
12. Review transactions and low-stock pages.

## Backend API Summary

Health:

- `GET /`

Auth:

- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

Dashboard:

- `GET /api/v1/dashboard/summary`

Inventory master data:

- `/api/v1/categories`
- `/api/v1/suppliers`
- `/api/v1/warehouses`
- `/api/v1/products`

Stock:

- `POST /api/v1/stock/in`
- `POST /api/v1/stock/out`
- `GET /api/v1/stock/transactions`
- `GET /api/v1/stock/low-stock`

## Local Frontend Development

Docker serves the frontend as a production Vite build through Nginx.

For local Vite development:

```bash
cd frontend
npm install
npm run dev
```

The frontend reads:

```text
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Frontend Checks

```bash
cd frontend
npm test
npm audit --audit-level=moderate
npm run build
```

## Useful Backend Checks

Login and call dashboard API:

```bash
TOKEN=$(curl -s -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}' \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["access_token"])')

curl http://localhost:8000/api/v1/dashboard/summary \
  -H "Authorization: Bearer $TOKEN"
```

## Stop The Project

```bash
docker compose down
```

To remove the database volume as well:

```bash
docker compose down -v
```

## Notes

- Product delete is implemented as soft delete using `is_active = false`.
- Category, supplier, and warehouse delete are blocked if products reference them.
- Stock In and Stock Out create inventory transaction records.
- Stock Out cannot reduce product stock below zero.
- Product row locking is used during stock updates to avoid concurrent overselling.
- This is assessment/demo-ready and intentionally avoids advanced features like purchase orders, sales orders, Redis, Celery, PDF export, barcode scanning, and CI/CD.
