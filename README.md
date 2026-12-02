# AutoNest Motors

A full-stack web app for a used-car trading business. Visitors can browse inspected cars, request a test drive, submit a **sell / trade-in quote**, and contact the team. Everything is saved through a REST API into a database.

**Live frontend:** https://autonextmotors.netlify.app

## Features

- Browse featured cars with filters (All / Hatchback / Sedan / SUV)
- Request a test drive for any car
- Sell or trade-in quote form
- Contact form
- Server-side validation (phone, email, year, required fields)
- Responsive layout with a mobile menu
- Cars are auto-seeded into the database on first run

## Tech Stack

| Layer    | Technology                                   |
|----------|----------------------------------------------|
| Frontend | HTML, CSS, vanilla JavaScript (`fetch` API)  |
| Backend  | Node.js, Express                             |
| Database | SQLite (via `better-sqlite3`)                |

## Project Structure

```
autonest-motors/
├── frontend/
│   ├── index.html     # page markup
│   ├── style.css      # styling
│   ├── app.js         # API calls and UI logic
│   └── config.js      # API base URL setting
├── backend/
│   ├── server.js      # Express app and routes
│   ├── db.js          # SQLite schema
│   ├── seed.js        # sample car data
│   ├── package.json
│   └── .env.example
└── README.md
```

## How to Run

**Requirements:** Node.js 18 or newer.

```bash
git clone <this-repo-url>
cd autonest-motors/backend
npm install
npm start
```

Open **http://localhost:5000**. The Express server serves both the API and the frontend, so no second step is needed.

Optional: copy `.env.example` to `.env` to change the port or CORS origin.

## API Reference

Base path: `/api`

| Method | Endpoint          | Description                                  |
|--------|-------------------|----------------------------------------------|
| GET    | `/health`         | Health check                                 |
| GET    | `/cars`           | List cars. Optional `?type=Hatchback\|Sedan\|SUV` |
| GET    | `/cars/:id`       | Get one car                                  |
| POST   | `/quotes`         | Submit sell/trade quote                      |
| POST   | `/messages`       | Submit contact message                       |
| POST   | `/test-drives`    | Request a test drive                         |

Example:

```bash
curl -X POST http://localhost:5000/api/quotes \
  -H "Content-Type: application/json" \
  -d '{"name":"Ravi","phone":"9876543210","car":"Maruti Swift","year":2018,"action":"sell"}'
```

## Deployment

- **Backend:** deploy the `backend/` folder to a Node host such as Render or Railway (start command: `npm start`). Note that SQLite data is stored in a local file, so use a persistent disk on the host.
- **Frontend:** the `frontend/` folder works on Netlify. Edit `frontend/config.js` and set `window.API_BASE` to your deployed backend URL, and set `CORS_ORIGIN` on the backend to your Netlify URL.

## Author

Built by the repository owner as an assessment project.
