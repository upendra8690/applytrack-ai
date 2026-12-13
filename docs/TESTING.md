# Testing

This file describes how to run the tests, the expected outcome for each of the 12 test areas, and what has actually been run. Results are recorded only when a test or check has really run. Blank result cells are for you to fill in after you run the tests on your own machine.

## 1. Results recorded so far

These checks were run in the build environment on 13 December 2026, with Node.js v22.23.5 and npm 10.9.9.

| Check | Command | Result |
|---|---|---|
| Backend unit tests | `npm test` in `server` (no `TEST_MONGODB_URI` set) | 47 passed, 0 failed |
| Backend area 12 (database connection failure) | Part of the unit run | 3 passed |
| Backend database tests (areas 1 to 11) | `npm test` with `TEST_MONGODB_URI` set | **Not run.** No MongoDB server was available in the build environment. They are skipped with a message when `TEST_MONGODB_URI` is not set. |
| Frontend lint | `npm run lint` in `client` | Passed, with no problems reported |
| Frontend unit tests | `npm test` in `client` | 34 passed, in 4 test files |
| Frontend production build | `npm run build` in `client` | Succeeded |
| Browser walkthrough | Manual checklist in section 4 | **Not run yet** |
| Live deployment checks | Checklist in `docs/DEPLOYMENT.md` | **Not run yet** |

## 2. The 12 test areas

Each area has automated tests. The database tests live in `server/tests/integration/` and run only when `TEST_MONGODB_URI` points to a test database. Area 12 runs without a database.

| # | Area | Automated tests | Expected outcome | Run so far? | Your result |
|---|---|---|---|---|---|
| 1 | User registration | `integration/auth.test.js`: "area 1: registers a user, returns a token, and stores only a bcrypt hash"; "area 1: refuses a second account with the same email, in any letter case (409)". Unit: registration rules in `unit/validators.test.js`. | A new account gets `201` with a token and a user. The database stores a bcrypt hash, never the password. A second registration with the same email, in any letter case, gets `409`. | Unit rules: yes, passed. Database tests: **no**. | |
| 2 | Login with valid credentials | `integration/auth.test.js`: "area 2: logs in with valid credentials and returns a token". Unit: "requires a non-empty password at login". | `200` with a token and a user. | Unit rule: yes, passed. Database test: **no**. | |
| 3 | Login with invalid credentials | `integration/auth.test.js`: "area 3: rejects a wrong password and an unknown email with the same generic 401"; "blocks repeated failed logins with 429, and only counts failures". | A wrong password and an unknown email get the same `401` message. After the failure limit, the next attempt gets `429`. Successful logins do not count toward the limit. | **No.** | |
| 4 | Add a job application | `integration/applications.test.js`: "area 4: adds an application for the signed-in user with the expected defaults"; "area 4: sets the applied date automatically when the status is past Wishlist"; "area 4: ignores an owner value sent by the client". Unit: "rejects a blank company name"; "refuses a javascript: link". | `201`. Defaults apply (Wishlist status, INR currency). A non-Wishlist status sets the applied date. An `owner` sent by the client is ignored. | Unit rules: yes, passed. Database tests: **no**. | |
| 5 | Update an application | `integration/applications.test.js`: "area 5: updates some fields with PATCH and keeps the others"; "area 5: rejects an invalid update with 400 and leaves the record unchanged". Unit: "checks only the fields that were sent on a partial update". | PATCH changes the fields sent and keeps the rest. An invalid update returns `400`, and the stored record does not change. | Unit rule: yes, passed. Database tests: **no**. | |
| 6 | Delete an application | `integration/applications.test.js`: "area 6: deletes an application and also deletes its interviews". | `204`. The application and its interviews are gone. | **No.** | |
| 7 | Search and filter | `integration/applications.test.js`: "area 7: searches company names and job titles, ignoring case"; "area 7: filters by status and location, and treats search text as plain text"; "area 7: sorts by applied date and paginates". Unit: "accepts a valid list query"; "refuses an unknown status, a bad page number and an oversized page". | Search ignores capitals. Filters by status and location work. Symbols in search text are treated as plain text. Sorting and paging return the right records. | Unit rules: yes, passed. Database tests: **no**. | |
| 8 | Dashboard statistics | `integration/dashboard.test.js`: "area 8: shows zero totals and no rates for a new account, never sample numbers"; "area 8: calculates totals, status counts, conversion rates and upcoming interviews from real records"; "area 8: returns weekly and monthly trends that count real applications". Unit: `unit/analytics.test.js` (rates, weekly and monthly buckets, time zones). | A new account sees zeros and no rates. Totals, status counts, rates and upcoming interviews match the records the test creates. Trends count real applications. | Unit calculations: yes, passed. Database tests: **no**. | |
| 9 | Interview management | `integration/interviews.test.js`: "area 9: schedules an interview for an owned application and returns the application summary"; "area 9: lists only upcoming pending interviews when upcoming=true"; "area 9: updates the outcome, then deletes the interview"; "area 9: rejects a missing date and a malformed application id with field errors". | Scheduling for your own application returns `201` with the application summary. `upcoming=true` lists only pending interviews in the future. Outcome changes and deletion work. A missing date or a bad application id returns `400` with field errors. | **No.** | |
| 10 | Access control between users | `integration/access-control.test.js`: "area 10: another user cannot read, change or delete an application (404, not 403)"; "area 10: another user sees none of the owner's applications"; "area 10: another user cannot schedule, change or delete an interview on someone else's application"; "area 10: profiles are private to each account". | Another user gets `404` for an application or an interview, and sees none of the owner's records. Profiles are private. | **No.** | |
| 11 | Invalid API requests | `integration/invalid-requests.test.js`: eight tests, from "area 11: rejects malformed JSON with 400" to "area 11: refuses a javascript: job link". Unit: `unit/api-basics.test.js` (malformed JSON, body over 100 kB, unknown routes, CORS, security headers). | Malformed JSON returns `400`. Bad ids return `400`. Bad registration returns `400` with field errors. Wrong types and bad query values return `400`. No token, or a token signed with another secret, returns `401`. Unknown API routes return a JSON `404`. Unsafe links are refused. | Unit checks: yes, passed. Database tests: **no**. | |
| 12 | Database connection failure | `unit/database-failure.test.js`: "reports a clear error when MongoDB cannot be reached, and never echoes the password"; "reports the database as disconnected from the health check, with status 503"; "answers data requests with a fast 503 instead of waiting for a timeout". | The error message is clear and never shows the password. Health reports `disconnected` with `503`. Data requests get a fast `503` instead of hanging. | **Yes. 3 passed.** | |

The health check is also tested in `integration/auth.test.js`: "health check reports the database as connected (200)". That test needs a database, so it has not run yet.

## 3. How to run the tests

Run these in Windows PowerShell.

### Backend unit tests (no database needed)

```powershell
cd server
npm test
```

Expected: every unit test passes. The six database suites are reported as skipped, with the message "Set TEST_MONGODB_URI to a test database (its name contains "test") to run this suite".

### Backend database tests (areas 1 to 11)

Use a separate test database. The tests delete data, so never point `TEST_MONGODB_URI` at your real database. The server refuses any database whose name does not contain `test`.

```powershell
cd server
$env:TEST_MONGODB_URI = "mongodb+srv://<test-user>:<password>@<cluster-host>/applytrack_test?retryWrites=true&w=majority"
npm test
Remove-Item Env:TEST_MONGODB_URI
```

Expected: every database test passes, and no suite is skipped. Record the totals in the table in section 1.

### Frontend checks

```powershell
cd client
npm run lint
npm test
npm run build
```

Expected: lint reports no problems, all tests pass, and the build finishes and writes the `dist` folder.

## 4. Manual browser checklist

Run the app locally, then tick each item that you have checked yourself.

- [ ] Register a new account. You land on the dashboard, and your first name appears in the greeting.
- [ ] Sign out, then sign in again. A wrong password shows an error message.
- [ ] Add at least three applications with different statuses. The applied date fills in automatically for each status past Wishlist.
- [ ] Edit an application, change its status, and check that the list shows the change.
- [ ] Delete an application. The confirmation dialog appears first.
- [ ] Add at least 11 applications. Check search, the status filter, the location filter, sorting and paging.
- [ ] The dashboard numbers match the applications you created. The charts show your data.
- [ ] A new account with no applications shows dashes and no made-up numbers.
- [ ] Schedule an interview, change its outcome, edit it and delete it. An upcoming pending interview appears on the dashboard.
- [ ] Add skills on the profile. Open an application and check the skill match lists matched and missing skills.
- [ ] Sign in with a second account. The first account's applications and interviews are not visible.
- [ ] Use a narrow browser window. The menu opens and closes, and the forms are usable.
- [ ] Check the light and dark themes. Text is readable in both.
- [ ] Open an unknown address such as `/nothing`. The not-found page appears.
- [ ] Change an application's status twice. Its edit page shows both changes in the status timeline.
- [ ] Open the Board. Drag a card to another column, then use a card's "Move to" menu. Both moves are saved after a page refresh.
- [ ] On Applications, use Export CSV. The file opens in a spreadsheet with one row per application.
- [ ] On Interviews, use Add to calendar. The `.ics` file imports into a calendar app with the right times.
- [ ] Press Ctrl+K (Cmd+K on a Mac). Type part of a company name, then press Enter to open that application.
- [ ] Without `ANTHROPIC_API_KEY`, the AI panel explains that AI is switched off. With a key, Job fit, Cover letter and Interview prep each return a result, and the result is still there after a refresh.
- [ ] Build the client (`npm run build`, then `npm run preview`). The browser offers to install the app.
- [ ] Sign in on two browsers. Sign out in one; the other stays signed in. On the profile page, use "Sign out other devices"; the other browser is signed out at its next request.
- [ ] Change your password. A wrong current password shows an error; after a successful change you stay signed in, and the old password no longer works.
- [ ] Change your email. The form asks for your current password.
- [ ] Download my data. The JSON file holds your applications and interviews and no password.
- [ ] Delete a test account. It asks for the password, then signs you out, and the account can no longer sign in.
- [ ] With an API key: on New application, import a job from a public careers-page link and from pasted text. The form fills in, and nothing is saved until you press save.
- [ ] With an API key: open the copilot, ask "What should I follow up on this week?", then ask it to move an application. A proposal card appears; the status changes only after you press Confirm, and the board shows the change.

## 4a. Automated results recorded on 13 December 2026

Run on Windows 11 with Node.js 26.13.1, against a local MongoDB 8.3 test database (`applytrack_test`).

| Check | Result |
|---|---|
| Backend `npm test` with `TEST_MONGODB_URI` set (unit and database tests) | 129 passed, 0 failed |
| Frontend `npm run lint` | No problems |
| Frontend `npm test` | 50 passed, 0 failed |
| Frontend `npm run build` | Built successfully |

The AI tests use a stand-in for the Claude client, including the job import agent and the copilot. The copilot's read and propose tools were tested against the real test database. No real AI request was made, so the AI answers themselves were not checked.

The production build was also loaded in headless Microsoft Edge with the strict Content-Security-Policy applied (`npm run preview`). The sign-in page, the dashboard, the board, an application page and the profile page all rendered, with no policy violations or script errors logged. `npm audit` reported 0 vulnerabilities in both packages.

During this session one full backend run out of more than ten had a single failure: the first dashboard test, "shows zero totals and no rates for a new account". It did not happen again in later runs, including that file on its own, and the error details were not captured. If it comes back, run the suite with full output and record the message here.

## 5. Live checks after deployment

The checklist for the hosted app is in [DEPLOYMENT.md](DEPLOYMENT.md#6-live-verification-checklist). Record the date, the time and the result of each check there, once you have run it.
