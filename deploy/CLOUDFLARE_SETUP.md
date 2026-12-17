# Cloudflare Setup Guide for `zavixtechnologies.com` (`5.222.123.204`)

This guide puts Cloudflare's free DDoS protection, WAF, and CDN in front of your VPS while preventing attackers from bypassing Cloudflare via the raw IP `5.222.123.204`.

## 1. Add Domain to Cloudflare & Set DNS Records

1. Add `zavixtechnologies.com` in the Cloudflare Dashboard (Free plan) and update your domain registrar's nameservers to the two Cloudflare nameservers provided.
2. In **DNS → Records**, configure:

| Type | Name | Content | Proxy Status |
| --- | --- | --- | --- |
| `A` | `@` | `5.222.123.204` | **Proxied** (Orange Cloud) |
| `A` | `www` | `5.222.123.204` | **Proxied** (Orange Cloud) |

> **Tip**: During the very first Caddy HTTPS certificate issuance, if Let's Encrypt HTTP-01 fails while proxied, temporarily switch `@` and `www` to **DNS Only (Grey Cloud)** for 2 minutes until `https://zavixtechnologies.com` loads with a valid certificate, then switch back to **Proxied (Orange Cloud)**.

## 2. SSL/TLS Settings

In **SSL/TLS → Overview**:
- Encryption mode: **Full (Strict)** (never use "Flexible" — it causes redirect loops and insecure origin traffic).

In **SSL/TLS → Edge Certificates**:
- **Always Use HTTPS**: `ON`
- **Automatic HTTPS Rewrites**: `ON`
- **Minimum TLS Version**: `TLS 1.2`

## 3. Security & WAF Rules (Stop Attacks & Bots)

In **Security → Bots**:
- **Bot Fight Mode**: `ON`

In **Security → WAF → Custom Rules**, add these two free rules:

1. **Protect Admin Portal**
   - Expression: `(http.request.uri.path contains "/admin") or (http.request.uri.path contains "/api/admin")`
   - Action: **Managed Challenge** (or allow only your own IP/country and block everyone else!)
2. **Block Bad Paths / Scanner Noise**
   - Expression: `(http.request.uri.path contains "/wp-admin") or (http.request.uri.path contains "/wp-login") or (http.request.uri.path contains ".env") or (http.request.uri.path contains ".git")`
   - Action: **Block**

## 4. Caching Rules

In **Caching → Cache Rules**:
- **Bypass API & Admin**:
  - Expression: `(http.request.uri.path starts_with "/api/") or (http.request.uri.path starts_with "/admin")`
  - Cache eligibility: **Bypass cache**
- Static frontend assets (`/assets/*`) are automatically cached at Cloudflare's edge with Vite's content-hashed filenames.

## 5. Lock Down VPS Firewall (`5.222.123.204`) to Cloudflare Only

Once `https://zavixtechnologies.com` is live through Cloudflare, run the included firewall script on your VPS so attackers cannot hit `5.222.123.204` directly:

```bash
ssh root@5.222.123.204 "cd /opt/zavix-web && chmod +x deploy/cloudflare-firewall.sh && ./deploy/cloudflare-firewall.sh"
```

> **Note on Docker + UFW**: Docker modifies `iptables` directly for published container ports. To ensure UFW blocks direct non-Cloudflare traffic to Docker port `80`/`443`, either install `ufw-docker` or add a Cloudflare IP allowlist in your VPS provider's **Cloud Firewall** (recommended — zero iptables conflicts and blocks DDoS traffic before it even reaches the VPS network interface!).
