# Warehouse & Inventory Management System

Full-stack warehouse management application built with **Laravel 12 API** and **React + Vite**.

Demonstrates clean Laravel architecture, REST API design, Sanctum authentication, RBAC, Eloquent relationships, and a modern React frontend.

---

## Features

- **Authentication** — Register, login, logout, and profile via Laravel Sanctum token auth
- **Role-based access control** — Admin, Warehouse Manager, and Staff permissions
- **Dashboard** — Product totals, stock totals, low-stock alerts, recent movements
- **Product management** — CRUD, image upload, search, category filter, pagination
- **Category & supplier management** — Full CRUD
- **Inventory operations** — Stock in, stock out, quantity updates with movement history
- **User management** — Admin-only user and role assignment
- **React UI** — Protected routes, loading states, toasts, reusable components

---

## Tech Stack

| Layer    | Stack                                      |
|----------|--------------------------------------------|
| Backend  | Laravel 12, Sanctum, Eloquent, MySQL/SQLite |
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS |

---

## Project Structure

```
Warehouse management/
├── backend/     # Laravel 12 API
└── frontend/    # React + Vite SPA
```

---

## Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+ and npm
- MySQL 8+ (recommended) **or** SQLite for local demos

---

## Installation

### 1. Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

#### Database (MySQL)

Create a database, then update `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=warehouse_management
DB_USERNAME=root
DB_PASSWORD=
```

```bash
mysql -u root -e "CREATE DATABASE warehouse_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

#### Database (SQLite fallback)

```env
DB_CONNECTION=sqlite
# leave other DB_* vars commented
```

Ensure `database/database.sqlite` exists, then:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

API runs at `http://127.0.0.1:8000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://127.0.0.1:5173` (Vite proxies `/api` to the Laravel server).

---

## Demo Accounts

| Role               | Email                     | Password  |
|--------------------|---------------------------|-----------|
| Admin              | admin@warehouse.test      | password  |
| Warehouse Manager  | manager@warehouse.test    | password  |
| Staff              | staff@warehouse.test      | password  |

---

## Roles & Permissions

### Admin
Manage users, products, categories, suppliers · view dashboard & reports

### Warehouse Manager
Manage products, inventory, stock movements · view dashboard

### Staff
View products & inventory · update stock

---

## API Overview

Base URL: `http://127.0.0.1:8000/api`

Protected routes require:

```http
Authorization: Bearer {token}
Accept: application/json
```

### Auth

| Method | Endpoint            | Description          |
|--------|---------------------|----------------------|
| POST   | `/auth/register`    | Register (Staff)     |
| POST   | `/auth/login`       | Login                |
| POST   | `/auth/logout`      | Logout               |
| GET    | `/auth/profile`     | Current user profile |

### Resources

| Method | Endpoint                         | Description        |
|--------|----------------------------------|--------------------|
| GET    | `/dashboard`                     | Dashboard stats    |
| CRUD   | `/products`                      | Product management |
| CRUD   | `/categories`                    | Category management|
| CRUD   | `/suppliers`                     | Supplier management|
| CRUD   | `/users`                         | User management    |
| GET    | `/roles`                         | List roles         |
| GET    | `/inventory`                     | Inventory list     |
| POST   | `/inventory/stock-in`            | Add stock          |
| POST   | `/inventory/stock-out`           | Remove stock       |
| POST   | `/inventory/update-quantity`     | Set quantity       |
| GET    | `/stock-movements`               | Movement history   |

---

## Database Tables

- `users` — accounts with `role_id`
- `roles` — role name, slug, permissions JSON
- `categories` — product categories
- `suppliers` — supplier contacts
- `products` — catalog with quantity, price, min stock, image
- `inventory` — per-product stock snapshot / location
- `stock_movements` — audit trail of stock changes
- `personal_access_tokens` — Sanctum tokens

---

## Screenshots

> Add screenshots after running the app:
>
> 1. Login page
> 2. Dashboard with stats and low-stock list
> 3. Products table
> 4. Inventory stock actions
> 5. Stock movement history

Place images in `docs/screenshots/` and reference them here:

```markdown
![Dashboard](docs/screenshots/dashboard.png)
![Products](docs/screenshots/products.png)
![Inventory](docs/screenshots/inventory.png)
```

---

## Architecture Notes

### Laravel
- Controllers under `app/Http/Controllers/Api`
- Form Requests for validation
- API Resources for response shaping
- Policies for authorization
- `InventoryService` for transactional stock updates + movement logging

### React
- `src/services` — Axios API clients
- `src/context/AuthContext` — auth state & permissions
- `src/components` — layout, modal, pagination, protected routes
- `src/pages` — feature screens

---

## Development Tips

- Product image uploads are stored in `storage/app/public/products`
- CORS allows `http://localhost:5173` by default (`config/cors.php`)
- Frontend `.env` uses `VITE_API_URL=/api` with Vite proxy in development

---

## License

MIT
