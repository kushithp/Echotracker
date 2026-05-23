# EcoTrack – Carbon Footprint Tracker (Full-Stack Web App)

EcoTrack is a full-stack, responsive web application that enables users to record, trace, analyze, and minimize daily carbon emissions from transportation, electricity usage, direct heating fuel, and material waste operations.

Users receive context-aware, eco-friendly savings suggestions and interactive data visualizations via Chart.js bar/pie analytics.

---

## 📂 Project Structure

```text
EcoTrack/
│
├── frontend/                     # High-Performance UI Templates
│   ├── index.html                # Application Landing Hub
│   ├── login.html                # Glassmorphic Login Interface
│   ├── signup.html               # Registration Panel
│   ├── dashboard.html            # Core Operational Insights Workspace
│   ├── css/
│   │   └── style.css            # Custom Green Glassmorphic Palette Custom Styles
│   ├── js/
│   │   ├── auth.js               # Form Event Interceptors & Client Handlers
│   │   ├── dashboard.js          # Forms, Multi-Tab Calculators & Page Binder
│   │   ├── charts.js             # Dynamic Chart.js Analytics (Pie / Bar Graphs)
│   │   └── api.js                # Shared Caching Fetch Handler & Toast Utilities
│   └── assets/
│
├── backend/                      # Node/Express MVC Rest API Application
│   ├── server.js                 # Unified Server Entry Point & Frontend Router
│   ├── db.js                     # Pooling Connector & Resilient JSON Sandbox Mode Fallback
│   ├── package.json              # Backend Package Manifest
│   ├── .env                      # Database & Session Configuration secrets
│   │
│   ├── routes/                   # Routing Middleware Layer
│   │   ├── authRoutes.js         # Signup & Login routes
│   │   ├── emissionRoutes.js     # Carbon calculations & aggregated totals
│   │   └── userRoutes.js         # Securing Client profile details
│   │
│   ├── controllers/              # Business Logic Controllers
│   │   ├── authController.js     # JWT & Bcrypt password processing
│   │   ├── emissionController.js # Scientific carbon multipliers & aggregate logic
│   │   └── userController.js     # Retrieval controllers
│   │
│   ├── middleware/
│   │   └── authMiddleware.js     # Decodes JWT and protects route pathways
│   │
│   └── models/                   # Clean queries separating MySQL and controller logic
│       ├── userModel.js          # Authentication model queries
│       └── emissionModel.js      # Carbon and Daily activities queries
│
├── database/
│   └── schema.sql                # Complete MySQL DDL configuration script
│
└── README.md                     # Documentation
```

---

## ⚡ Technical Stack

* **Frontend**: HTML5, CSS3 (Ecosystem-green custom dashboard styling), Vanilla Modular JavaScript, and Chart.js.
* **Backend**: Node.js, Express.js (Modular MVC architecture).
* **Database**: MySQL (using optimized connection pooling and parameterized queries).
* **Security & Tokens**: `bcryptjs` for military-grade password hashing, and jsonwebtoken (`JWT`) for stateless authorization.

---

## ⚙️ Local Installation & Run Guide

Follow these steps to spin up and run the entire EcoTrack application locally using VS Code.

### Step 1: Pre-requisites
Ensure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (Version 16 or newer)
* [MySQL Server](https://www.mysql.com/downloads/) active on localhost

### Step 2: Extract & Install Dependencies
1. Open your terminal at the root directory of the project.
2. Navigate into the `backend` folder:
   ```bash
   cd backend
   ```
3. Install the dependencies listed in the package manifest:
   ```bash
   npm install
   ```

### Step 3: MySQL Database Setup
1. Launch your MySQL command line or any GUI tool (e.g., MySQL Workbench, phpMyAdmin, TablePlus).
2. Open the file `database/schema.sql` and execute its contents to create the database (`ecotrack_db`) and setup tables, or execute the following raw command:
   ```bash
   mysql -u root -p < ../database/schema.sql
   ```
   *(This creates the `users`, `activities`, and `emissions` tables with full active relational Foreign Keys).*

### Step 4: Environment Configurations (`.env`)
1. Create a `.env` file under the `/backend` folder (or copy and fill `/backend/.env` which is pre-created for you).
2. Fill out your details:
   ```env
   PORT=3000
   DB_HOST=127.0.0.1
   DB_USER=root
   DB_PASSWORD=your_mysql_root_password
   DB_NAME=ecotrack_db
   JWT_SECRET=any_complicated_alphanumeric_key_here
   ```

### Step 5: Start the Application!
1. Start the server from the `backend/` directory:
   ```bash
   npm start
   ```
2. Open your browser and navigate to:
   ```text
   http://localhost:3000
   ```
3. Register your account and test out the interactive sliders, statistics cards, dynamically updating graphs, and eco recommendations!

---

## 🛡️ Sandbox Resilient Mode (Zero-Config Preview)

To ensure this app is fully runnable **instantly with zero configuration inside online sandbox previews** like Google AI Studio, a transparent **fallback** is automatically incorporated inside `/backend/db.js`:
* If your local MySQL database is offline, or if default placeholder values are left in the environment secrets, the server automatically outputs:
  ```text
  [EcoTrack DB] MySQL failed to connect. Falling back to Simulated JSON Database.
  ```
* In Sandbox Mode, user details, custom carbon activities, and computed scores are stored inside a local JSON ledger (`/backend/mock_database.json`) automatically generated on the node container.
* This allows the preview in the iframe to remain **100% interactive, allowing signup, logins, emissions forms, Chart.js updates, and dynamic suggestions to work out of the box** without needing a live external database instance!
* Code queries use vanilla parameterized matching so when the user brings it locally and inputs their database credentials, it connects and starts querying MySQL automatically without needing further changes!

---

## 📐 Scientific Emission Formulas Used

* **Transport**:
  * Petrol Car usage: `distance (km) × 0.192`
  * Diesel Car usage: `distance (km) × 0.171`
  * Motorbike: `distance (km) × 0.103`
  * Public Bus transit: `distance (km) × 0.089`
* **Electricity Grid**: `electricity_units (kWh) × 0.82`
* **Heating Fuels**:
  * Petrol liters: `volume (L) × 2.31`
  * Diesel liters: `volume (L) × 2.68`
* **Disposable Material Waste**: `discarded_mass (kg) × 0.50`
* **Eco Score**: Daily index grading user footprint on a `10-100` rating line based on total carbon values. Higher carbon outputs systematically decrease the user's score.
