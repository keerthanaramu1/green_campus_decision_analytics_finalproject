# 🌿 GreenCampus Decision Analytics Platform

A full-stack MERN (MongoDB, Express, React, Node.js) web application for monitoring and improving campus sustainability through data-driven decision analytics.

---

## 🚀 Features

- **Dashboard** — Real-time green score gauge, sustainability KPIs, and overview cards
- **Energy Management** — Track consumption, solar generation, carbon emissions per building
- **Waste Management** — Monitor recycling, composting, and diversion rates by category
- **Water Management** — Record consumption, rainwater harvesting, and recycled water
- **Transport Analytics** — Analyze campus mobility patterns and modal emissions
- **Analytics Hub** — Combined charts with tabbed views across all categories
- **Decision Recommendations** — Prioritized, actionable sustainability recommendations
- **Authentication** — JWT-based login/register with role-based access (admin/analyst/viewer)

---

## 🛠 Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18, React Router v6, Recharts             |
| Backend   | Node.js, Express.js                             |
| Database  | MongoDB, Mongoose ODM                           |
| Auth      | JWT (JSON Web Tokens), bcryptjs                 |
| Styling   | Custom CSS with CSS variables (no UI framework) |

---

## 📁 Project Structure

```
green-campus/
├── server/
│   ├── index.js               # Express app entry point
│   ├── middleware/
│   │   └── auth.js            # JWT auth middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Energy.js
│   │   ├── Waste.js
│   │   ├── Water.js
│   │   └── Transport.js
│   └── routes/
│       ├── auth.js
│       ├── energy.js
│       ├── waste.js
│       ├── water.js
│       ├── transport.js
│       ├── dashboard.js
│       └── recommendations.js
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js
│       ├── index.js
│       ├── index.css
│       ├── context/
│       │   └── AuthContext.js
│       ├── components/
│       │   └── layout/
│       │       ├── Layout.js
│       │       └── Layout.css
│       └── pages/
│           ├── Login.js / Auth.css
│           ├── Register.js
│           ├── Dashboard.js / Dashboard.css
│           ├── EnergyPage.js
│           ├── WastePage.js
│           ├── WaterPage.js
│           ├── TransportPage.js
│           ├── AnalyticsPage.js / Analytics.css
│           ├── RecommendationsPage.js / Recommendations.css
│           └── DataPage.css
├── package.json
├── .env.example
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm

### 1. Clone / Extract the project
```bash
cd green-campus
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/green_campus
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

### 3. Install all dependencies
```bash
npm run install-all
```

### 4. Run in development mode
```bash
npm run dev
```
This starts both the Express server (port 5000) and React dev server (port 3000) concurrently.

### 5. Access the app
Open [http://localhost:3000](http://localhost:3000)

---

## 🔐 Default Demo Access

Register a new account or use any credentials you create at `/register`.

Roles available:
- `admin` — Full access
- `analyst` — Can add/view data
- `viewer` — Read-only

---

## 📡 API Endpoints

### Auth
| Method | Endpoint             | Description         |
|--------|----------------------|---------------------|
| POST   | /api/auth/register   | Register new user   |
| POST   | /api/auth/login      | Login               |
| GET    | /api/auth/me         | Get current user    |

### Energy
| Method | Endpoint                  | Description           |
|--------|---------------------------|-----------------------|
| GET    | /api/energy               | Get all records       |
| POST   | /api/energy               | Create record         |
| GET    | /api/energy/analytics     | Monthly aggregates    |
| DELETE | /api/energy/:id           | Delete record         |

### Waste, Water, Transport
Same CRUD + `/analytics` pattern as Energy.

### Dashboard
| Method | Endpoint               | Description          |
|--------|------------------------|----------------------|
| GET    | /api/dashboard/summary | Full year KPI summary |

### Recommendations
| Method | Endpoint                        | Description                      |
|--------|---------------------------------|----------------------------------|
| GET    | /api/recommendations            | All recommendations               |
| GET    | /api/recommendations?category=X | Filter by energy/waste/water/transport |

---

## 🏗 Production Build

```bash
npm run build
NODE_ENV=production npm start
```

This serves the React build from Express on port 5000.

---

## 🌱 Green Score Formula

The Green Score (0–100) is computed from:
- **35%** — Renewable energy share
- **25%** — Waste diversion (recycling + composting) rate
- **20%** — Water recovery rate
- **20%** — Carbon footprint reduction

---

## 📄 License

MIT License — Free to use and modify for educational and institutional purposes.
