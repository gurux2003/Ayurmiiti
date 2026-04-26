# Hostinger Deployment (Static Frontend + VPS Backend)

This repo contains:
- **Frontend**: Vite/React build output in `dist/` (upload to Hostinger **Web Hosting** `public_html/`)
- **Backend**: Node/Express mail server in `server/index.js` (run on Hostinger **VPS**)

## 0) Safety rules
- **Never** put SMTP passwords / secrets in `public_html`, `dist`, or `public_html/config.js`.
- Frontend is public. Only store **public** values there (URLs, Razorpay Key ID).
- Secrets go to the VPS in `server/.env` (or VPS environment variables).

---

## 1) Frontend: build and upload `dist` to Hostinger Web Hosting

### 1.1 Build locally
From the project root:

```bash
npm install
npm run build
```

This creates `dist/`.

### 1.2 Upload to Hostinger
In Hostinger hPanel:
- **Files** → **File Manager**
- Open `public_html/`
- Upload the **contents of `dist/`** into `public_html/`:
  - `index.html`
  - `assets/`
  - `config.js`
  - `.htaccess` (enable “show hidden files”)
  - any other files you see in `dist/`

### 1.3 Set runtime config (no rebuild needed)
Edit `public_html/config.js` and set:

```js
window.__APP_CONFIG__ = {
  MAIL_SERVER_URL: "https://api.yourdomain.com",
  RAZORPAY_KEY_ID: "rzp_live_...",          // optional
  RAZORPAY_VERIFY_URL: "https://api.yourdomain.com/..." // optional
};
```

Notes:
- `MAIL_SERVER_URL` must NOT end with `/`.
- `RAZORPAY_KEY_ID` is public.
- `RAZORPAY_VERIFY_URL` must point to a backend endpoint that verifies payments.

---

## 2) Backend: run `server/index.js` on Hostinger VPS

### 2.1 Point a subdomain to your VPS (recommended)
Create DNS record:
- `api.yourdomain.com` → `A` record → `YOUR_VPS_IP`

Wait for DNS to propagate.

### 2.2 SSH into your VPS
```bash
ssh root@YOUR_VPS_IP
```

### 2.3 Install Node.js LTS + build tools (Ubuntu/Debian)
```bash
apt update
apt -y install curl ca-certificates git
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt -y install nodejs
node -v
npm -v
```

### 2.4 Upload backend code to VPS
Recommended folder:
```bash
mkdir -p /opt/ayurmitti
cd /opt/ayurmitti
```

Option A (recommended): clone your repo:
```bash
git clone <YOUR_GIT_REPO_URL> .
```

Option B: upload via SFTP (FileZilla/WinSCP):
- Upload the whole project folder to `/opt/ayurmitti/`

### 2.5 Install dependencies
```bash
cd /opt/ayurmitti
npm install --omit=dev
```

### 2.6 Create the VPS `.env` (THIS is where credentials go)
Create `/opt/ayurmitti/server/.env`:
```bash
nano /opt/ayurmitti/server/.env
```

Example:
```env
PORT=8787
CORS_ORIGIN=https://yourdomain.com

SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
SMTP_FROM=no-reply@yourdomain.com
```

### 2.7 Test backend locally on VPS
```bash
cd /opt/ayurmitti
node server/index.js
```
In another SSH session:
```bash
curl http://127.0.0.1:8787/api/health
```
Then stop the server with `Ctrl+C`.

### 2.8 Run backend with systemd (auto-start + restart)
Create service file:
```bash
nano /etc/systemd/system/ayurmitti-mail.service
```

Paste:
```ini
[Unit]
Description=Ayurmitti Mail Server
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/ayurmitti
ExecStart=/usr/bin/node /opt/ayurmitti/server/index.js
Restart=always
RestartSec=3
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Enable + start:
```bash
systemctl daemon-reload
systemctl enable --now ayurmitti-mail
systemctl status ayurmitti-mail --no-pager
```
Logs:
```bash
journalctl -u ayurmitti-mail -f
```

---

## 3) Nginx reverse proxy + SSL for `api.yourdomain.com`

### 3.1 Install Nginx
```bash
apt -y install nginx
```

### 3.2 Create Nginx site
```bash
nano /etc/nginx/sites-available/ayurmitti-api
```

Paste (replace domain):
```nginx
server {
  listen 80;
  server_name api.yourdomain.com;

  location / {
    proxy_pass http://127.0.0.1:8787;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Enable + reload:
```bash
ln -sf /etc/nginx/sites-available/ayurmitti-api /etc/nginx/sites-enabled/ayurmitti-api
nginx -t
systemctl reload nginx
```

### 3.3 Add SSL (Let’s Encrypt)
```bash
apt -y install certbot python3-certbot-nginx
certbot --nginx -d api.yourdomain.com
```

Test renewal:
```bash
certbot renew --dry-run
```

---

## 4) Final wiring
- In Hostinger `public_html/config.js` set:
  - `MAIL_SERVER_URL: "https://api.yourdomain.com"`
- In VPS `/opt/ayurmitti/server/.env` set:
  - `CORS_ORIGIN=https://yourdomain.com`

Restart backend after `.env` changes:
```bash
systemctl restart ayurmitti-mail
```

---

## 5) Notes about Razorpay verification
This repo currently **references** a verification URL in the frontend, but the mail server (`server/index.js`) only exposes:
- `POST /api/send-order-confirmation`
- `POST /api/send-shipping-update`

If you want **secure online payments**, you need a separate backend endpoint that verifies Razorpay signatures. Do not do verification in the frontend.
