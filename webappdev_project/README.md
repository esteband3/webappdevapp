# Smart Children

A childcare management web app for CS 5336/7336 (Fall 2026). Administrators manage accounts, staff admit children and record attendance and payments, and primary caretakers manage their own children and pay by card.

Built with Next.js (App Router), React and MySQL 8. See `TODO.md` for what is left and `context/` for the project description, the UML and the test data.

## Setup

You need Node.js 20.12 or newer and MySQL 8.0.16 or newer.

1. Install the packages:
   ```bash
   npm install
   ```
2. Create an empty database and a user for the app:
   ```sql
   CREATE DATABASE smartchildren_v2;
   CREATE USER 'app'@'localhost' IDENTIFIED BY 'choose-a-password';
   GRANT ALL PRIVILEGES ON smartchildren_v2.* TO 'app'@'localhost';
   ```
3. Load the schema:
   ```bash
   mysql -u app -p smartchildren_v2 < "database schema/schema_v2.sql"
   ```
4. Copy `.env.example` to `.env.local` and fill it in:
   - `DB_*`: the database from step 2.
   - `DATA_KEY`: create one with `openssl rand -base64 32`. It encrypts the personal data, so everyone who shares a database needs the same key, and losing it makes the data unreadable.
   - `SMTP_URL` and `MAIL_FROM`: the email account that sends security codes and new account details.
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: for the next step.
5. Create the predefined administrator, then delete `ADMIN_PASSWORD` from `.env.local`:
   ```bash
   npm run create-admin
   ```
6. Start the app and open http://localhost:3000:
   ```bash
   npm run dev
   ```

Log in as `admin`. You are asked for the security code that was emailed to `ADMIN_EMAIL`, and then to choose a new password. If `SMTP_URL` is empty in development, the code is printed in the terminal instead. New accounts cannot be created without `SMTP_URL`, because temporary passwords are only ever emailed.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run dev:https` | Development server on https://localhost:3000 with a generated certificate |
| `npm run build` | Production build |
| `npm run start` | Serves the build over HTTP |
| `npm run start:https` | Serves the build over HTTPS on https://localhost:3443 |
| `npm run lint` | Checks the code |
| `npm run create-admin` | Creates the administrator account |
| `npm run load-test-data` | Loads `context/TestData.xlsx` through the app's models. Add `-- --check` to only check the file |

## HTTPS

`npm run start:https` runs `server.mjs`, which serves the production build over TLS so that everything between the browser and the server is encrypted. It needs a key and a certificate. For a demonstration, create a self-signed pair:

```bash
mkdir -p certificates
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost" -keyout certificates/key.pem -out certificates/cert.pem
npm run build
npm run start:https
```

The browser warns about a self-signed certificate; accept it to continue. To use other files or another port, set `TLS_KEY_FILE`, `TLS_CERT_FILE` and `PORT` in `.env.local`. The `certificates` folder is not committed.

## How the code is organized (MVC)

| Part | Where | What it does |
| --- | --- | --- |
| Model | `src/models` | All SQL and the rules about the data: `users.js`, `children.js`, `caretakers.js`, `attendance.js`, `payments.js`, `login.js` |
| View | `src/views`, `src/app` | `src/views` holds the shared components. `src/app` holds the pages; Next.js requires that folder name because it defines the URLs. Views only show data and call controllers |
| Controller | `src/controllers` | Server actions. Each one checks the role, cleans and validates the input, calls a model and returns a message |

Shared helpers stay in `src/lib`: `db.js` (the connection, with parameterized queries), `session.js` (sessions and role checks), `crypto.js` (AES-256-GCM and password hashing), `validation.js` (input checks shared with the forms), `mail.js`, and `paymentProcessor.js` (the simulated card processor). Also: `src/proxy.js` (sends visitors without a session to the login page) and `database schema/schema_v2.sql`.

The older controllers (`src/controllers/admin.js`, `account.js`, `auth.js`) still contain SQL; see `TODO.md`.

## Roles

- **Administrator** (`/admin`): reviews account requests, adds, edits, archives and restores users.
- **Staff** (`/staff`): reviews requests to admit or remove a child, searches children, records drop-off and pick-up (now, or for a past date and time), and adds or updates payment records, including payments that were already made.
- **Caretaker** (`/caretaker`): asks to admit or remove a child, manages the other caretakers of their own children, and views attendance and payments and pays by card. A caretaker only ever sees children they are the primary caretaker for.

## Loading the test data

The instructor's rules are in `context/Test Data - Additional Information.pdf`: enter `context/TestData.xlsx` through the app, starting from an empty database, with our own email address for every user. The app allows many users to share one email and tells people apart by name. `npm run load-test-data` does this with the same models and validation the pages use; it needs `TEST_DATA_EMAIL` in `.env.local`, emails every new account's login details there, and can be run again safely. `TODO.md` lists the mistakes in the data and what is still not loaded.

## Card payments

Payments go through a simulated processor. Any 16-digit card number is approved, except:

| Card number ends in | Result |
| --- | --- |
| `0002` | Declined: insufficient funds |
| `0119` | Declined by the bank |

Expired cards are rejected. Card numbers are never stored; only the last four digits and the processor's reference are kept, and declined attempts are recorded too. A payment can be less or more than a bill; the difference carries over to the child's next bill.

## Security

- **Passwords** are hashed with scrypt and never shown; temporary ones are emailed and must be changed at first login.
- **Two-factor login**: a four-digit code is emailed and expires after 10 minutes.
- **Sessions** are random tokens in an HttpOnly cookie, stored hashed, and expire after 2 hours. Each role has its own cookie, so one browser can be signed in as an administrator, a staff member and a caretaker at once, each in its own tab. Logging out of one leaves the others signed in. Two users with the same role need separate browsers or a private window.
- **Role-based access control**: every page, query and server action checks the role on the server (`requireRole`).
- **Encryption at rest**: emails, phone numbers, addresses and dates of birth are stored with AES-256-GCM.
- **Encryption in transit**: HTTPS, as described above.
- **Input validation** runs on the server for every form; the same checks run in the browser for quicker feedback.

Protections to demonstrate:

- **SQL injection**: every query passes values as parameters (`query(sql, params)` in `src/lib/db.js`), never inside the SQL text. Try searching children for `' OR 1=1 -- `: it finds nothing.
- **Broken access control**: log in as a caretaker and open `/staff` or `/admin` (you are sent back), or open another family's child at `/caretaker/children/<id>` (you get "Child not found"). The same checks run inside the server actions, so a hand-made request is refused too.
- **Cross-site scripting**: React escapes everything it displays, and no page inserts raw HTML.
- **Cross-site request forgery**: changes are only made by server actions, which accept same-origin POST requests, and the session cookie is `SameSite=Lax`.
