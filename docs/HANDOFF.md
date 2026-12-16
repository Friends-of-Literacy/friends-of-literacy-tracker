# Friends of Literacy staff app: handoff guide

For the Friends of Literacy staff and the person who looks after the app (the **admin**). No
technical knowledge needed for the first three sections. The last two are for whoever takes over
the accounts behind the app.

## Everyday: who can use the app

Only people on the **staff list** can sign in. There are two roles:

- **Staff**: front desk, new families, giving books, surveys, books and reports.
- **Admin**: everything staff can do, plus the **Admin** tab (staff accounts, locations, exports,
  missing surveys).

### Add someone

1. Sign in as an admin and open **Admin → 👥 Staff accounts**.
2. Tap **+ Add a staff member**. Fill in their name and the email they'll sign in with, and pick
   **Staff** or **Admin**.
3. Choose how they'll sign in:
   - **I'll set a password for them** (good for interns and volunteers): the app suggests an
     easy password. You see it once, so hand it to them right away. They can change it later
     from **My password** at the top of the app.
   - **They'll create their own account**: they open the app, create an account with that same
     email, and type the code that's emailed to them.

### Someone forgot their password

**Admin → Staff accounts → Reset password** next to their name. Give them the new password; they
can change it from **My password**.

### Someone leaves

**Admin → Staff accounts → Remove access** next to their name, then **OK**. They're signed out
everywhere straight away and can't sign back in. Everything they did (families, giveaways, surveys)
stays. **Restore access** brings them back. You can't remove your own access, so there's always at
least one admin.

### Change your own password

Tap **My password** at the top of any page. You need your current password; if you've forgotten
it, ask an admin to reset it.

## When something goes wrong

Most problems are one of these. Try them in order.

| What you see | What to do |
| --- | --- |
| "Can't reach the server. Check the internet connection…" | Check the Wi-Fi or mobile data, then tap **Try again**. At pop-up events, move to where the signal is better. The app needs a connection; nothing is saved while offline. |
| A blank page, or the app looks old after an update | Reload the page. On a phone or tablet, close the tab and open the app again. |
| "You're signed out. Sign in again." | Sign in again. Sign-ins last a while but not forever. |
| "This account is not on the staff list" | An admin needs to add that email (see above). Check it's the same email they signed in with. |
| "Verify your email address to continue" | Look for the emailed code (check spam), or tap to send a new one. |
| A message in red under a form | It says what to fix, for example "ZIP code must be a 5-digit ZIP code." Fix it and save again. |
| "Something went wrong on our side…" more than once | Write down what you were doing and the time, and tell the admin. Keep serving families on paper if needed and enter them later. |
| Numbers in Reports look off by a day | Reports count days in Knoxville time. If they're still off, tell the admin; the setting is `ORG_TIMEZONE`. |

**Admin:** if the app is down for everyone, contact the person who maintains it (see the accounts
below). When the app is down, what's already saved stays in the database (Neon); new visits just
can't be entered until it's back.

## Fixing mistakes in a family's record

On the family's page each adult and child has **Edit** and **Remove**.

- **Edit** fixes typos, a new phone number, a birth year and so on.
- **Remove** asks you to confirm first. A family always keeps at least one adult, and a child who
  has already received books stays on the record (past reports count their books). If a detail is
  wrong, edit it instead.

## The accounts behind the app

The app runs on a few online services. Each one has an account that someone has to own. They were
set up during the November 2026 hackathon and moved to Friends of Literacy at the handoff meeting on
December 16, 2026. This is where things stood after that meeting.

| Service | What it does for the app | Owner today | Plan / billing |
| --- | --- | --- | --- |
| **GitHub** ([`Friends-of-Literacy/friends-of-literacy-tracker`](https://github.com/Friends-of-Literacy/friends-of-literacy-tracker)) | Keeps the app's code and its history, and deploys the server when the code changes. | **Friends of Literacy** (organization). Brandon has **Write** access. The repository is public, because Vercel's free plan won't publish a private organization repository; no passwords or family data are in it. | Free |
| **Neon** (project **FoL**) | The database (all families, books, surveys), staff sign-in (Neon Auth), and the app's server (Neon Functions). Also the AI that sorts books by genre, reading level and language (Neon AI Gateway, paid from Neon credits). | **Friends of Literacy** (kristin@friendsofliteracy.org) | Free plan. The database can be restored to any point in the last 6 hours only. Without AI credits, books are sorted by simple keyword rules instead. |
| **Vercel** | Hosts the staff website, <https://friends-of-literacy-tracker.vercel.app>. Publishes itself when `main` changes. | **Friends of Literacy** (Kristin) | Free (Hobby) |
| **Google Cloud** (OAuth client) | Needed only for "Sign in with Google". **Turned off** until Friends of Literacy has its own. | None yet | — |
| **Email sender** | Sends the sign-in codes. Today it's Neon Auth's built-in sender (emails come from Neon, not from Friends of Literacy). A custom sender with your own address is still to do. | Part of Neon | — |
| **Google Books API key** | Book look-ups. Without a key Google refuses almost every request (in a December 2026 test it refused 79 of 79), so only Open Library answers, with thinner details. | **Friends of Literacy** (Google Cloud). Stored as the `GOOGLE_BOOKS_API_KEY` GitHub secret. | Free (1,000 look-ups a day) |

## How it looks after the handoff

Friends of Literacy owns every account. The maintainer (today, Brandon) can still fix things, but
only through GitHub, where every change is visible and their access can be removed at any time:

- **GitHub**: the repository lives in Friends of Literacy's GitHub organization. The maintainer is
  added as a collaborator with **Write** access, not as an owner.
- **Vercel**: the website project lives in Friends of Literacy's Vercel account and is connected to
  that GitHub repository. Every change merged to `main` publishes the website by itself, so the
  maintainer doesn't need a Vercel login. (Vercel's free plan allows one person per account; this
  setup works with that. Vercel's free plan is for non-commercial use; check it suits you.)
- **Neon**: already Friends of Literacy's. The server (API) is deployed by GitHub too: the
  workflow in `.github/workflows/deploy-api.yml` tests each change and deploys it when `main`
  changes. The maintainer keeps a **Member** seat in the Neon organization only for emergencies
  (for example restoring the database).
- **Nothing runs from anyone's laptop.** If the maintainer leaves, Friends of Literacy removes
  them from GitHub and Neon and keeps everything.

### Settings GitHub needs (once)

In the repository: **Settings → Secrets and variables → Actions**.

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `NEON_API_KEY` | Neon → organization **Settings → API keys → Create** (an organization key) |
| Secret | `GOOGLE_BOOKS_API_KEY` | The Google Books key (below) |
| Variable | `NEON_PROJECT_ID` | `lucky-surf-44422100` |
| Variable | `ALLOWED_ORIGINS` | The website's address, `https://friends-of-literacy-tracker.vercel.app` (comma-separated if more than one). A website address must also be on Neon Auth's trusted domains, or sign-in is refused. |
| Variable | `ORG_TIMEZONE` | Optional. `America/New_York` is the default. |

The website (Vercel) needs two settings, both public addresses, not secrets: `VITE_API_URL`
(`https://br-broad-poetry-be2vnpeh-api.compute.c-9.us-east-2.aws.neon.tech`) and
`NEON_AUTH_BASE_URL` (Neon → FoL → Auth → the Auth URL).

### Google Books API key (about 10 minutes)

1. Sign in to <https://console.cloud.google.com> with the shared Friends of Literacy account.
2. Create a project (top bar → project picker → **New project**), named for example
   `friends-of-literacy-books`. No billing account is needed.
3. **APIs & Services → Library**, search **Books API**, open it and click **Enable**.
4. **APIs & Services → Credentials → Create credentials → API key**. Copy the key.
5. Click the new key → **API restrictions → Restrict key → Books API** → **Save**. (Leave
   application restrictions on "None": the app's server calls Google, not a browser.)
6. Send the key to the maintainer through your password manager, or add it yourself as the
   `GOOGLE_BOOKS_API_KEY` secret in GitHub (above). Don't email it in plain text.

To check look-ups after the key is set: `npm run lookup:check -- 9780399226908` with
`GOOGLE_BOOKS_API_KEY` in the environment shows which service answered and what came back.

## Moving the accounts to Friends of Literacy

Work through this with the person handing over. Do it on a computer, not a phone. The order
matters: set up Friends of Literacy's own login first, then move each service.

**Before you start**
- [ ] Create a shared Friends of Literacy email for tech accounts (for example
      `tech@` your domain) that more than one person can open. Use it for every account below.
- [ ] Decide who at Friends of Literacy is the main admin, and who is the backup.
- [ ] Store the passwords in a password manager the organization controls.

**GitHub (the code)**
- [ ] Create a free GitHub organization for Friends of Literacy with the shared email.
- [ ] Ask the current owner to **transfer** the repository to it (Settings → Transfer). The code's
      history comes with it.
- [ ] Add the person who maintains the app as a collaborator with **Write** access.
- [ ] Add the GitHub settings listed above.

**Neon (database, sign-in, server)**
- [ ] Create a Neon account and organization with the shared email.
- [ ] Ask the current owner to **transfer the FoL project** to that organization (Neon's project
      settings). The database, sign-ins and the server move together; staff don't notice.
- [ ] Confirm the plan and billing details are Friends of Literacy's, and check how far back
      Neon can restore the database on that plan.
- [ ] Check that `ORG_TIMEZONE` is America/New_York (the default).
- [ ] Create an organization API key for GitHub (`NEON_API_KEY` above).
- [ ] Keep the maintainer as a **Member** of the organization, not an Admin.

**Vercel (the website)**
- [ ] Create a Vercel account or team with the shared email.
- [ ] Import the repository from Friends of Literacy's GitHub organization (**Add New → Project**),
      and add the two website settings listed above. This is simpler than a transfer, and it
      connects the site to GitHub so merges publish it.
- [ ] Ask the maintainer to switch off the old copy (`fol-staff-demo.vercel.app`) once the new
      address works.
- [ ] If you use your own web address (for example `app.` your domain), add it in Vercel, then
      ask the maintainer to add it to the app's allowed addresses (`ALLOWED_ORIGINS`) and to Neon
      Auth's trusted domains. Sign-in only works on trusted addresses.

**Sign-in emails and Google sign-in (optional, later)**
- [ ] Set up a custom email sender so codes come from your own address.
- [ ] If staff want "Sign in with Google", create a Google OAuth client under Friends of
      Literacy's Google account and give it to the maintainer to switch on.

**After the move**
- [ ] Sign in to the app and check the front desk, a family page and Reports.
- [ ] Remove staff access for anyone who no longer needs it (Admin → Staff accounts).
- [ ] Remove the previous owners from each account once everything works.
- [ ] Write down here who owns each account now and when it was checked.
