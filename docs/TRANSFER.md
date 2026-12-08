# Transfer guide: moving the app to Friends of Literacy

This guide is for the person handing the app over (Brandon) and the people taking it over at
Friends of Literacy (Kristin and whoever looks after the app). It describes where everything is
**today** and lists the steps, in order, to move each piece into Friends of Literacy's ownership.

Work through it together on a computer. Each step says who does it and how to check it worked.

_Last checked: December 7, 2026._

## Where things are today

The app has four parts. Only one of them is already owned by Friends of Literacy.

| Part | What it does | Where it is today | Owner today | Plan |
| --- | --- | --- | --- | --- |
| **Database, sign-in and server** (Neon) | Stores every family, book, giveaway and survey. Handles staff sign-in (Neon Auth). Runs the app's server (Neon Functions) and the AI that sorts books. | Neon project **FoL** (`lucky-surf-44422100`), branch `production`, in the Neon organization **"Kristin"** | ✅ **Friends of Literacy.** Kristin is the admin; Brandon is a member. | Free |
| **Website** (Vercel) | The staff app people open in the browser: https://fol-staff-demo.vercel.app | Vercel project **fol-staff-demo** | ❌ Brandon's personal Vercel account | Hobby (personal) |
| **Code** (GitHub) | The app's code and its history. | `orchid-automation/friends-of-literacy-tracker` (private). The original hackathon copy is `HappyViki/friends-of-literacy-tracker` (public). | ❌ Orchid Automation (Brandon) | Free |
| **Sign-in emails** | Sends the sign-in codes. | Neon Auth's built-in sender. Emails come from Neon, not from a Friends of Literacy address. | Part of Neon | — |

Also in place:
- **Staff list:** 5 accounts on production. Review them after the transfer (step 6).
- **Locations:** one, the Friends of Literacy office (4630 Holston Drive, code `FOL`). Add the other
  sites where books are given out (step 6).
- **"Sign in with Google":** turned off until Friends of Literacy creates its own Google OAuth
  client (step 7). Staff sign in with email and password.
- **Time zone:** `ORG_TIMEZONE` is `America/New_York`, so reports count days in Knoxville time.

### How the parts connect

```
Staff browser ──► Website (Vercel: fol-staff-demo.vercel.app)
                    │  /neon-auth/*  ──► Neon Auth (sign-in)
                    └─ app requests ──► Server (Neon Function "api") ──► Database (Neon)
```

The website knows two addresses, which are stored as Vercel environment variables:
- `VITE_API_URL`: the server, `https://br-broad-poetry-be2vnpeh-api.compute.c-9.us-east-2.aws.neon.tech`
- `NEON_AUTH_BASE_URL`: Neon Auth on the production branch

The server accepts requests only from website addresses listed in its `ALLOWED_ORIGINS` setting.
Neon Auth accepts sign-ins only from its **trusted domains**. **If the website's address ever
changes, both lists must be updated** (see "Changing the website address" below). Otherwise
sign-in stops working.

## Before you start (Friends of Literacy)

- [ ] **A shared tech email.** Create one such as `tech@friendsofliteracy.org` that at least two
      people can read. Use it for every account below, so no account depends on one person's
      inbox.
- [ ] **A main admin and a backup.** Decide who they are. Both need access to every account.
- [ ] **A password manager** the organization controls, for every login below.
- [ ] **Who maintains the app.** Decide who will make changes and fix problems after the handover
      (a volunteer, a contractor, or Brandon on a support basis). They need to be added to GitHub,
      Neon and Vercel.

## Step 1: Neon (database, sign-in, server). Already transferred; finish the details.

The FoL project already lives in Friends of Literacy's Neon organization. What's left:

- [ ] **Rename the organization** (optional). It's called "Kristin". Rename it "Friends of
      Literacy" in Neon → Organization settings so it's obvious what it is.
- [ ] **Add the backup admin.** Neon → Organization → People → invite the shared tech email (or
      the backup admin) as **Admin**. Today only Kristin is an admin.
- [ ] **Check the plan.** The organization is on the **Free** plan. Check in Neon → Billing:
  - how far back the database can be restored (point-in-time restore) on this plan
  - the limits on compute, storage and Function invocations
  - whether the AI Gateway has credits. Without credits, book sorting falls back to keyword rules;
    the app still works.

  If a family's data is important enough that losing a day of entries would hurt, upgrade the plan
  for a longer restore window.
- [ ] **Remove the old trusted domains** (after step 2 is done). Neon → project FoL → branch
      `production` → Auth → Domains. Keep the website's address. Remove the two old hackathon
      addresses, which no longer work:
      `https://friends-of-literacy-app.vercel.app/` and
      `https://friends-of-literacy-app-git-main-friends-of-literacy.vercel.app/`.
- [ ] **Last:** once everything else works, remove Brandon from the Neon organization (or keep
      him as a member if he's still maintaining the app).

**Check:** Kristin and the backup can both open the FoL project and see the `production` branch.

## Step 2: Vercel (the website)

The website runs on Brandon's personal Vercel account. Vercel's free Hobby plan is for personal,
non-commercial use, so Friends of Literacy should have its own team.

- [ ] **Friends of Literacy:** create a Vercel account with the shared tech email, then create a
      **team** (for example "Friends of Literacy"). Vercel offers nonprofit pricing on request;
      ask before choosing a paid plan.
- [ ] **Brandon:** add the Friends of Literacy admin to his Vercel scope as a member, or have their
      team ready to receive the project.
- [ ] **Brandon:** transfer the project. Vercel → **fol-staff-demo** → Settings → General →
      **Transfer Project** → choose the Friends of Literacy team. The environment variables
      (`VITE_API_URL`, `NEON_AUTH_BASE_URL`), deployments and the `fol-staff-demo.vercel.app`
      address move with it.
- [ ] **Friends of Literacy:** after step 3, connect the project to the code: Vercel → project →
      Settings → Git → connect the repository in Friends of Literacy's GitHub organization. From
      then on, every change merged to `main` deploys the website automatically.

**Check:** open https://fol-staff-demo.vercel.app, sign in, and open Reports.

**If you'd rather start fresh** than transfer: create a new project in the Friends of Literacy
team by importing the GitHub repository. Set the two environment variables above (copy them from
the old project) for Production, then deploy. That gives a **new address**, so follow "Changing
the website address" below.

## Step 3: GitHub (the code)

- [ ] **Friends of Literacy:** create a free GitHub **organization** with the shared tech email
      (for example `friends-of-literacy`). GitHub offers free nonprofit plans.
- [ ] **Friends of Literacy:** add Brandon to that organization temporarily, with permission to
      create repositories, so he can transfer the code in.
- [ ] **Brandon:** GitHub → `orchid-automation/friends-of-literacy-tracker` → Settings → General →
      Danger Zone → **Transfer** → the Friends of Literacy organization. The full history,
      branches and pull requests come with it. Keep it **private**.
- [ ] **Friends of Literacy:** add whoever maintains the app as a member.
- [ ] **Decide what to do with the old public copy** (`HappyViki/friends-of-literacy-tracker`).
      It's owned by a hackathon volunteer and is public. It holds no family data, but it does
      describe how the app works. Ask the owner to archive it, or to make it private.

**Check:** the repository shows under the Friends of Literacy organization, and Vercel's Git
settings point at it.

## Step 4: Sign-in emails (recommended)

Today the sign-in codes come from Neon's sender, which looks less trustworthy to staff and can
land in spam.

- [ ] Pick an email service that can send from your domain (for example the one your email
      provider offers, or a transactional service).
- [ ] Add its sending details in Neon → project FoL → branch `production` → Auth → Email.
- [ ] Send yourself a code and check it arrives from your address and isn't in spam.

## Step 5: Your own web address (optional)

If you'd like staff to open something like `app.friendsofliteracy.org`:

- [ ] Add the address in Vercel → project → Settings → Domains, and add the DNS record Vercel shows
      you at your domain provider.
- [ ] Then follow "Changing the website address" below.

## Step 6: Staff accounts and first setup

- [ ] Sign in as an admin. Open **Admin → 👥 Staff accounts** and review the 5 accounts. Remove
      access for anyone who shouldn't have it (hackathon volunteers, test accounts).
- [ ] Make sure at least two people are **Admin**.
- [ ] Add the other sites where books are given out in **Admin → 📍 Locations** (library
      branches, schools, events/pop-ups). The office is already there.

## Step 7: "Sign in with Google" (optional, later)

- [ ] Using Friends of Literacy's Google account, create an OAuth client in Google Cloud Console.
- [ ] Give the client ID and secret to whoever maintains the app. They add it in Neon Auth and turn
      Google sign-in back on in the app.

## Step 8: Remove the previous owners

Only once staff have used the app for a few days and everything works:

- [ ] Remove Brandon from the Neon organization, the Vercel team and the GitHub organization (or
      keep him with a smaller role if he's still supporting the app).
- [ ] Fill in the "Owner today" column in `docs/HANDOFF.md` with the real owners and today's date.

## Changing the website address

If the website ends up on a different address (a new Vercel project or your own domain), sign-in
and the app's requests are refused until the new address is allowed. Whoever maintains the app
does this:

1. **Neon Auth:** Neon → project FoL → branch `production` → Auth → Domains → add the new address
   (for example `https://app.friendsofliteracy.org`).
2. **Server:** redeploy the server with the new address in `ALLOWED_ORIGINS` (next section).
3. Open the new address, sign in, and open a family page.

## For the maintainer: redeploying

You need: Node.js 24, the repository checked out, `npm install`, and access to the Neon project.
Use Neon's CLI **version 9 or newer** (`npx neonctl@latest`). Older versions reject this
project's settings file.

**Server (Neon Function):**

```sh
npx neonctl@latest auth                       # sign in to Neon
npx neonctl@latest env pull --project-id lucky-surf-44422100 \
  --branch production --file .env.neon-production
# Add this line to .env.neon-production (every address the website is served from):
# ALLOWED_ORIGINS=https://fol-staff-demo.vercel.app,http://localhost:5173,http://localhost:4173
npx neonctl@latest deploy --project-id lucky-surf-44422100 --branch production \
  --env .env.neon-production --no-env-pull
npm run test:smoke                            # production-safe check; must say "all checks passed"
```

`.env.neon-production` contains the database password. It's in `.gitignore` and `.vercelignore`.
Never commit it or share it.

**Website (Vercel):** once Git is connected (step 2), merging to `main` deploys automatically.
Until then: `vercel deploy --prod` from the repository root, linked to the project.

**Database changes:** if a change adds a file under `drizzle/`, run the migration against
production (`npm run db:migrate` with the production `DATABASE_URL`) **before** deploying the
server.

## Checklist summary

| # | Step | Who | Done |
| --- | --- | --- | --- |
| 0 | Shared email, two admins, password manager, maintainer decided | FoL | ☐ |
| 1 | Neon: rename org, add backup admin, check plan, clean old domains | FoL (+ Brandon) | ☐ |
| 2 | Vercel: FoL team, transfer `fol-staff-demo`, connect Git | Brandon → FoL | ☐ |
| 3 | GitHub: FoL org, transfer repo, decide on old public copy | Brandon → FoL | ☐ |
| 4 | Sign-in emails from your own address | Maintainer | ☐ |
| 5 | Own web address (optional) | FoL + maintainer | ☐ |
| 6 | Review staff, two admins, add locations | FoL admin | ☐ |
| 7 | Google sign-in (optional) | FoL + maintainer | ☐ |
| 8 | Remove previous owners, update HANDOFF.md | Everyone | ☐ |
