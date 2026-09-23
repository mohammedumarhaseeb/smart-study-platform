# Vercel Deployment Guide for Smart Study Analyzer

This codebase is pre-configured for seamless deployment to **Vercel** as a full-stack monorepo (React Frontend + Node.js Express Serverless API).

---

## 1. Quick Git Update (Push your code)

Run the following commands in your terminal to commit and push the Vercel deployment configuration to GitHub:

```bash
git add .
git commit -m "Configure project for Vercel deployment (Serverless API + React Frontend)"
git push origin main
```

---

## 2. Deploying on Vercel

1. Log in to [Vercel](https://vercel.com/) (or sign up using GitHub).
2. Click **Add New** -> **Project**.
3. Import your GitHub repository (`mohammedumarhaseeb/smart-study-platform`).
4. **Project Settings**:
   - **Framework Preset**: Other (or Vite) — *Vercel will detect `vercel.json` automatically*.
   - **Root Directory**: `./` (leave default as root).
   - **Build & Output Settings**: Handled automatically by `vercel.json`.

5. **Environment Variables**:
   Under the **Environment Variables** section in Vercel, add the following key-value pairs:

   | Variable Name | Description | Example Value |
   |---|---|---|
   | `MONGO_URI` | Production MongoDB Atlas Connection String | `mongodb+srv://user:pass@cluster.mongodb.net/smart_study?retryWrites=true&w=majority` |
   | `JWT_SECRET` | Secret key for JSON Web Tokens | `your_super_secret_jwt_key_here` |
   | `NODE_ENV` | Environment mode | `production` |
   | `VITE_GOOGLE_CLIENT_ID` | (Optional) Google OAuth Client ID | `your_google_client_id` |
   | `SMTP_EMAIL` | (Optional) Email notification address | `your_email@gmail.com` |
   | `SMTP_PASSWORD` | (Optional) App password for SMTP | `your_smtp_app_password` |

6. Click **Deploy**.

---

## 3. Architecture & How it Works on Vercel

- **Frontend**: The React application (`Smart_Study_Frontend`) is built into static assets and served globally via Vercel's Edge CDN.
- **Backend API**: The Express API (`Smart_Study_Backend`) is exposed through `api/index.js` as a Vercel Serverless Function under the `/api/*` route.
- **Routing**: `vercel.json` rewrites all `/api/*` traffic to the serverless function and all frontend routes to `index.html` (for React Router support).
- **Database**: Connects directly to **MongoDB Atlas** over TLS.

---

## 4. Automatic Continuous Deployment

Every time you run `git push origin main`, Vercel will automatically build and publish the updated application live within seconds!
