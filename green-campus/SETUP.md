# Quick Setup Guide (Windows)

## Prerequisites
- Node.js v18+ → https://nodejs.org
- MongoDB → https://www.mongodb.com/try/download/community

---

## Step 1 — Copy the .env file
In the green-campus folder, rename `.env.example` to `.env`
Or create a new file called `.env` with this content:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/green_campus
JWT_SECRET=greencampus_secret_change_this
NODE_ENV=development
```

---

## Step 2 — Install dependencies
Open PowerShell in the green-campus folder and run:
```
npm run install-all
```

---

## Step 3 — Start MongoDB (open a NEW PowerShell window)
```
mkdir C:\data\db
mongod --dbpath "C:\data\db"
```
Keep this window open.

---

## Step 4 — Start the app (in original PowerShell window)
```
npm run dev
```
Wait for:
- ✅ MongoDB Connected
- 🚀 Server running on port 5000

---

## Step 5 — Open browser
Go to: http://localhost:3000

Register a new account and start using the app!

---

## Optional — Load demo data
```
npm run seed
```
This creates an admin account: admin@campus.edu / admin123

---

## Troubleshooting

**Server error on register** → Make sure mongod is running in a separate window

**Port already in use** → Another app is using port 3000 or 5000. Restart your computer and try again.

**npm not found** → Install Node.js from nodejs.org first
