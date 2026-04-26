# SpendSmart – Personal Expense Tracker

A full-stack MERN application for tracking income, expenses, budgets and reports.

---

## Project Structure

```
spendsmart/
├── backend/
│   ├── server.js
│   ├── .env.example
│   ├── package.json
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   └── Budget.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── transactionController.js
│   │   ├── budgetController.js
│   │   └── reportController.js
│   └── routes/
│       ├── authRoutes.js
│       ├── transactionRoutes.js
│       ├── budgetRoutes.js
│       └── reportRoutes.js
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js
        ├── index.js
        ├── index.css
        ├── context/
        │   └── AuthContext.js
        ├── utils/
        │   ├── api.js
        │   └── helpers.js
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.js
        │   │   ├── Navbar.css
        │   │   └── PrivateRoute.js
        │   └── ui/
        │       ├── StatCard.js
        │       ├── StatCard.css
        │       ├── TransactionForm.js
        │       └── TransactionForm.css
        └── pages/
            ├── Login.js
            ├── Register.js
            ├── Auth.css
            ├── Dashboard.js
            ├── Dashboard.css
            ├── Transactions.js
            ├── Transactions.css
            ├── Budgets.js
            ├── Budgets.css
            ├── Reports.js
            └── Reports.css
```

---

## Local Development Setup

### 1. MongoDB Atlas Setup
1. Go to https://cloud.mongodb.com and create a free account
2. Create a new cluster (free M0 tier)
3. Under Database Access → Add a user with read/write permissions
4. Under Network Access → Allow IP 0.0.0.0/0 (all IPs)
5. Click Connect → Drivers → copy the connection string
6. Replace `<password>` with your actual password

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and fill in your MONGO_URI and JWT_SECRET
npm run dev
# Backend runs on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
# Frontend runs on http://localhost:3000
# Proxy to backend is set in package.json
```

---

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET  | /api/auth/profile | Get profile |
| PUT  | /api/auth/profile | Update profile |
| GET  | /api/transactions | Get transactions (filter by month/type/category) |
| POST | /api/transactions | Add transaction |
| PUT  | /api/transactions/:id | Update transaction |
| DELETE | /api/transactions/:id | Delete transaction |
| GET  | /api/budgets | Get budgets for month |
| POST | /api/budgets | Set/update budget (upsert) |
| DELETE | /api/budgets/:id | Remove budget |
| GET  | /api/reports/summary | Monthly totals by category |
| GET  | /api/reports/trend | Last 6 months income vs expense |

---

## AWS Elastic Beanstalk Deployment

### Step 1: Build the React Frontend

```bash
cd frontend
npm run build
```

This creates a `frontend/build/` folder.

### Step 2: Prepare the deployment package

The backend `server.js` is configured to serve the React build in production.
Make sure your folder looks like:
```
spendsmart/
  backend/   ← your Node.js app
  frontend/
    build/   ← React production build
```

### Step 3: Create a zip for Elastic Beanstalk

Zip the **backend** folder contents (not the folder itself):
```bash
cd backend
zip -r ../spendsmart-deploy.zip . -x "node_modules/*"
```

Or zip both backend + frontend/build:
```bash
zip -r spendsmart-deploy.zip backend/ frontend/build/ -x "backend/node_modules/*"
```

### Step 4: Create Elastic Beanstalk Environment

1. Go to AWS Console → Elastic Beanstalk
2. Click "Create Application"
   - Application name: SpendSmart
   - Platform: Node.js
   - Platform branch: Node.js 18 running on 64bit Amazon Linux 2023
3. Upload your zip file
4. Click "Configure more options" → Software → Environment properties
5. Add these environment variables:
   ```
   MONGO_URI = mongodb+srv://...your atlas string...
   JWT_SECRET = your_secret_key_here
   NODE_ENV = production
   PORT = 8080
   ```
   (EB uses port 8080 by default)
6. Click Create Environment

### Step 5: Access your app

Once deployed, EB gives you a URL like:
`http://spendsmart-env.eba-xxxxxx.ap-south-1.elasticbeanstalk.com`

Your React frontend + Express backend run from the same URL.

---

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| MONGO_URI | MongoDB Atlas connection string | mongodb+srv://... |
| JWT_SECRET | Secret key for JWT signing | any_random_string |
| PORT | Server port | 5000 (local) / 8080 (EB) |
| NODE_ENV | Environment | development / production |

---

## Tech Stack

- **Frontend**: React 18, React Router 6, Axios, Chart.js, react-chartjs-2
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Auth**: JWT (jsonwebtoken) + bcryptjs
- **Deployment**: AWS Elastic Beanstalk + MongoDB Atlas
