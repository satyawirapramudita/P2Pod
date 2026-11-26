'use strict';

/**
 * Detect this machine's LAN IPv4 and write it into .env as PUBLIC_HOST.
 *
 * Run this on the HOST (not inside a container). Docker Desktop hides the host's
 * LAN IP from containers, so the containerised app cannot detect it — but a
 * process on the host can.
 *
 * Usage:
 *   node scripts/detect-host-ip.cjs            # write PUBLIC_HOST=<lan-ip> into .env
 *   node scripts/detect-host-ip.cjs --print    # print the detected IP only
 *   node scripts/detect-host-ip.cjs --ip 1.2.3.4   # use an explicit value
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT, '.env');

function isIpv4(addr) {
  return addr.family === 'IPv4' || addr.family === 4;
}

function detectLanIp() {
  const candidates = [];
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    for (const a of addrs || []) {
      if (!isIpv4(a) || a.internal) continue;
      if (a.address.startsWith('169.254.')) continue; // APIPA / link-local
      candidates.push({ name, ip: a.address });
    }
  }
  if (candidates.length === 0) return null;
  // Exclude virtual adapters (WSL/Hyper-V/VPN/Docker), then prefer Wi-Fi/Ethernet.
  const isVirtual = (name) =>
    /vethernet|wsl|hyper-?v|virtual|docker|tailscale|zerotier|vpn|loopback|bluetooth|tap|tun/i.test(name);
  const rank = (name) => {
    if (isVirtual(name)) return 2;
    if (/wi-?fi|wlan|wireless|ethernet|en\d|eth\d/i.test(name)) return 0;
    return 1;
  };
  candidates.sort((a, b) => rank(a.name) - rank(b.name));
  return candidates[0].ip;
}

function parseArgs(argv) {
  const args = { print: false, ip: undefined };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--print') args.print = true;
    else if (argv[i] === '--ip') args.ip = argv[++i];
    else if (argv[i].startsWith('--ip=')) args.ip = argv[i].slice(5);
  }
  return args;
}

function writeEnvPublicHost(ip) {
  const line = `PUBLIC_HOST=${ip}`;
  let content = fs.existsSync(ENV_PATH) ? fs.readFileSync(ENV_PATH, 'utf8') : '';
  if (/^PUBLIC_HOST=.*$/m.test(content)) {
    content = content.replace(/^PUBLIC_HOST=.*$/m, line);
  } else {
    if (content.length > 0 && !content.endsWith('\n')) content += '\n';
    content += `${line}\n`;
  }
  fs.writeFileSync(ENV_PATH, content);
}

function main() {
  const args = parseArgs(process.argv);
  const ip = args.ip || detectLanIp();
  if (!ip) {
    console.error('[host:ip] Tidak ada alamat IPv4 LAN yang terdeteksi.');
    process.exit(1);
  }
  if (args.print) {
    console.log(ip);
    return;
  }
  writeEnvPublicHost(ip);
  console.log(`[host:ip] PUBLIC_HOST=${ip} ditulis ke ${ENV_PATH}`);
  console.log('[host:ip] Jalankan: docker compose up -d --build');
}

main();
