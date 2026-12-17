# Deploying Zavix Technologies to VPS (`5.222.123.204`)

## 1. One-time VPS Preparation (Ubuntu / Debian)

SSH into your VPS:
```bash
ssh root@5.222.123.204
```

Install Docker & Docker Compose plugin, and open ports 22, 80, and 443:
```bash
curl -fsSL https://get.docker.com | sh
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable
```

## 2. Point DNS Records

At your domain registrar for `zavixtechnologies.com`, add:

| Type | Name | Value | TTL |
| --- | --- | --- | --- |
| `A` | `@` | `5.222.123.204` | Auto / 300 |
| `A` | `www` | `5.222.123.204` | Auto / 300 |

Once DNS propagates, Caddy automatically issues and renews free Let's Encrypt HTTPS certificates. Before DNS propagates, the site is also reachable over HTTP at `http://5.222.123.204`.

## 3. Deploy from Your Local Machine

From the project root:
```bash
chmod +x deploy/deploy.sh
VPS_USER=root ./deploy/deploy.sh
```

## 4. Owner Admin Account & Optional SMTP Config

There is **no public signup**. Only the single owner account can sign in to `/admin`:

- **Set credentials on the VPS** in `/opt/zavix-web/.env` (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`) before first boot, **or** provision/reset anytime over SSH:
  ```bash
  ssh root@5.222.123.204 "cd /opt/zavix-web && docker compose exec web node server/reset-admin.mjs admin@zavixtechnologies.com 'YourStrongPass123' 'Boniface Mbogho'"
  ```
- **Optional SMTP Alerts**: Edit `/opt/zavix-web/.env` to set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `NOTIFY_EMAIL`, then run `docker compose up -d`.

## 5. Backups & Maintenance

All SQLite data (`zavix.db`) and uploaded CVs/project attachments live in the Docker volume `zavix_data`.
- View logs: `docker compose logs -f web caddy`
- Health check: `curl -fsS https://zavixtechnologies.com/api/health`
