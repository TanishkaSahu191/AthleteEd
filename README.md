# AthleteEd

Sports Academy & Academic Boarding School Management Platform (Next.js + Express + MongoDB).

## Overview
AthleteEd integrates unified athletic-academic scheduling, role-based portals (`admin`, `coach`, `student`, `parent`, `medical`), athlete telemetry tracking, admissions pipelines, medical clearance monitoring, and fee invoicing.

## Prerequisites
- Node.js 18+ (tested with Node 24)
- MongoDB Atlas cluster or local MongoDB Community Server

## Database & Environment Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/TanishkaSahu191/AthleteEd.git
   cd AthleteEd
   ```

2. **Install dependencies**
   ```bash
   cd server
   npm install
   cd ../client
   npm install
   ```

3. **Configure environment variables**
   Copy the example env file and set your `MONGODB_URI` and `JWT_SECRET`:
   ```bash
   cd ../server
   cp .env.example .env
   ```
   Edit `server/.env`:
   - `MONGODB_URI`: MongoDB Atlas `mongodb+srv://...` URI or local `mongodb://127.0.0.1:27017/athleteed`
   - `JWT_SECRET`: Strong random secret string
   - `NODE_ENV`: `development` (allows local JSON fallback if DB is down) or `production` (exits immediately if MongoDB fails to connect)

4. **Migrate existing local JSON data into MongoDB**
   With `MONGODB_URI` configured in `server/.env` and accessible:
   ```bash
   cd server
   npm run migrate
   ```
   To replace existing records cleanly during migration:
   ```bash
   node scripts/migrateJsonToMongo.js --drop
   ```
   *(For local development JSON fallback without MongoDB, `npm run seed` initializes `server/data/store/*.json`.)*

## Running the App

1. **Start the Express API (`http://localhost:5001`)**
   ```bash
   cd server
   npm start
   ```

2. **Start the Next.js Frontend (`http://localhost:3001`)**
   ```bash
   cd client
   npm run dev
   ```

3. **Verify Database Health**
   Check `http://localhost:5001/api/v1/health`:
   - **HTTP `200`** with `"databaseConnected": true` and `"storageEngine": "MongoDB (Mongoose)"` when MongoDB is connected.
   - **HTTP `503`** with `"databaseConnected": false` when MongoDB is disconnected (dev fallback mode).

## Running Backend Tests
```bash
cd server
npm test
```

## Contributing
Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License
[MIT](LICENSE)
