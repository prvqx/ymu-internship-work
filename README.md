# YMU Instrument Check-In Mini App

A Day 3 practice project. It's a small front-end-only app that shows a fake
inventory of YMU instruments, lets you filter and sort them, and lets you
add new (fake) records through a form. **No real YMU data or API keys are
used anywhere in this project.**

## What the app does

- Loads a list of fake instruments from `data/instruments.json` and shows
  them in a scrollable, sticky-header table (built to comfortably handle a
  large number of records).
- Each instrument has: **school, instrument, instrument class, condition,
  serial number, location,** and a **comment**.
- A **+ Add Record** button opens a form to create a new fake instrument.
  The new record is added to the on-screen list immediately.
- A **search box** filters by any text field (school, instrument, serial, etc).
- A **condition filter** narrows the list to just Good / Fair / Broken / Missing.
- A **sort control** re-orders the list:
  - Condition: worst → best (Missing → Broken → Fair → Good)
  - Condition: best → worst (Good → Fair → Broken → Missing)
  - Instrument class, alphabetically (Brass, Percussion, Strings, Woodwind…)
  - School, alphabetically
- A collapsible **"View underlying JSON data"** panel shows the exact JSON
  currently being displayed, so you can see how the data is actually shaped.

## How to run it

Because the app loads `data/instruments.json` with `fetch()`, it works best
served by a simple local server rather than opened directly as a file:

```bash
# from inside the project folder
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

If you do open `index.html` directly and the fetch is blocked by the browser,
the app falls back to a small built-in sample list so it still works — this
is explained in a comment in `script.js`.

## What JSON data it uses

All instrument records live in [`data/instruments.json`](data/instruments.json).
Each record looks like this:

```json
{
  "id": 1,
  "school": "Northgate Middle School",
  "instrument": "Trumpet",
  "instrumentClass": "Brass",
  "condition": "Good",
  "serialNumber": "YMU-1001-A001",
  "location": "Band Room Storage A",
  "comment": "No issues reported."
}
```

The app reads this file once when it loads, keeps it in memory as a
JavaScript array, and re-renders the table whenever you search, filter,
sort, or add a record. Adding a record does **not** write back to the JSON
file — it only updates what's in the browser's memory for that session.

## Client, server, and database — mapped to this project

| Concept | In this mini app | In a real YMU app |
|---|---|---|
| **Client** | Everything in this repo: `index.html`, `style.css`, `script.js`. This is what runs in your browser. | The same kind of front-end code, likely built with a framework, still running in the user's browser or mobile app. |
| **Server** | Doesn't exist here — there's nothing to receive or validate data. | A backend service (e.g. Node/Express, Python/Flask, etc.) that receives requests from the client, checks that the data is valid, and applies business rules. |
| **Database** | `data/instruments.json` — a static file, not a real database. | A real database (e.g. PostgreSQL, MySQL) with an `instruments` table. Each instrument would be one row/record in that table instead of one object in a JSON file. |
| **API** | Not used — the client just `fetch()`es a static JSON file. | An API (e.g. `POST /api/instruments`, `GET /api/instruments`) would be the contract between client and server: the client sends/requests JSON, the server processes it and talks to the database. |

### What an API would do in a real version

The client would send the new-instrument JSON object to an API endpoint
like `POST /api/instruments`. The server behind that endpoint would:
1. Receive the request and parse the JSON body.
2. Validate it (required fields present, condition is one of the allowed
   values, serial number isn't a duplicate, etc.).
3. Save it as a new row in the `instruments` database table.
4. Send back a response (success + the saved record, or an error message).

The client would then update the on-screen list based on that response,
instead of just trusting whatever was typed into the form.

## Why `.env` files should not be uploaded to GitHub

A `.env` file holds real secrets: API keys, database passwords, session
secrets, and other credentials the app needs to run. If a real `.env` file
is committed to GitHub:

- Anyone who can see the repository (including the public, if it's public)
  can see and use those secrets.
- Even if you delete it later, it often stays in the Git history forever
  unless you rewrite history — the secret is already "burned."
- Leaked API keys or database credentials can let strangers rack up costs
  on your account, read/delete real data, or impersonate your app.

That's why this project only includes `.env.example` — a template with
**fake** placeholder values that shows *what kind* of variables the app
would need, without exposing anything real. The real `.env` file (if this
were a real app) would be listed in `.gitignore` and never committed.

## Project files

```
ymu-instrument-checkin/
├── README.md
├── index.html
├── style.css
├── script.js
├── data/
│   └── instruments.json
├── .env.example
└── notes.md
```

## Rules followed

- No real API keys anywhere in this repo.
- No real `.env` file committed (only `.env.example` with fake values).
- No real private YMU data — all schools, names, and serial numbers are
  invented for practice.
