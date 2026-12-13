# Deployment guide

This guide puts ApplyTrack AI on the internet. The database runs on MongoDB Atlas, the backend (`server` folder) runs on Render, and the frontend (`client` folder) runs on Vercel.

**Status: not deployed yet.** Do not add live links to the README, and do not say the app is live, until the checks in section 6 have passed and you have recorded them.

Exact labels in the Atlas, Render and Vercel dashboards change from time to time. If a label below is different on your screen, pick the closest match and keep the meaning.

## 1. Before you start

- The app runs on your computer, following the steps in the README.
- The backend unit tests pass (`npm test` in `server`).
- You have accounts on GitHub, MongoDB Atlas, Render and Vercel. Free plans are enough for this assessment. Check the current plan limits before you rely on them.

## 2. Publish the code to GitHub

1. On GitHub, create a new **public** repository called `applytrack-ai`. Do not add a README, a `.gitignore` or a license, because the project already has them.
2. In PowerShell, open the project folder and check what Git will include:

   ```powershell
   cd C:\Users\<you>\path\to\applytrack-ai
   git status
   git check-ignore -v server\.env client\.env
   ```

   `git check-ignore` should print a line for each `.env` file. If it prints nothing, stop, because the file is not ignored. Do not commit until you have fixed that.

3. Check that no real connection string or secret is in the files:

   ```powershell
   git grep -n "mongodb+srv"
   ```

   The only matches should be placeholders in `server/.env.example` and in these docs.

4. Commit and push:

   ```powershell
   git add .
   git commit -m "Initial ApplyTrack AI submission"
   git branch -M main
   git remote add origin https://github.com/<your-username>/applytrack-ai.git
   git push -u origin main
   ```

Replace `<your-username>` with your GitHub username. Git will ask you to sign in the first time.

## 3. MongoDB Atlas (database)

1. Create a project and a cluster. The free option is enough for this assessment.
2. Go to **Database Access**, then **Add New Database User**. Choose password authentication. Use a password made only of letters and digits, which avoids the need to URL-encode it. Save the password in a password manager.
3. Go to **Network Access**, then **Add IP Address**. Render's outgoing addresses can change, so many people choose "Allow access from anywhere" (`0.0.0.0/0`) for a demo. This is less strict. Keep the database password strong, and remove the entry when you no longer need the app.
4. Go to **Connect**, then **Drivers**, then copy the connection string. Replace `<password>` with your database user's password, and add the database name `applytrack` before the question mark:

   ```
   mongodb+srv://<db-user>:<password>@<cluster-host>/applytrack?retryWrites=true&w=majority
   ```

   Keep this string out of Git, out of the README and out of chats. You will paste it into Render (step 4) and into your local `server\.env` file.

5. For the database tests, use a second connection string that names a test database, such as `applytrack_test`. Its name must contain `test`.

## 4. Render (backend)

1. In the Render dashboard, choose **New**, then **Web Service**. Connect your GitHub account and select `applytrack-ai`.
2. Set these options:
   - **Root Directory:** `server`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance type:** Free, or a paid plan if you do not want the service to pause.
3. Add these environment variables in the **Environment** section:

   | Name | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `NODE_VERSION` | `22.22.0`, or the version that `node -v` shows on your computer if it is newer |
   | `MONGODB_URI` | Your Atlas connection string from section 3. Keep it secret. |
   | `JWT_SECRET` | A new value from `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Keep it secret. |
   | `JWT_EXPIRES_IN` | `1d` |
   | `CLIENT_URL` | Your Vercel address, added after step 5. Example: `https://your-project.vercel.app`. No trailing slash. |
   | `LOGIN_RATE_LIMIT_MAX` | `10` |

   Do **not** add `PORT`. Render sets it for you, and the server reads it.

   `NODE_VERSION` pins the Node.js version for the build. Without it, Render uses its own default for the service.

4. If the settings show a **Health Check Path**, enter `/api/health`.
5. Create the service. Watch the logs. You should see a line starting with `ApplyTrack AI API listening on port`. If you see `Startup failed`, read the message and follow the troubleshooting table in section 7.
6. Open `https://<your-service>.onrender.com/api/health` in a browser. Expect `"status":"ok"` and `"database":"connected"`.

Note the service address. You will need it for Vercel.

## 5. Vercel (frontend)

1. In the Vercel dashboard, choose **Add New**, then **Project**. Import the `applytrack-ai` repository from GitHub.
2. Set these options:
   - **Root Directory:** `client`. Choose **Edit** next to the field to change it.
   - **Framework Preset:** Vite. Vercel usually detects this.
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Node.js Version:** if Vercel offers this setting, choose a 22.x or 24.x release. The project needs Node.js 22.22 or newer. Leave the default if the build works.
3. Add this environment variable before the first deploy:

   | Name | Value |
   |---|---|
   | `VITE_API_BASE_URL` | `https://<your-service>.onrender.com/api` |

   Include `/api` at the end. Vite reads this value when it builds the app, so after you change it, redeploy.

4. Deploy, then copy the production address, for example `https://your-project.vercel.app`.
5. Go back to Render. Set `CLIENT_URL` to exactly that address, with no trailing slash. Save, and make sure Render starts a new deploy. If it does not, start a manual deploy.

The file `client/vercel.json` rewrites every address to `index.html`. This lets a page such as `/applications` load when you refresh it.

## 6. Live verification checklist

Run these checks after both services are deployed. Record the date, the time and the result of each check in `docs/TESTING.md`. Do not tick a box you have not seen pass.

- [ ] `https://<your-service>.onrender.com/api/health` returns `"status":"ok"` and `"database":"connected"`.
- [ ] `https://<your-project>.vercel.app/login` shows the sign-in page.
- [ ] Refreshing `https://<your-project>.vercel.app/applications` still shows the applications page (the rewrite works).
- [ ] Register a new test account. You land on the dashboard.
- [ ] Add, edit and delete an application. The list and the dashboard update.
- [ ] Schedule an interview. It appears on the Interviews page.
- [ ] Open the browser developer tools (F12) and check the Console. There are no CORS errors.
- [ ] Sign out, then sign in again.
- [ ] Sign in with a second test account. It cannot see the first account's applications.
- [ ] Remember that the first request after a pause can take up to about a minute on a free plan.

Only after every box above has passed should the README show the live links.

## 7. Troubleshooting

| Symptom | Likely cause | What to do |
|---|---|---|
| The browser console shows a CORS error | `CLIENT_URL` on Render does not match the Vercel address exactly | Set `CLIENT_URL` to the exact address, with no trailing slash, and redeploy Render. |
| The health check returns `503` and `"database":"disconnected"` | Atlas refuses the connection | Check the database user's name and password, the Network Access entry, and the connection string. |
| The Render log says `Startup failed` and mentions the database | The connection string is wrong or Atlas refused it | Check `MONGODB_URI`. If the password has special characters, use letters and digits only. |
| The Render log says `Missing required environment variable(s)` | A variable is not set on Render | Add the variable named in the message, then redeploy. |
| The Render log says `JWT_SECRET must be at least 32 characters long` | The secret is too short | Generate a new secret and set it on Render. |
| The Render build fails on the Node.js version | `NODE_VERSION` is missing or too old | Set `NODE_VERSION` to `22.22.0` or newer, then redeploy. |
| The frontend calls `localhost` or an old address | `VITE_API_BASE_URL` was missing when the app was built | Set the variable in Vercel, then redeploy the project. |
| Refreshing a page such as `/applications` shows a 404 | The rewrite is missing, or the root folder is wrong | Check that `client/vercel.json` exists and that the root folder is `client`. |
| The login page says too many failed attempts | The limit of 10 failed attempts in 15 minutes was reached | Wait 15 minutes. To allow more attempts, raise `LOGIN_RATE_LIMIT_MAX` on Render and redeploy. |
| The first request takes about a minute | The free Render service was paused while idle | Open the health check once before you show the app. |
| `npm` says running scripts is disabled | Windows blocks PowerShell scripts | Run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, then open a new window. |

## 8. Secrets rules

- Never commit a `.env` file. Never paste the database password, the connection string or the JWT secret into GitHub, the README, a chat, a screenshot or a Code0 prompt.
- Enter secrets only in the Environment sections of Render and Vercel, and in your local `.env` files.
- If a secret is exposed, change it at once. Change the Atlas password and update `MONGODB_URI` on Render, or generate a new `JWT_SECRET` and update it on Render. Removing the value from a later commit does not remove it from the Git history, so changing the secret is the only real fix.
