# Royal Event & Car Rental

Production-ready Event Management & Luxury Car Rental website built with **HTML5, CSS3, Vanilla JavaScript**, and a **Node.js + Express** backend with atomic JSON storage.

## 1. Quick Setup & Local Run

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and update `ADMIN_PASSWORD` and `TOKEN_SECRET` (plus SMTP settings if you want email alerts on new enquiries).

3. **Customize business details (phone, WhatsApp, address, map):**
   Open `public/js/config.js` and update `window.ROYAL_CONFIG`.

4. **Start the server:**
   ```bash
   npm start
   ```
   Visit `http://localhost:5000` (and `http://localhost:5000/admin.html` for the Admin Panel).

## 2. Deployment Guide

### Option A: Render.com (Free / Starter Web Service)
1. Push this project to a GitHub repository.
2. Create a new **Web Service** on Render, connect your repo, and set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add environment variables (`ADMIN_PASSWORD`, `TOKEN_SECRET`, `NODE_ENV=production`) in Render's **Environment** tab.

### Option B: Hostinger (Node.js Cloud / VPS)
1. Upload the project folder (excluding `node_modules`) via File Manager or Git.
2. In hPanel -> **Node.js**, select Node 18+, set Application Startup File to `server.js`, and run `npm install`.
3. Add your `.env` variables and start the app.

### Option C: Ubuntu VPS (PM2 + Nginx)
```bash
npm install -g pm2
pm2 start server.js --name royal-events
pm2 save
```
Proxy port `80/443` in Nginx to `http://127.0.0.1:5000` and enable SSL with Certbot (`certbot --nginx`).
