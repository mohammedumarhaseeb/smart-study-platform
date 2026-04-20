# Smart Study Analyzer - Production Deployment Guide

This document outlines the final steps to deploy the Smart Study Analyzer platform to live production environments.

## 1. MongoDB Atlas (Database)
1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a Database User and whitelist `0.0.0.0/0` in Network Access.
3. Save the connection string. Replace `<password>` with your Database User password.

## 2. Python ML Engine (Render or Fly.io)
**Target**: Render (Web Service) or Fly.io.
1. Navigate to your provider and connect your GitHub repository or use CLI.
2. Select the `ml-engine` directory as the root.
3. **Build Command**: `pip install -r requirements.txt`
4. **Start Command**: `gunicorn -w 4 -b 0.0.0.0:5000 app:app` (or `uvicorn main:app --host 0.0.0.0 --port 5000` if using FastAPI).
5. Expose port `5000`.
6. Save the live URL (e.g., `https://smart-study-ml.onrender.com`).

## 3. Node.js Backend (Render)
**Target**: Render (Web Service).
1. Create a new Web Service on Render and point it to the `server` directory.
2. **Build Command**: `npm install`
3. **Start Command**: `npm start`
4. **Environment Variables**:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGO_URI=<Your MongoDB Atlas Connection String>`
   - `JWT_SECRET=<Generate a strong random string>`
   - `ML_API_URL=<The URL from Step 2>`
5. Save the live URL (e.g., `https://smart-study-api.onrender.com`).

## 4. React Vite Frontend (Vercel)
**Target**: Vercel (Frontend Hosting).
1. Go to [Vercel](https://vercel.com/) and import your project.
2. Select the `client` directory as the root.
3. Vercel will automatically detect Vite. 
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Install Command**: `npm install`
4. **Environment Variables**:
   - `VITE_API_URL=<The URL from Step 3>`
5. Deploy.

## Security Post-Deployment Checklist
- [ ] Verify CORS in `server/index.js` only accepts your Vercel frontend domain.
- [ ] Verify `Helmet`, `express-rate-limit`, and `express-mongo-sanitize` are actively operating.
- [ ] Run the `seedAdmin.js` script pointing strictly to the production Atlas URI to lock in your live Admin account.

*Congratulations, the Smart Study Analyzer platform is live!*
