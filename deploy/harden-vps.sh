#!/usr/bin/env bash
set -euo pipefail

# ==========================================
# Reusable Ubuntu/Debian VPS Security Hardening Script
# Works on both Zavix (5.222.123.204) and PlanIT AI servers.
#
# Usage (run as root on the VPS):
#   sudo bash deploy/harden-vps.sh
# ==========================================

if [ "$(id -u)" -ne 0 ]; then
  echo "Error: Please run as root (sudo bash deploy/harden-vps.sh)"
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive

echo "▶ [1/6] Updating package index & installing security tools..."
apt-get update -qq
apt-get install -y -qq fail2ban unattended-upgrades apt-listchanges curl ca-certificates

echo "▶ [2/6] Configuring Fail2Ban for SSH..."
cat >/etc/fail2ban/jail.d/sshd.local <<'EOF'
[sshd]
enabled = true
port = ssh
backend = systemd
maxretry = 4
findtime = 10m
bantime = 1h
EOF
systemctl enable --now fail2ban
systemctl restart fail2ban

echo "▶ [3/6] Enabling automatic security updates (unattended-upgrades)..."
dpkg-reconfigure -fnoninteractive unattended-upgrades || true
systemctl enable --now unattended-upgrades

echo "▶ [4/6] Applying kernel network hardening (SYN flood & spoof protection)..."
cat >/etc/sysctl.d/99-vps-hardening.conf <<'EOF'
# Protect against SYN flood attacks
net.ipv4.tcp_syncookies = 1
net.ipv4.tcp_max_syn_backlog = 4096

# Disable ICMP redirects & source routing
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0
net.ipv6.conf.all.accept_redirects = 0
net.ipv6.conf.default.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.all.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0

# Reverse path filtering & ignore broadcast pings
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.default.rp_filter = 1
net.ipv4.icmp_echo_ignore_broadcasts = 1
EOF
sysctl --system >/dev/null

echo "▶ [5/6] Hardening SSH (key-only authentication)..."
KEY_FOUND=false
if [ -s /root/.ssh/authorized_keys ]; then
  KEY_FOUND=true
fi
for home_dir in /home/*; do
  if [ -s "${home_dir}/.ssh/authorized_keys" ]; then
    KEY_FOUND=true
  fi
done

if [ "$KEY_FOUND" = true ]; then
  mkdir -p /etc/ssh/sshd_config.d
  cat >/etc/ssh/sshd_config.d/99-vps-hardening.conf <<'EOF'
PermitRootLogin prohibit-password
PasswordAuthentication no
KbdInteractiveAuthentication no
ChallengeResponseAuthentication no
PubkeyAuthentication yes
MaxAuthTries 4
X11Forwarding no
ClientAliveInterval 300
ClientAliveCountMax 2
EOF
  if sshd -t; then
    systemctl reload ssh 2>/dev/null || systemctl reload sshd
    echo "✓ SSH locked down to key-only authentication."
  else
    rm -f /etc/ssh/sshd_config.d/99-vps-hardening.conf
    echo "⚠ sshd config test failed — reverted SSH hardening to prevent lockout."
    exit 1
  fi
else
  echo "⚠ SKIPPED disabling SSH password auth: no SSH keys found in authorized_keys!"
  echo "  First run from your laptop:  ssh-copy-id root@<SERVER_IP>"
  echo "  Then re-run this script to disable password logins safely."
fi

echo "▶ [6/6] Securing .env files & installing daily backup cron..."
for env_file in /opt/*/.env /opt/*/.env.production; do
  if [ -f "$env_file" ]; then
    chmod 600 "$env_file"
    echo "  chmod 600 $env_file"
  fi
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -f "${SCRIPT_DIR}/backup.sh" ]; then
  install -m 750 "${SCRIPT_DIR}/backup.sh" /usr/local/bin/vps-backup.sh
  cat >/etc/cron.d/vps-daily-backup <<'EOF'
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin
0 3 * * * root /usr/local/bin/vps-backup.sh >> /var/log/vps-backup.log 2>&1
EOF
  chmod 644 /etc/cron.d/vps-daily-backup
  echo "✓ Installed daily 03:00 AM backup job (/usr/local/bin/vps-backup.sh)."
fi

echo ""
echo "=========================================="
echo "✓ VPS Hardening Complete!"
echo "  - Fail2Ban: $(systemctl is-active fail2ban)"
echo "  - Unattended Upgrades: $(systemctl is-active unattended-upgrades)"
echo "  - Next: Restrict ports 80/443 to Cloudflare IPs in your Cloud Firewall"
echo "    (or run deploy/cloudflare-firewall.sh)."
echo "=========================================="
