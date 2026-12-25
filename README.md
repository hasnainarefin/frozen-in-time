# Frozen in Time 4.0

Photography competition website and submission system for the **KUET Photographic Society (KUETPS)**.

Participants read the guidelines, enter their details once, and upload up to 10 photographs, each with its own title. Photographs are stored in Google Drive, entries are recorded in Google Sheets, and a confirmation email is sent through Resend. Submissions open and close automatically, and the deadline is enforced on the server.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Google setup](#google-setup)
- [Resend setup](#resend-setup)
- [Submission window](#submission-window)
- [Customising the site](#customising-the-site)
- [How a submission works](#how-a-submission-works)
- [Security](#security)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)

## Features

- Cinematic landing page: full-screen photo slideshow of past exhibitions, opening-credits title, and a scrolling film reel.
- About and Guidelines sections covering eligibility, file rules, copyright, and disqualification.
- Submission form with a department dropdown, a batch dropdown (2K21 to 2K26), and up to 10 photographs per participant, each with its own title, category, and optional description.
- Client-side and server-side validation for fields, file type (JPG, JPEG, PNG), and file size (10 MB).
- Per-photograph upload progress, error messages, and retry for failed uploads.
- Direct browser-to-Google-Drive uploads, so Vercel's 4.5 MB request limit does not apply.
- Participant identity is department + batch + roll, with a limit of 10 photographs each.
- Automatic confirmation email for every photograph.
- Submission window with opening and closing dates in Asia/Dhaka time, and a "Submissions closed" screen.
- Responsive layout for phones, tablets, and desktops. Animations respect the reduced-motion setting.

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 14 (App Router), React 18 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| File storage | Google Drive API |
| Database | Google Sheets API |
| Email | Resend |
| Hosting | Vercel |

## Project structure

```text
app/
  layout.tsx, page.tsx, globals.css
  api/submissions/
    prepare/route.ts      Validates the request and opens a Drive upload session
    complete/route.ts     Verifies the file, writes the Sheet row, sends the email
components/
  Navbar.tsx, Hero.tsx, Reel.tsx, About.tsx, Guidelines.tsx,
  SubmissionForm.tsx, SubmissionClosed.tsx, Footer.tsx
lib/
  config.ts               Competition content, departments, batches, categories, limits
  submission-window.ts    Opening/closing logic (Asia/Dhaka)
  validation.ts           Shared client and server validation
  api-guard.ts            Same-origin check and deadline enforcement for API routes
  google-auth.ts, google-drive.ts, google-sheets.ts, email.ts
public/
  logo/                   Site logo
  exhibitions/            Past exhibition photographs (1.jpg to 5.jpg)
```

## Getting started

Requirements: Node.js 18.17 or newer.

```bash
git clone https://github.com/<your-username>/frozen-in-time.git
cd frozen-in-time
npm install
cp .env.local.example .env.local   # then fill in the values
npm run dev
```

Open <http://localhost:3000>.

To test from a phone on the same network:

```bash
npm run dev -- -H 0.0.0.0
```

Other commands:

```bash
npm run lint      # TypeScript type check
npm run build     # Production build
npm start         # Run the production build
```

## Environment variables

Copy `.env.local.example` to `.env.local`. Never commit `.env.local`.

| Variable | Description |
|---|---|
| `SUBMISSION_OPENS_AT` | Opening time, ISO 8601 with the Dhaka offset, e.g. `2026-12-14T00:00:00+06:00` |
| `SUBMISSION_CLOSES_AT` | Closing time, e.g. `2027-01-20T23:59:00+06:00` |
| `GOOGLE_CLIENT_ID` | OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret |
| `GOOGLE_REFRESH_TOKEN` | OAuth refresh token for the account that owns the Drive folder and Sheet |
| `GOOGLE_DRIVE_FOLDER_ID` | ID of the Drive folder that stores photographs (the part after `/folders/` in its URL) |
| `GOOGLE_SHEET_ID` | ID of the spreadsheet (the part between `/d/` and `/edit` in its URL) |
| `GOOGLE_SHEET_TAB` | Name of the tab that stores entries. Default: `Submissions` |
| `RESEND_API_KEY` | Resend API key |
| `EMAIL_FROM` | Sender, e.g. `Frozen in Time <noreply@yourdomain.com>` |

## Google setup

The app uses OAuth with one Google account, which works for both a personal My Drive and a Shared Drive. A service account is not used, because service accounts have no storage quota in a personal Drive.

1. In the [Google Cloud Console](https://console.cloud.google.com), create a project and enable the **Google Drive API** and the **Google Sheets API**.
2. Configure the **OAuth consent screen** (External) and **publish** the app. In Testing mode, refresh tokens expire after 7 days.
3. Create an **OAuth client ID** of type Web application, with the redirect URI `https://developers.google.com/oauthplayground`.
4. Open the [OAuth Playground](https://developers.google.com/oauthplayground), enable **Use your own OAuth credentials**, authorise these scopes, and exchange the code for tokens:
   ```
   https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/spreadsheets
   ```
5. Copy the refresh token into `GOOGLE_REFRESH_TOKEN`.
6. Create a Google Sheet with a tab named `Submissions`. The header row is created automatically. The `Total Photos Submitted` column tracks each photographer's current total and is backfilled when upgrading an existing sheet.

Each photographer's photos are stored in a subfolder named `Department_Batch_Roll` inside the configured Drive folder. Uploaded files are named `Category_Name_Roll_Department_MobileNumber_xxxxxxxx.ext`.

## Resend setup

1. Create an API key in [Resend](https://resend.com).
2. For testing, set `EMAIL_FROM` to `Frozen in Time <onboarding@resend.dev>`. Resend then delivers only to your own account email.
3. For real participants, verify your own domain in Resend and use an address on that domain.

A failed email does not fail the submission. The error is logged on the server.

## Submission window

The page and both API routes read the same two environment variables, so there is one place to change dates. If either variable is missing or invalid, the form stays closed. After changing the dates on Vercel, redeploy the project.

## Customising the site

- **Logo:** replace the file in `public/logo/` and update the file name in `components/Navbar.tsx` if the extension differs.
- **Past exhibition photos:** put 4 to 5 landscape images (about 1920 px wide, under 600 KB each) in `public/exhibitions/` as `1.jpg` to `5.jpg`. Edit the captions in `EXHIBITIONS` in `lib/config.ts`.
- **Departments, batches, categories, file limits, contact details:** edit `lib/config.ts`.
- **Guidelines text:** edit `components/Guidelines.tsx`.
- **Colours:** edit the `colors` block in `tailwind.config.ts`.

## How a submission works

1. **Prepare** (`POST /api/submissions/prepare`): checks the request origin, the submission window, the fields, and the 10-photograph limit, then opens a Google Drive resumable upload session.
2. **Upload:** the browser uploads the file straight to Google Drive and reports progress.
3. **Complete** (`POST /api/submissions/complete`): re-checks everything, verifies the file in Drive, appends the row to Google Sheets, and sends the confirmation email. If the Sheet write fails, the Drive file is deleted so the two stay consistent.

Each photograph goes through these steps one at a time.

## Security

- All Google and Resend credentials stay on the server and are never sent to the browser.
- API routes reject requests from other origins and reject requests outside the submission window.
- Input is validated on the server, including the department and batch values.
- Text written to Google Sheets is escaped so it cannot run as a spreadsheet formula.
- The server confirms each uploaded file's type, size, and folder before recording it.

## Deployment

Deploy to [Vercel](https://vercel.com):

1. Push the repository to GitHub and import it in Vercel.
2. Add every variable from `.env.local` under Project Settings, Environment Variables. Enter values without quotation marks.
3. Deploy, then submit one test photograph and check the Drive folder, the Sheet row, and the email.

Pushing to the main branch redeploys the site automatically. Environment variable changes need a manual redeploy.

## Known limitations

- The 10-photograph limit is checked against the Sheet, so two simultaneous submissions from the same participant could briefly exceed it.
- A photograph that is uploaded to Drive but never completed (for example, the tab is closed mid-upload) stays in the folder without a Sheet row. Clean these up occasionally.
- There is no rate limiting. Add one, for example with Upstash, if you see abuse.

## License

No license has been specified yet. Add a `LICENSE` file before accepting outside contributions.

## Contact

KUET Photographic Society (KUETPS), Khulna University of Engineering & Technology.