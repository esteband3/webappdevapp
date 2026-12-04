# Smart Children: what's left to do

Based on `context/Project Description (1).pdf`. Last updated December 4, 2026.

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
- [ ] Replace any real passwords in `Dump20261202.sql` before committing it
- [ ] Decide how to load `TestData.xlsx` (on hold). The file must not be changed. It has no emails, usernames or passwords, and 7 names are misspelled

## 4. Move the pages from browser storage to MySQL

Every read and change needs a server-side role check and input validation.

### Admin
- [ ] Account requests: submit, approve and reject
- [ ] Add a user, with a generated username and temporary password, and email them to the user (new users can't log in until this is done)
- [ ] View, search and edit users (email, phone and address only)
- [ ] Archive and restore users
- [ ] Block removing a primary caretaker who still has enrolled children
- [ ] Add a form to request account removal (the queue only has sample data)
- [ ] Ask "Are you sure you want to remove...?" when approving a removal

### Staff
- [ ] Child requests: approve and reject adding or removing a child
- [ ] Check that a removal request came from the child's primary caretaker
- [ ] Search and view children (first name, last name, date of birth)
- [ ] Record drop-off and pick-up, checking on the server that the caretaker is authorized
- [ ] View attendance by child and by day
- [ ] Add **and update** payment records (updating is missing)

### Caretaker
- [x] Form to request adding a child, including other caretakers
- [ ] Save child requests to MySQL instead of the browser
- [ ] Request to remove a child
- [ ] Search and view only children they are the primary caretaker for
- [ ] Add, view and remove other caretakers
- [ ] View payment history
- [ ] Pay by card, with a simulated third-party check and rejection of expired cards
- [ ] Allow paying more than one bill's balance, as the test data does

### Cleanup
- [ ] Delete the `src/utils/*Storage.js` files and `ClientSession.jsx` once nothing uses them
- [ ] Delete `src/components/Layout.jsx` (unused)

## 5. Validation

- [ ] Phone: exactly 10 digits, not starting with 0, on every form
- [ ] Names: at least two alphabetic characters
- [ ] Email and dates checked on every form
- [ ] Child's age is two to five when admitted (five children in the test data are still 1)

## 6. Security

- [x] Password hashing, emailed codes, sessions that expire
- [x] Server-side role checks on the admin, staff and caretaker areas
- [x] AES-256 encryption helper
- [ ] Encrypt emails, phone numbers, addresses and birth dates as each page moves to MySQL
- [x] Set up a real email account (`SMTP_URL` and `MAIL_FROM`)
- [ ] HTTPS between the browser and server
- [ ] Be ready to show two protections: SQL injection (parameterized queries) and broken access control (role checks)

## 7. Before turning it in

- [ ] Test each role from start to finish, with several users logged in at once
- [ ] Check that one caretaker can't open another family's child by changing the URL
- [ ] Every action shows a confirmation message
- [ ] Fix the 26 existing lint errors (`npm run lint`)
- [ ] Change the page title from "Create Next App"
- [ ] Write setup steps in `README.md`
- [ ] Commit and push the remaining work

## 8. Bonus, if there's time

- [ ] Groups by age, with a name and size limit (10%)
- [ ] Photos for every child and caretaker (5%)
- [ ] Medication (5%)
