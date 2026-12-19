# CRM

A lead management system for small sales teams: add leads, assign them to employees, plan follow-ups and see how sales are going.

## Features

- **Leads:** name, phone, email, source, deal value and status (New, Follow-up, Interested, Converted, Lost), with search, filters, notes and a history of changes
- **Board:** drag leads from one status to the next
- **Follow-ups:** a list and a calendar, with counts for what is due today or overdue
- **Employees:** assign leads and compare results
- **Dashboard and reports:** charts for leads, sales, sources and employees over any period
- **Excel:** import leads from a spreadsheet and export them again
- **WhatsApp and email:** open a chat from a lead, and send employees a daily email with their follow-ups

## Built with

React, Vite and Tailwind CSS in `client`. Node.js, Express and MongoDB (Mongoose) in `server`.

## Run it on your computer

You need Node.js 22.12 or newer and MongoDB.

1. Start the server:

   ```
   cd server
   npm install
   npm run dev
   ```

2. Start the website in a second terminal:

   ```
   cd client
   npm install
   npm run dev
   ```

3. Open http://localhost:5173.

The server uses the database `crm` on this computer. To change that, or to turn on emails, copy `server/.env.example` to `server/.env` and edit it.

| Command | Folder | What it does |
| --- | --- | --- |
| `npm run dev` | `server`, `client` | Starts it and reloads after each change |
| `npm start` | `server` | Starts the server without reloading |
| `npm run demo-data` | `server` | Fills an empty database with made-up leads and employees |
| `npm run build` | `client` | Builds the website into `client/dist` |
| `npm run lint` | `client` | Checks the code for mistakes |

## Folders

```
client/
  api/              Runs the server code on Vercel
  public/           Logo and browser icon
  src/
    components/
      charts/       Line, bar and donut charts
      dashboard/    Parts of the dashboard
      employees/    Employee form and picker
      follow-ups/   Follow-up list, calendar and reminders
      layout/       Sidebar, page header and logo
      leads/        Lead table, board, forms and import
      ui/           Small parts used everywhere, such as dialogs and fields
    context/        Data shared by the whole app
    hooks/          Shared React hooks
    pages/          One file per page
    services/       Calls to the server
    utils/          Formatting, spreadsheets and WhatsApp links
    constants.js    Statuses, sources and their colours
server/
  src/
    config/         Database and email connections
    controllers/    What each API address does
    middleware/     Error handling and request checks
    models/         Database models
    routes/         The API addresses
    scripts/        Demo data
    services/       Lead import, filters, team figures and reminders
    utils/          Dates and validation
    app.js          The Express app
    server.js       Connects the database and starts the app
```

A request goes through `routes`, then `controllers`, then `services` and `models`.

## Put it online with Vercel

1. Create a free database on MongoDB Atlas and allow access from anywhere (`0.0.0.0/0`), because Vercel has no fixed address.
2. Import this repository in Vercel and set **Root Directory** to `client`.
3. Add the environment variable `MONGODB_URI` with your Atlas connection string, including a database name.
4. Deploy.

The daily reminder emails need a server that is always running, so they do not go out from Vercel.

**There is no login yet.** Anyone with the link to an online copy can see and change everything in it, so use it with demo data only.
