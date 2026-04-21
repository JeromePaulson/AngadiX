# AngadiX POS

A fast, reliable Point of Sale system for shopkeepers.

## Tech Stack

- **Frontend**: Next.js 15 (App Router) + Tailwind CSS v4
- **Backend**: Node.js + Express.js + TypeScript
- **Database**: PostgreSQL 16
- **Architecture**: REST API (API-first design)

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- npm 10+

### 1. Start the Database

```bash
docker-compose up -d
```

This starts PostgreSQL on port `5432` and pgAdmin on port `5050`.

### 2. Setup the Server

```bash
cd server
cp .env.example .env
npm install
npm run migrate
npm run dev
```

Server starts on `http://localhost:5000`

### 3. Setup the Client

```bash
cd client
npm install
npm run dev
```

Client starts on `http://localhost:3000`

## Project Structure

```
AngadiX/
├── client/          # Next.js frontend
├── server/          # Express.js API
├── docker-compose.yml
└── README.md
```

## License

Private — All rights reserved.
