# Notes — End of Day Explanation

## The one thing I need to be able to say without notes

> When I click **Save Instrument**, the app collects the form data, turns it
> into a JSON object, and adds it to the list on the screen. In a real YMU
> app, the client would send that data to an API. The server would receive
> it, validate it, and save it into a database table. Each instrument would
> be one record in that table.

## Where that happens in this code

- **"Collects the form data"** → `handleAddFormSubmit()` in `script.js`
  reads each input field's value (`document.getElementById('fSchool').value`,
  etc.).
- **"Turns it into a JSON object"** → those values are combined into
  `formValues` / `newRecord`, a plain JavaScript object — which is exactly
  what JSON looks like once it's loaded into a program.
- **"Adds it to the list on the screen"** → `instruments.unshift(newRecord)`
  puts it at the top of the in-memory array, then `render()` redraws the
  table so it shows up immediately.
- **"In a real app, the client would send that data to an API"** → instead
  of just calling `render()`, the code would call something like
  `fetch('/api/instruments', { method: 'POST', body: JSON.stringify(newRecord) })`.
- **"The server would receive it, validate it, and save it into a database
  table"** → that's backend code this project doesn't have. It would check
  the data is well-formed and then run something like
  `INSERT INTO instruments (...) VALUES (...)`.
- **"Each instrument would be one record in that table"** → same idea as
  one object in `instruments.json`, just stored as one row in a real
  database instead of one entry in a file.

## Quick answers I should be ready to give

**What does the app do?**
Shows a table of fake YMU instruments, lets me search/filter/sort them, and
lets me add new fake ones through a form — all running entirely in the
browser.

**What JSON data does it use?**
`data/instruments.json` — a list of objects, each with school, instrument,
instrument class, condition, serial number, location, and comment.

**Which part is the client?**
All of it, in this project: `index.html`, `style.css`, and `script.js` —
the code that runs in the browser.

**What would be the server in a real app?**
A backend program (Node, Python, etc.) that sits between the client and the
database, receiving requests, checking them, and deciding what to do.

**What would be the database in a real app?**
A real database like PostgreSQL, with an `instruments` table — one row per
instrument, instead of one JSON object per instrument.

**What would an API do in a real version?**
Act as the messenger and rulebook between client and server — the client
asks for or sends JSON through defined endpoints (like `GET /api/instruments`
or `POST /api/instruments`), and the server responds.

**Why shouldn't `.env` files go on GitHub?**
Because they hold real secrets (API keys, passwords). If committed, anyone
who can see the repo can see and misuse those secrets, and they're hard to
fully remove once pushed. That's why only `.env.example` (fake values) is
included here.

## Things I'd do differently in a real version

- Add real form validation (e.g. reject empty serial numbers, warn on
  duplicates) instead of trusting whatever is typed.
- Replace the static JSON file with real API calls (`fetch` to a backend).
- Add authentication so only authorized staff can add/edit records.
- Add a way to edit or delete existing records, not just add new ones.
- Persist changes for real (right now, refreshing the page resets the list
  back to `data/instruments.json`).
