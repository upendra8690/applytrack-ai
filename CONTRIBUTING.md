# Contributing to ApplyTrack AI

Thanks for helping. This guide covers setup, the checks every change must pass, and how to open a pull request.

## Ground rules

- Be kind and constructive. See the [Code of Conduct](CODE_OF_CONDUCT.md).
- Report security problems privately, as described in [SECURITY.md](SECURITY.md).
- Never commit secrets. `server/.env` and `client/.env` are ignored by Git; keep it that way.
- The app shows only the user's own data. Do not add sample or made-up records to the app.

## Set up

Follow [Installation](README.md#installation) in the README. You need Node.js 22.22 or newer and a MongoDB database (MongoDB Atlas or a local server).

## Make a change

1. Fork the repository and create a branch from `main`, for example `feat/board-filters` or `fix/csv-dates`.
2. Keep each pull request to one topic.
3. Add or update tests for what you change.
4. Update the README or `docs/` when behaviour, settings or the API change.

## Run the checks

All of these must pass. CI runs the same steps on every pull request.

```bash
# Server: unit tests, plus database tests when TEST_MONGODB_URI points at a database whose name contains "test"
cd server
npm audit --audit-level=high
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/applytrack_test npm test

# Client
cd ../client
npm audit --audit-level=high
npm run lint
npm test
npm run build
```

On Windows PowerShell, set the variable with `$env:TEST_MONGODB_URI = "mongodb://127.0.0.1:27017/applytrack_test"` before `npm test`.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add salary filter to the board
fix: keep the timeline order when two changes share a time
docs: explain the AI rate limit
```

## Code style

- JavaScript (ES modules), React function components and hooks.
- Tailwind CSS utility classes; reuse the shared components in `client/src/components`.
- Server code follows route → validator → controller → model. Every query is scoped to `req.user.id`.
- Comments explain *why*, in plain English.
- Forms and dialogs stay accessible: labelled fields, keyboard support and visible focus.

## Pull requests

Fill in the pull request template. A maintainer reviews it once CI is green.
