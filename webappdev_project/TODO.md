# Smart Children: what's left to do

Based on `context/Project Description (1).pdf`. Last updated December 7, 2026 (after the instructor's test data instructions were added to `context/`).

Section 4 is done. It was built one feature at a time (child requests, children and caretakers, attendance, payments, cleanup), and each was checked in a browser as staff, as a caretaker and as a caretaker from another family before the next started. The checks used throwaway accounts, which were deleted afterwards. Still open: the team decisions in section 3 (above all the test data), the checks with real logins in sections 2 and 7, and the bonus features.

## 1. Get the database running

- [x] Install MySQL:
  ```bash
  cd ~/.cache/yay/mysql80
  sudo pacman -U {libmysqlclient80,mysql-clients80,mysql80}-8.0.46-1-x86_64.pkg.tar.zst
  ```
- [x] Initialize and start it (first time only):
  ```bash
  sudo chown mysql:mysql /var/lib/mysql
  sudo mysqld --initialize-insecure --user=mysql --basedir=/usr --datadir=/var/lib/mysql
  sudo systemctl enable --now mysqld
  ```
- [x] Create the database and user (`appdev` matches `DB_PASSWORD` in `.env.local`):
  ```bash
  mysql -u root <<'SQL'
  CREATE DATABASE smartchildren_v2;
  CREATE USER 'app'@'localhost' IDENTIFIED BY 'appdev';
  GRANT ALL PRIVILEGES ON smartchildren_v2.* TO 'app'@'localhost';
  ALTER USER 'root'@'localhost' IDENTIFIED BY 'rootdev';
  SQL
  ```
- [x] Load the new schema from the project folder:
  ```bash
  mysql -u app -pappdev smartchildren_v2 < "database schema/schema_v2.sql"
  ```
- [x] Fill in `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`, then run `npm run create-admin`
- [ ] Remove `ADMIN_PASSWORD` from `.env.local` afterwards

## 2. Test login

Tested on MySQL with a temporary caretaker account, including wrong passwords, wrong codes and expired sessions. Still to do with the real admin account:

- [ ] Log in as admin with `npm run dev` (the security code prints in that terminal)
- [ ] Get sent to change the temporary password, and log in with the new one
- [ ] Try a wrong password, a wrong code and an expired code
- [ ] Check that an admin can't open `/staff` or `/caretaker`
- [ ] Log out, and check that `/admin` goes back to login

## 3. Decide with the team

- [ ] Approve `schema_v2.sql` (IDs instead of names, balances that carry over)
- [ ] Confirm names can stay unencrypted so they are searchable
- [ ] Update the UML to match the new schema
- [ ] Share `DATA_KEY` privately with anyone using the same database, and back it up
- [ ] `Dump20261202.sql` is already committed (in `613cc02`). Check its `login_credentials` and queue tables for real passwords, names or emails; if there are any, they must be removed from the git history too, not only from the file
- [x] How to load `TestData.xlsx`: answered by `context/Test Data - Additional Information.pdf`. Type it in through the app (no import script), use our own email for every user, let the app generate usernames and passwords, and load nothing else. See section 3a
- [ ] Decide whether "other caretakers" must already be registered users. Today a primary caretaker can add anyone; staff are warned on the request when a listed caretaker is not registered
- [ ] Ask the instructor about the four children who are under two (below)

## 3a. Load the test data before the demo (25% of the demo mark)

Rules from the instructor: enter the data through the program, use our own email for every user, keep a list of every username and password, and have no other data in the database.

- [x] The app accepts the same email for every user (people are told apart by name)
- [x] Staff can record attendance for a past date and time
- [x] Staff can enter what was already paid and when on a payment record
- [ ] Start from an empty database: reload `schema_v2.sql` into a new database, or at least remove the leftover test caretaker, then create the admin
- [ ] As admin, add the 10 staff and 32 caretakers. Each one emails a username and temporary password to our address. Keep the list
- [ ] Log in as each user once to change the temporary password, and write the new one down
- [ ] As each primary caretaker (24 of them), request their children (33 in total) with the other caretakers; as staff, approve
- [ ] As staff, enter the 284 attendance rows (November 1 to 11) with their dates and times
- [ ] As staff, enter the 159 payment rows with their paid dates and amounts
- [ ] Addresses: the form wants street, city, two-letter state and ZIP. Three caretakers (the Richardsons) have no state in the file; it is Seattle, so WA

Mistakes in the test data, found by checking it against the app's rules. The app refuses each of these, which is the point of entering the data by hand; decide the correction as a team (the file itself must not be changed):

- Children sheet: Camila Garcia's other caretaker is "Satiago Garcia" (the caretaker is Santiago), and Juliana Lorenzo's primary caretaker is "Beatric Lorenzo" (the caretaker is Beatrice)
- Attendance sheet: 12 rows are for "Juliyan Yu" (the child is Julian Yu)
- Payment sheet: "Julian Marcoa" (Julian Marcos), "Juliyan Yu" (Julian Yu), "Elaenor Davis" (Eleanor Davis) and "Judy Smothson" (Judy Smithson), 5 rows each
- Consequence of the first one: 2 pick-ups of Camila Garcia by Santiago Garcia are refused unless he is added under the right name
- Four children are under two on December 7, 2026, so admission is refused: Juliet Johnson (turns two December 8), Juliana Lorenzo (December 9), Alex Marcos (December 17) and Akalya Kapoor (December 29). All four have attendance and payments in the file
- Everything else passes: every phone number and name is valid, every other attendance row is by an authorized caretaker in a possible order, and every balance in the payment sheet equals the running balance the app shows

## 4. Move the pages from browser storage to MySQL

Every read and change has a server-side role check and input validation.

### Admin
- [x] Account requests: submit, approve and reject
- [x] Add a user, with a generated username and temporary password, and email them to the user
- [x] View, search and edit users (email, phone and address only)
- [x] Archive and restore users
- [x] Block removing a primary caretaker who still has enrolled children
- [x] Add a form to request account removal
- [x] Ask "Are you sure you want to remove...?" when approving a removal

### Staff
- [x] Child requests: approve and reject adding or removing a child
- [x] Check that a removal request came from the child's primary caretaker
- [x] Search and view children (first name, last name, date of birth)
- [x] Record drop-off and pick-up, checking on the server that the caretaker is authorized
- [x] View attendance by child and by day
- [x] View payment records for a child
- [x] Add and update payment records (due date and amount, and what was paid and when)

### Caretaker
- [x] Form to request adding a child, including other caretakers
- [x] Save child requests to MySQL instead of the browser
- [x] Request to remove a child
- [x] Search and view only children they are the primary caretaker for
- [x] Add, view and remove other caretakers
- [x] View another caretaker's profile only if this caretaker added them
- [x] View payment history
- [x] Pay by card (name, 16 digits, expiration date, security code), with a simulated third-party check and rejection of expired cards
- [x] Allow paying more than one bill's balance, as the test data does

### Structure (MVC)
- [x] New code keeps the three apart: pages and components are the views, `src/actions` are the controllers, `src/lib` holds the models (all SQL)
- [ ] The older `src/actions/admin.js`, `account.js` and `auth.js` still run SQL themselves. Move it into the models
- [ ] Decide whether the folders should be literally named models, views and controllers

### Cleanup
- [x] Delete the `src/utils/*Storage.js` files and `ClientSession.jsx`
- [x] Delete `src/components/Layout.jsx` (unused)

## 5. Validation

- [x] Phone: exactly 10 digits, not starting with 0, on every form
- [x] Names: at least two alphabetic characters
- [x] Email and dates checked on every form
- [x] Child's age is two to five when admitted, checked when the caretaker asks and again when staff approve

## 6. Security

- [x] Password hashing, emailed codes, sessions that expire
- [x] Server-side role checks on the admin, staff and caretaker areas
- [x] AES-256 encryption helper
- [x] Encrypt emails, phone numbers, addresses and birth dates as each page moves to MySQL
- [x] Set up a real email account (`SMTP_URL` and `MAIL_FROM`)
- [x] HTTPS between the browser and server: `npm run start:https` (tested with a throwaway certificate)
- [ ] Create the certificate on the demo machine (see "HTTPS" in `README.md`) and try a full login over HTTPS
- [ ] Be ready to show two protections: SQL injection (parameterized queries) and broken access control (role checks). `README.md` lists what to show

## 7. Before turning it in

- [ ] Test each role from start to finish, with several users logged in at once
- [ ] Check that one caretaker can't open another family's child by changing the URL
- [ ] Every action shows a confirmation message (the staff and caretaker pages do; check the admin pages once more)
- [x] Fix the lint errors (`npm run lint` is clean)
- [x] Change the page title from "Create Next App"
- [x] Write setup steps in `README.md`
- [ ] Commit and push the remaining work

## 8. Bonus, if there's time

Nothing in `schema_v2.sql` supports these yet, so each needs new tables or columns.

- [ ] Groups by age, with a name and size limit (10%)
- [ ] Photos for every child and caretaker (5%)
- [ ] Medication (5%)
