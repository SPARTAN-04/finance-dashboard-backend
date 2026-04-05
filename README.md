# Finance Dashboard Backend API

## Project Overview
This project is a robust, production-ready backend designed for a Financial Dashboard platform. It provides a secure foundation to manage financial transactions, automate dashboard aggregations, and enforce strict Role-Based Access Control (RBAC). It demonstrates clean architecture, separation of concerns, and defensive programming practices suitable for enterprise environments.

## Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ORM / Modeling:** Mongoose
- **Authentication:** JWT (JSON Web Tokens) & bcryptjs
- **Validation:** express-validator
- **Security:** express-rate-limit, cors

## Key Highlights
- **Role-Based Access Control (RBAC):** Hierarchical permissions system defining explicit boundaries:
  - `Viewer` → Read-only access to dashboard data summaries.
  - `Analyst` → Read access to specific transactions and dashboard insights.
  - `Admin` → Full CRUD capabilities across transactions and users.
- **Data Aggregation:** Leverages native MongoDB Aggregation pipelines to compute net balances, category-wise breakdowns, and six-month chronological trends instantly at the database perimeter.
- **Pagination & Filtering:** Capable of handling thousands of records efficiently, offering RESTful query-based limits and dataset segment filtering.
- **Soft Delete Architecture:** Replaces hard-destroy methods with an `isDeleted` schema flag. This overrides Mongoose lifecycle hooks (`pre('find')`, `pre('aggregate')`), ensuring data integrity while naturally hiding erased metrics globally.
- **MVC/Modular Structure:** Enforces strict separation of concerns utilizing isolated Controllers, Services, Middleware, and Routes.

---

## Folder Structure
```text
├── src/
│   ├── config/       # Database initialization
│   ├── controllers/  # Route handlers and req/res logic
│   ├── middlewares/  # Authentication, RBAC bounds, Rate limits, Error handling
│   ├── models/       # Mongoose schemas (User, Transaction)
│   ├── routes/       # Express router endpoints mappings
│   ├── services/     # Core business logic / DB transactions
│   ├── validations/  # express-validator criteria mapping
│   ├── utils/        # General shared helper utilities
│   ├── server.js     # API Server application root
│   └── seed.js       # Independent database population script
├── tests/            # Automated E2E API test suite
└── zorvyn.postman_collection.json # Postman testing collection
```

---

## Setup Instructions

### 1. Environment Setup
Configure your environment variables by creating a `.env` file in the root directory:
```bash
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/finance_dashboard
JWT_SECRET=supersecretcodegoeshere
JWT_EXPIRES_IN=1d
```
*Note: Ensure your local MongoDB Server (or MongoDB Compass) is actively running on port `27017` before proceeding, or update the `MONGO_URI` to point to a MongoDB Atlas cluster.*

### 2. Install Dependencies
```bash
npm install
```

### 3. Database Population (Seed Script)
Pre-populate the database with a robust mock dataset including Admins, Analysts, Viewers, and pre-categorized financial logs.
```bash
npm run seed
```

### 4. Boot up Server
**Development Mode:**
```bash
npm run dev
```
**Production Mode:**
```bash
npm start
```

---

## How to Test APIs using Postman

1. **Authentication**
   - Method: `POST` / URL: `http://localhost:5000/api/auth/login`
   - Body (JSON):
     ```json
     {
       "email": "admin@finance.com",
       "password": "password123"
     }
     ```
   - *Action:* Copy the `token` string returned in the response.

2. **Authorization Headers**
   - For all subsequent requests, switch to your Postman **Headers** tab.
   - Key: `Authorization`
   - Value: `Bearer <your_copied_token>`

3. **Fetch Transactions Dashboard Summary**
   - Method: `GET` / URL: `http://localhost:5000/api/dashboard/summary`
   - *Result:* View complex aggregated statistics covering recent trends, income, and expenses (Accessible to Viewer, Analyst, and Admin).

4. **Create a Transaction (Admin Only)**
   - Method: `POST` / URL: `http://localhost:5000/api/transactions`
   - Body (JSON):
     ```json
     {
       "amount": 200,
       "type": "Expense",
       "category": "Software Tools",
       "notes": "Yearly IDE subscription update"
     }
     ```

5. **List Paginated Transactions**
   - Method: `GET` / URL: `http://localhost:5000/api/transactions?page=1&limit=5&type=Expense`
   - *Result:* Retrieves the latest 5 expense reports securely.

---

## Assumptions & Tradeoffs

**Assumptions**
- **Authentication**: JWT is implemented without a strict database-level token blacklist (or Redis cache). Token invalidation relies on client-side deletion and natural expiration (`1d`).
- **Data Scope**: The project assumes financial data is currently single-tenant (a shared company dashboard) but enforces user-based creation tracking securely.
- **Reporting Mechanics**: "Soft Deletes" (`isDeleted: true`) are presumed sufficient instead of shuffling deleted documents chronologically into separate cold-storage archive collections.

**Tradeoffs Considered**
- **Exact-Match Filtering over Full-Text Search**: We implemented exact indexing for filters (`category`, `type`, `date`) but opted out of MongoDB `$text` indexing and free-text search features to favor strict predictable analytical pipelines and lower index bloat.
- **E2E Testing vs Unit Mocks**: Built an automated `tests/runner.js` script to hit the active, seeded local server instead of mocking every individual function with a library like Jest. This approach guarantees that the actual Express routes and database hooks work natively end-to-end exactly as production does.
