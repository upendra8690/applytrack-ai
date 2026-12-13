# Security policy

## Reporting a vulnerability

Please **do not** open a public issue for a security problem.

Report it privately through GitHub: open the repository's **Security** tab and choose **Report a vulnerability**. Include what you found, the steps to reproduce it, and the impact you expect. You will get a reply within 7 days. Once a fix is released, you are welcome to be credited in the release notes.

## Supported versions

Security fixes go into the latest release on the `main` branch.

| Version | Supported |
| --- | --- |
| 1.x (latest) | Yes |
| Older | No |

## How the app protects accounts and data

| Area | Protection |
| --- | --- |
| Passwords | bcrypt hashes, never returned by the API. 8 or more characters with a letter and a number, at most 72 bytes, and not a common password. |
| Sessions | Signed JWTs with a unique id. Signing out revokes the token on the server. A password change or "sign out other devices" invalidates every older token. Tokens of a deleted account stop working at once. |
| Account changes | Changing the sign-in email, changing the password and deleting the account all require the current password. |
| Access control | Every query is limited to the signed-in user. Another user's record answers 404, the same as a missing one. |
| Abuse | Rate limits on failed logins, registrations, wrong current-password attempts, AI requests and overall API traffic. |
| Input | Every body, query and id is validated. Regex search input is escaped. Bodies are limited to 100 kB. CSV exports neutralise spreadsheet formulas. |
| Browser | Strict Content-Security-Policy (no inline or third-party scripts), HSTS, `X-Frame-Options: DENY`, `nosniff` and a restrictive Permissions-Policy on the frontend; Helmet headers and a single allowed CORS origin on the API. |
| AI | The Claude API key stays on the server. Job text is passed to the model as data, not instructions, and answers are checked against a schema. |
| AI agents | The copilot's tools can only read the signed-in user's records, and it cannot write: changes come back as proposals that the user confirms, and a confirmed change goes through the normal validated API. Job pages for the import agent are fetched by Anthropic's web-fetch tool, never by this server, so a pasted link cannot reach internal addresses (no SSRF). Replies are rendered as text, never as HTML. |
| Privacy | Users can download all of their data and delete their account. |
| Supply chain | `npm audit` and CodeQL code scanning run in CI; Dependabot opens weekly dependency updates. |

Known trade-offs, such as storing the token in `localStorage` and keeping rate-limit counters in memory, are listed under **Known limitations** in the [README](README.md#known-limitations).
