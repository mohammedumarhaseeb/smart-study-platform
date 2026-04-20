# Smart.Study Production Deployment & Scaling Guide

To host your application on your own domain and ensure it can handle a large volume of users and data, you need to transition from a "development" setup to a "production" architecture. 

Your application consists of three main parts:
1. **Frontend** (React/Vite)
2. **Backend** (Node.js/Express)
3. **ML Engine** (Python)
4. **Database** (MongoDB Atlas)

Here is a comprehensive checklist and step-by-step guide to achieving a scalable, fully-functional production deployment.

---

## Part 1: Pre-Deployment Verification (What to check before hosting)

Since I reviewed your `package.json`, you are already off to a great start. You have essential security packages (`helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`) installed. 

Before deploying, verify the following:

### 1. Security & Environment Variables
*   **Restrict CORS**: In development, your backend likely allows requests from any origin (`*`). For production, configure the `cors` middleware to **only** accept requests from your specific domain (e.g., `https://yourdomain.com`).
*   **Strong Secrets**: Change your `JWT_SECRET` in the production `.env` to a long, secure, randomly generated string. Do not use the development secret.
*   **Disable Debug Logs**: Ensure detailed error stack traces are not sent to the frontend in production.

### 2. Database Optimization
*   **Indexing**: As data grows, queries become slower. Ensure you have MongoDB indexes on frequently searched fields (like user `email`, `courseId`, `studentId`).
*   **Network Access**: In MongoDB Atlas, restrict network access. Instead of allowing all IPs (`0.0.0.0/0`), whitelist only the IP address of your production hosting server.

### 3. Build the Frontend
*   You do not run `npm run dev` for the frontend in production. You must compile it to highly optimized static HTML/CSS/JS files using the command: `npm run build`.

### 4. ML Engine Readiness
*   If your Python ML engine uses Flask or FastAPI, do not use their built-in development servers. You must use a production WSGI/ASGI server like **Gunicorn** or **uvicorn**.

---

## Part 2: Architecture for Scale

To handle many users simultaneously, your hosting environment needs the right tools:

1.  **Nginx (Reverse Proxy & Web Server):** Nginx is incredibly fast. It will sit in front of your applications, intercepting all requests from the internet. It will serve your lightweight React frontend files directly and forward API requests to your Node.js or Python backend.
2.  **PM2 (Process Manager):** Node.js is single-threaded. PM2 will run your backend in the background, automatically restart it if it crashes, and can run it in "Cluster Mode" to utilize multiple CPU cores, instantly multiplying how many users you can handle.
3.  **CDN (Content Delivery Network - Optional but Recommended):** Using a free service like **Cloudflare** in front of your domain will cache static assets globally, block malicious bots, and significantly reduce the load on your server.

---

## Part 3: Step-by-Step Hosting Guide

The most robust way to host this stack is on a Virtual Private Server (VPS) like **AWS EC2**, **DigitalOcean Droplet**, or **Linode**.

### Step 1: Provision a Server & Domain
1.  Rent an Ubuntu 22.04 LTS server. 
2.  In your domain registrar (GoDaddy, Namecheap, etc.), create an **A Record** pointing your domain (e.g., `smartstudy.com`) to the public IP address of your new server.

### Step 2: Server Setup
SSH into your server and install the necessary software:
*   **Node.js & npm**
*   **Python3 & pip**
*   **Nginx**
*   **PM2** (`npm install -g pm2`)

### Step 3: Deploy the Backend (Node.js)
1.  Clone your code to the server.
2.  Navigate to the backend folder, run `npm install`.
3.  Create your production `.env` file.
4.  Start the backend with PM2: 
    ```bash
    pm2 start index.js --name "smart-study-api"
    pm2 save  # Saves the process list
    pm2 startup # Configures it to start on server reboot
    ```

### Step 4: Deploy the ML Engine (Python)
1.  Navigate to the ML engine folder.
2.  Create a virtual environment: `python3 -m venv venv`
3.  Activate it and run `pip install -r requirements.txt`.
4.  Start it using Gunicorn via PM2:
    ```bash
    pm2 start "gunicorn --bind 127.0.0.1:5001 app:app" --name "smart-study-ml"
    ```

### Step 5: Deploy the Frontend
1.  Navigate to the frontend folder and run `npm install`.
2.  Run `npm run build`. This creates a `dist` folder.
3.  Copy the contents of `dist` to a public directory, e.g., `/var/www/smart-study-frontend`.

### Step 6: Configure Nginx
You need to tell Nginx how to route traffic. Create a file `/etc/nginx/sites-available/smartstudy` and link it to `sites-enabled`. Here is a standard configuration structure:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # 1. Serve Frontend React App
    location / {
        root /var/www/smart-study-frontend;
        index index.html;
        try_files $uri $uri/ /index.html; # crucial for React Router
    }

    # 2. Proxy Node.js Backend API
    location /api/ {
        proxy_pass http://localhost:5000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # 3. Proxy ML Engine API
    location /ml-api/ {
        proxy_pass http://localhost:5001/;
        # ... proxy headers ...
    }
}
```
Restart Nginx: `sudo systemctl restart nginx`

### Step 7: Secure with SSL (HTTPS)
A production website **must** have HTTPS to securely process logins and data. Let's Encrypt provides free certificates.
1.  Install Certbot: `sudo apt install certbot python3-certbot-nginx`
2.  Run Certbot: `sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com`
Certbot will automatically configure Nginx to use SSL and handle auto-renewals.

---

### Future Scaling (When you get massive traffic)
*   **Database:** Upgrade your MongoDB Atlas tier.
*   **Load Balancing:** If one server isn't enough, you can launch a second server, run your Node.js apps on both, and use Nginx on a separate machine to balance traffic between them.
*   **Redis Caching:** Implement a Redis cache for data that is requested often but changes rarely (like course structures) to prevent hitting MongoDB on every request.
