# Sambandham – Marriage Proposal Website (React + Google Sheets)

Hi! Let's build this **very slowly** and **step by step**. This project lets people browse and submit marriage proposals.
Data is stored in **Google Sheets** (free) using a tiny **Google Apps Script** backend.

> **Privacy note:** Full Name is stored in the sheet for admin reference only. The public list does **not** show it.

---

## Part 0 — What you will get

- A simple React website (Home, Browse, Submit).
- **Login with Google (button)** – used to identify who is posting (easy version).
- A filterable **Browse** page.
- A **Submit** form that sends data to Google Sheets (through Apps Script).
- A **local mock mode**: you can test **without** Google setup first.

---

## Part 1 — Run it locally (no Google setup yet)

1. **Install Node.js** (if you don’t have it)
   - Go to https://nodejs.org and install the LTS version.

2. **Unzip** this project to a folder, then open that folder in VS Code (or any editor).

3. **Install packages** (run this in the project folder):
   ```bash
   npm install
   npm run dev
   ```
4. Your browser should open. If not, open: **http://localhost:5173**  
   - Click **Browse** to see sample proposals (mock data).  
   - Click **Submit** (it will ask you to sign in later – that’s OK for now).

> ✅ This proves the site runs fine on your laptop.

---

## Part 2 — Create your Google Sheet + Apps Script (the “free backend”)

**Goal:** We’ll create a sheet to hold all proposals, and a web URL to talk to it.

1. Go to **https://sheets.new** (makes a new Google Sheet).
2. Click **Extensions → Apps Script**. A new tab opens the Script Editor.
3. **Delete** any starter function in `Code.gs`.  
4. **Copy-paste** everything from `google-apps-script/Code.gs` (in this project) into the editor.
5. Click the gear ⚙️ icon → **Project Settings** → make sure Time Zone is **America/Toronto** (or your zone).
6. Click the file icon and create a new file called `appsscript.json` and paste the contents from the project’s `google-apps-script/appsscript.json` (you can also edit project settings from UI; the file is optional).
7. Click **Save**.

**Deploy as a Web App**

8. Click **Deploy → New deployment**.
9. Select **Type: Web app**.
10. **Description:** `Sambandham Web API`
11. **Execute as:** Me (your account)  
12. **Who has access:** **Anyone** (for quick start).  
    - You can later lock this down if you want stricter control.
13. Click **Deploy** → **Authorize** if asked → **Allow**.
14. You will get a URL like:  
    `https://script.google.com/macros/s/AKfycbx.../exec`  
    **Copy this.** This is your **APPSCRIPT URL**.

> ✅ The sheet will be auto-created with correct columns the first time it runs.

---

## Part 3 — Connect the React app to your Web App

1. In the project folder, **copy** `.env.sample` to a new file named **`.env`**.
2. Fill these values:
   ```env
   VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
   VITE_APPSCRIPT_URL=https://script.google.com/macros/s/.../exec
   ```

> Don’t have a Google Client ID yet? It’s for the **Login with Google button**. You can skip it temporarily (login button won’t render). To make one, follow Part 4.

3. Restart the dev server:
   ```bash
   npm run dev
   ```
4. Now:
   - **Browse** pulls **live** proposals from your sheet (if any).
   - **Submit** will save a row in your sheet.

---

## Part 4 — Create a Google OAuth Client (for the Sign-In button)

This uses **Google Identity Services (GIS)** (simple and modern).

1. Go to **https://console.cloud.google.com/apis/credentials**.
2. Create or select a project.
3. Click **“Create credentials” → OAuth client ID**.
4. **Application type:** Web application.
5. Add **Authorized JavaScript origins**:  
   - `http://localhost:5173`
6. Click **Create** and copy the **Client ID**.
7. Put it into your `.env` as `VITE_GOOGLE_CLIENT_ID=...`
8. Restart `npm run dev`.

> ✅ The “Sign in with Google” button should appear (top-right). After sign-in, you can submit.

---

## Part 5 — How it works (plain language)

- The **React site** shows pages and a form.
- When you submit the form, it **POSTs JSON** to your **Apps Script Web App** URL.
- The **Apps Script** appends a row into your **Google Sheet**.
- The **Browse** page **GETs** proposals from the same URL (and hides Full Name).

Fields stored (columns):
```
id, createdAt, type, country, city, fullName(PRIVATE), yob, height,
education, profession, religion, relocate, contact, isAvailable, postedByEmail
```

---

## Part 6 — “Kid level” usage (click by click)

### A) See example data first (no Google needed)
1. Run `npm run dev`.
2. Click **Browse** → You’ll see **two sample proposals** (from `public/mock/proposals.json`).

### B) Hook it to Google
1. Do **Part 2**, **Part 3**, and (optionally) **Part 4** above.
2. Refresh the page and try **Submit**.
3. Open your Google Sheet → you’ll see new rows appear.

### C) Filter results
1. Go to **Browse**.
2. Use **Looking for**, **Country**, **City**, **Religion**, and birth year range.
3. Click **Clear filters** to reset.

---

## Part 7 — Admin ideas (optional, later)
- Mark a person **Not available** by changing that column to `FALSE` in the sheet.
- Add a **status** column, or an **admin password** to the Apps Script (advanced).
- Verify Google ID tokens server-side in Apps Script (security hardening).

---

## Part 8 — Design notes
- Large, readable text and simple controls for 40+ users.
- Full name stays private; only the contact number and public details are shown.
- A banner reminds users to verify information and get permission before posting.

---

## Troubleshooting

- **I don’t see the Google Sign-In button:**  
  Make sure `.env` has `VITE_GOOGLE_CLIENT_ID`, then restart `npm run dev`.

- **Submit says “Failed to submit”:**  
  Double-check `.env` → `VITE_APPSCRIPT_URL` and that your Apps Script is deployed to “Anyone”.

- **I want to test without any Google setup:**  
  Delete or don’t create `.env`. The site will use `public/mock/proposals.json` only.

---

## Commands

```bash
npm install      # one time
npm run dev      # start local dev server
npm run build    # build production files to /dist
npm run preview  # preview the production build locally
```

---

## Credits / License
You’re free to customize this starter for your Sambandham Global community.
