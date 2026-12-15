# NovaCart — Web Engineering Assignment 03

A full-stack PERN e-commerce application implementing all six assignment requirements.

## Requirements
- Node.js 20+
- PostgreSQL 15+
- npm

## 1. Database setup
Create a PostgreSQL database named `novacart`.
Then run the SQL in `backend/database/schema.sql` using pgAdmin Query Tool or `psql`.

## 2. Backend setup
Open a terminal in `backend`:

```powershell
Copy-Item .env.example .env
npm install
```

Edit `.env` and set your PostgreSQL username/password and a long JWT secret.

```powershell
npm run dev
```
Backend runs at http://localhost:5000

## 3. Frontend setup
Open a second terminal in `frontend`:

```powershell
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Demo account
Register a new account from the Login page. The first registered account is a normal customer.
Seeded products are inserted by the SQL schema.

## Implemented requirements
1. React Router routes: `/`, `/about` (lazy-loaded), `/products`, `/dashboard`, `/cart`, `/orders`; PrivateRoute protects dashboard/cart/orders.
2. Redux Toolkit `configureStore`, `counterSlice` for quantity, and `createAsyncThunk` for product fetching.
3. TanStack Table with pagination, sorting, global search, and category filter.
4. Express REST APIs, PostgreSQL Product/Category relationship, product search/filtering, cart APIs.
5. Redux cart state, quantity updates, total calculation, and backend synchronization.
6. JWT login/register, protected routes, checkout, mock payment, order confirmation.

## Notes
- Payment is intentionally simulated; no real card details or payment provider are used.
- This is a learning/assignment project. Change demo credentials/secrets before deployment.
- If PostgreSQL connection fails, check that the PostgreSQL service is running and that `DATABASE_URL` in `backend/.env` is correct.
