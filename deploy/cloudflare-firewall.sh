#!/usr/bin/env bash
set -euo pipefail

# ==========================================
# Cloudflare Origin Lockdown Firewall (UFW)
# Run on VPS 5.222.123.204 AFTER Cloudflare proxy is active.
# Restricts ports 80 & 443 to Cloudflare IPs only so attackers
# cannot bypass Cloudflare DDoS/WAF by hitting 5.222.123.204 directly.
# ==========================================

if [ "$(id -u)" -ne 0 ]; then
  echo "Please run as root (sudo ./deploy/cloudflare-firewall.sh)"
  exit 1
fi

echo "▶ Fetching official Cloudflare IPv4 & IPv6 ranges..."
CF_IPV4=$(curl -fsSL https://www.cloudflare.com/ips-v4)
CF_IPV6=$(curl -fsSL https://www.cloudflare.com/ips-v6)

echo "▶ Resetting UFW rules (keeping SSH open)..."
ufw --force reset
ufw default deny incoming
ufw default allow outgoing

# Always keep SSH allowed!
ufw allow OpenSSH

echo "▶ Allowing HTTP/HTTPS only from Cloudflare edge IPs..."
for ip in $CF_IPV4; do
  ufw allow from "$ip" to any port 80,443 proto tcp comment "Cloudflare IPv4"
done

for ip in $CF_IPV6; do
  ufw allow from "$ip" to any port 80,443 proto tcp comment "Cloudflare IPv6"
done

ufw --force enable
ufw status numbered

echo "✓ Origin lockdown complete! Only Cloudflare can reach ports 80/443 on 5.222.123.204."
