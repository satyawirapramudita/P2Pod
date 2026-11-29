// packages/discovery-platform/src/dashboard.ts
// Halaman status HTML ringan untuk Discovery Platform (selaras dengan tema CRT P2Pod di DESIGN.md).

export interface DiscoveryLanEndpoint {
  name: string;
  ip: string;
  url: string;
}

export interface DiscoveryPeerSnapshot {
  peerId: string;
  displayName?: string;
  webId?: string;
  publicEndpoint: string;
  observedIp: string;
  advertised: boolean;
  lastSeen: number;
  reachable?: boolean;
  lastProbeAt?: number;
}

export interface DiscoveryStatusSnapshot {
  ok: boolean;
  port: number;
  uptimeSeconds: number;
  peerTtlSeconds: number;
  tokenRequired: boolean;
  allowAdvertise: boolean;
  trustProxy: boolean;
  publicUrl: string | null;
  lanUrls: DiscoveryLanEndpoint[];
  peers: DiscoveryPeerSnapshot[];
}

export function renderDiscoveryDashboardHtml(): string {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>P2Pod Discovery Platform</title>
  <style>
    :root {
      --surface-canvas: #080b16;
      --surface-card: #0e1426;
      --surface-elevated: #161f38;
      --surface-muted: #11182e;
      --ink-primary: #f2f5ff;
      --ink-secondary: #a9b4d4;
      --ink-muted: #7d8bb3;
      --accent-primary: #ff3d9a;
      --accent-primary-hover: #ff6bb5;
      --accent-secondary: #00e5ff;
      --accent-on-primary: #080b16;
      --border-default: #526391;
      --border-strong: #ff3d9a;
      --focus-ring: #00e5ff;
      --status-success: #22e566;
      --status-warning: #ffd12a;
      --status-danger: #ff4d5e;
      --shadow-color: #02040a;
      --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: var(--font-mono);
      font-size: 1rem;
      line-height: 1.5;
      color: var(--ink-primary);
      background-color: var(--surface-canvas);
      background-image:
        linear-gradient(to right, rgba(82, 99, 145, 0.14) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(82, 99, 145, 0.14) 1px, transparent 1px);
      background-size: 24px 24px;
    }

    a {
      color: var(--accent-secondary);
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    :focus-visible {
      outline: 2px solid var(--focus-ring);
      outline-offset: 2px;
    }

    .shell {
      max-width: 1120px;
      margin: 0 auto;
      padding: 20px 16px 36px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .hud-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 16px;
      background: var(--surface-card);
      border: 2px solid var(--border-default);
      border-radius: 4px;
      box-shadow: 4px 4px 0 var(--shadow-color);
    }

    .brand {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    .brand-title {
      margin: 0;
      font-size: clamp(1.1rem, 2.2vw, 1.4rem);
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .brand-slash {
      color: var(--accent-primary);
    }

    .brand-sub {
      margin: 0;
      font-size: 0.875rem;
      color: var(--ink-secondary);
    }

    .header-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 44px;
      padding: 8px 14px;
      font-family: var(--font-mono);
      font-size: 0.875rem;
      font-weight: 600;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: var(--ink-primary);
      background: var(--surface-elevated);
      border: 2px solid var(--border-default);
      border-radius: 2px;
      box-shadow: 3px 3px 0 var(--shadow-color);
      cursor: pointer;
      transition: transform 120ms cubic-bezier(0.2, 0, 0, 1), box-shadow 120ms cubic-bezier(0.2, 0, 0, 1);
    }

    .btn:hover:not(:disabled) {
      transform: translate(-2px, -2px);
      box-shadow: 5px 5px 0 var(--shadow-color);
    }

    .btn:active:not(:disabled) {
      transform: translate(2px, 2px);
      box-shadow: 1px 1px 0 var(--shadow-color);
    }

    .btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
      box-shadow: none;
    }

    .btn-primary {
      background: var(--accent-primary);
      border-color: var(--accent-primary);
      color: var(--accent-on-primary);
    }

    .btn-primary:hover:not(:disabled) {
      background: var(--accent-primary-hover);
      border-color: var(--accent-primary-hover);
    }

    .btn-cyan {
      background: var(--accent-secondary);
      border-color: var(--accent-secondary);
      color: var(--accent-on-primary);
    }

    .tag {
      display: inline-block;
      padding: 2px 8px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
      background: var(--surface-muted);
      color: var(--ink-primary);
      border: 1px solid var(--border-default);
    }

    .tag-ok {
      background: var(--status-success);
      color: var(--accent-on-primary);
      border-color: var(--status-success);
    }

    .tag-warn {
      background: var(--status-warning);
      color: var(--accent-on-primary);
      border-color: var(--status-warning);
    }

    .tag-danger {
      background: var(--status-danger);
      color: var(--accent-on-primary);
      border-color: var(--status-danger);
    }

    .tag-cyan {
      background: var(--accent-secondary);
      color: var(--accent-on-primary);
      border-color: var(--accent-secondary);
    }

    .grid-top {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
      gap: 16px;
    }

    .window {
      background: var(--surface-card);
      border: 2px solid var(--border-default);
      border-radius: 4px;
      box-shadow: 4px 4px 0 var(--shadow-color);
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .window-magenta {
      border-color: var(--border-strong);
    }

    .window-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 14px;
      background: var(--surface-elevated);
      border-bottom: 2px solid var(--border-default);
    }

    .window-title-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .dots {
      display: inline-flex;
      gap: 5px;
      flex-shrink: 0;
    }

    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--border-default);
    }

    .dot-a { background: var(--accent-primary); }
    .dot-b { background: var(--accent-secondary); }

    .window-title {
      margin: 0;
      font-size: 0.9375rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .window-body {
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: 0;
    }

    .window-foot {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 14px;
      background: var(--surface-muted);
      border-top: 1px solid var(--border-default);
      font-size: 0.75rem;
      color: var(--ink-secondary);
    }

    .endpoint-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .endpoint-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      background: var(--surface-canvas);
      border: 2px solid var(--border-default);
    }

    .endpoint-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      flex: 1 1 220px;
    }

    .endpoint-label {
      font-size: 0.75rem;
      color: var(--ink-secondary);
      text-transform: uppercase;
    }

    .endpoint-url {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--ink-primary);
      word-break: break-all;
    }

    .kv-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .kv-box {
      padding: 10px 12px;
      background: var(--surface-canvas);
      border: 1px solid var(--border-default);
      min-width: 0;
    }

    .kv-key {
      font-size: 0.75rem;
      color: var(--ink-secondary);
      text-transform: uppercase;
    }

    .kv-val {
      margin-top: 2px;
      font-size: 1rem;
      font-weight: 700;
      color: var(--ink-primary);
    }

    .notice {
      padding: 12px;
      background: var(--surface-muted);
      border: 2px solid var(--border-default);
      font-size: 0.875rem;
      color: var(--ink-secondary);
    }

    .notice-error {
      border-color: var(--status-danger);
      color: var(--ink-primary);
    }

    .peer-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .peer-card {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px;
      background: var(--surface-canvas);
      border: 2px solid var(--border-default);
    }

    .peer-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
      flex: 1 1 260px;
    }

    .peer-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .peer-name {
      font-size: 1rem;
      font-weight: 700;
      color: var(--ink-primary);
    }

    .peer-sub {
      font-size: 0.8125rem;
      color: var(--ink-secondary);
      word-break: break-all;
    }

    .peer-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .hint-text {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--ink-secondary);
    }

    @media (max-width: 820px) {
      .grid-top {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 520px) {
      .kv-grid {
        grid-template-columns: 1fr;
      }
      .shell {
        padding: 14px 12px 28px;
      }
      .window-bar {
        flex-wrap: wrap;
      }
      .window-title {
        font-size: 0.875rem;
        white-space: normal;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .btn {
        transition: none;
      }
    }
  </style>
</head>
<body>
  <main class="shell">
    <header class="hud-header">
      <div class="brand">
        <h1 class="brand-title">P2POD <span class="brand-slash">//</span> DISCOVERY PLATFORM</h1>
        <p class="brand-sub">Direktori Peer ID ke host:port. Tidak menyimpan atau membaca isi pesan chat.</p>
      </div>
      <div class="header-actions">
        <span id="status-badge" class="tag tag-ok">ONLINE</span>
        <button id="btn-auto" type="button" class="btn">AUTO: ON</button>
        <button id="btn-refresh" type="button" class="btn btn-primary">SEGARKAN</button>
      </div>
    </header>

    <div id="error-box" class="notice notice-error" hidden></div>

    <section class="grid-top" aria-label="Alamat dan status server Discovery">
      <article class="window window-magenta">
        <div class="window-bar">
          <div class="window-title-wrap">
            <span class="dots" aria-hidden="true">
              <span class="dot dot-a"></span>
              <span class="dot dot-b"></span>
              <span class="dot"></span>
            </span>
            <h2 class="window-title">01 // URL DISCOVERY</h2>
          </div>
          <span class="tag tag-cyan" id="port-badge">PORT :4000</span>
        </div>
        <div class="window-body">
          <p class="hint-text">
            Salin salah satu URL di bawah ini, lalu tempel ke kolom <strong>URL Discovery Platform</strong> pada Web UI peer lain.
          </p>
          <div id="endpoints-container" class="endpoint-list">
            <div class="notice">Memuat daftar alamat jaringan Discovery...</div>
          </div>
          <p class="hint-text" id="docker-hint">
            Catatan: bila server berjalan di dalam Docker, bagikan IP Wi-Fi atau LAN mesin host (atau atur PUBLIC_HOST di .env), bukan IP internal bridge container.
          </p>
        </div>
        <div class="window-foot">
          <span>ENDPOINT API: <a href="/health">/health</a> | <a href="/peers">/peers</a></span>
          <span id="last-updated">DIPERBARUI: -</span>
        </div>
      </article>

      <article class="window">
        <div class="window-bar">
          <div class="window-title-wrap">
            <span class="dots" aria-hidden="true">
              <span class="dot dot-a"></span>
              <span class="dot dot-b"></span>
              <span class="dot"></span>
            </span>
            <h2 class="window-title">02 // STATUS SERVER</h2>
          </div>
        </div>
        <div class="window-body">
          <div class="kv-grid">
            <div class="kv-box">
              <div class="kv-key">PEER TERDAFTAR</div>
              <div class="kv-val" id="stat-peers">-</div>
            </div>
            <div class="kv-box">
              <div class="kv-key">UPTIME</div>
              <div class="kv-val" id="stat-uptime">-</div>
            </div>
            <div class="kv-box">
              <div class="kv-key">TOKEN DISCOVERY</div>
              <div class="kv-val" id="stat-token">-</div>
            </div>
            <div class="kv-box">
              <div class="kv-key">ADVERTISE PUBLIC HOST</div>
              <div class="kv-val" id="stat-advertise">-</div>
            </div>
          </div>
          <div class="notice" id="ttl-note">
            TTL pendaftaran peer: 60 detik (diperbarui otomatis oleh heartbeat klien).
          </div>
        </div>
        <div class="window-foot">
          <span>STATELESS RENDEZVOUS</span>
          <span id="proxy-note">TRUST_PROXY: OFF</span>
        </div>
      </article>
    </section>

    <section class="window" aria-label="Daftar peer online">
      <div class="window-bar">
        <div class="window-title-wrap">
          <span class="dots" aria-hidden="true">
            <span class="dot dot-a"></span>
            <span class="dot dot-b"></span>
            <span class="dot"></span>
          </span>
          <h2 class="window-title">03 // PEER ONLINE SAAT INI</h2>
        </div>
        <span class="tag" id="peers-count-tag">0 PEER</span>
      </div>
      <div class="window-body">
        <div id="peers-container" class="peer-list">
          <div class="notice">Memuat daftar peer dari Discovery...</div>
        </div>
      </div>
      <div class="window-foot">
        <span>KLIK [CEK PORT] UNTUK UJI JALUR TCP MASUK KE PEER</span>
        <span id="poll-state">POLLING: 5 DETIK</span>
      </div>
    </section>
  </main>

  <script>
    (function () {
      const endpointsEl = document.getElementById('endpoints-container');
      const peersEl = document.getElementById('peers-container');
      const errorBoxEl = document.getElementById('error-box');
      const statusBadgeEl = document.getElementById('status-badge');
      const portBadgeEl = document.getElementById('port-badge');
      const peersCountTagEl = document.getElementById('peers-count-tag');
      const lastUpdatedEl = document.getElementById('last-updated');
      const statPeersEl = document.getElementById('stat-peers');
      const statUptimeEl = document.getElementById('stat-uptime');
      const statTokenEl = document.getElementById('stat-token');
      const statAdvertiseEl = document.getElementById('stat-advertise');
      const ttlNoteEl = document.getElementById('ttl-note');
      const proxyNoteEl = document.getElementById('proxy-note');
      const pollStateEl = document.getElementById('poll-state');
      const btnRefresh = document.getElementById('btn-refresh');
      const btnAuto = document.getElementById('btn-auto');

      let autoRefresh = true;
      let timerId = null;
      let inFlightStatus = null;
      let probeMessages = {};

      function clearChildren(node) {
        while (node.firstChild) node.removeChild(node.firstChild);
      }

      function formatUptime(sec) {
        if (sec < 60) return sec + ' dtk';
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        if (m < 60) return m + 'm ' + s + 'd';
        const h = Math.floor(m / 60);
        return h + 'j ' + (m % 60) + 'm';
      }

      function formatSeen(ts) {
        const diff = Math.max(0, Math.round((Date.now() - ts) / 1000));
        return diff + ' dtk lalu';
      }

      function copyText(text, btn) {
        const setDone = function () {
          const prev = btn.textContent;
          btn.textContent = '[DISALIN]';
          setTimeout(function () {
            btn.textContent = prev;
          }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(setDone).catch(function () {
            fallbackCopy(text, setDone);
          });
        } else {
          fallbackCopy(text, setDone);
        }
      }

      function fallbackCopy(text, done) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
        } catch (_err) {
          // abaikan jika clipboard diblokir browser
        }
        document.body.removeChild(ta);
        done();
      }

      function makeEndpointRow(label, url, primary) {
        const row = document.createElement('div');
        row.className = 'endpoint-row';

        const meta = document.createElement('div');
        meta.className = 'endpoint-meta';

        const lbl = document.createElement('span');
        lbl.className = 'endpoint-label';
        lbl.textContent = label;

        const val = document.createElement('span');
        val.className = 'endpoint-url';
        val.textContent = url;

        meta.appendChild(lbl);
        meta.appendChild(val);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = primary ? 'btn btn-cyan' : 'btn';
        btn.textContent = '[SALIN URL]';
        btn.addEventListener('click', function () {
          copyText(url, btn);
        });

        row.appendChild(meta);
        row.appendChild(btn);
        return row;
      }

      function renderEndpoints(data) {
        clearChildren(endpointsEl);
        let added = 0;

        if (data.publicUrl) {
          endpointsEl.appendChild(makeEndpointRow('PUBLIC URL (TERKONFIGURASI)', data.publicUrl, true));
          added++;
        }

        if (Array.isArray(data.lanUrls)) {
          data.lanUrls.forEach(function (item, idx) {
            endpointsEl.appendChild(
              makeEndpointRow('INTERFACE: ' + item.name, item.url, !data.publicUrl && idx === 0)
            );
            added++;
          });
        }

        endpointsEl.appendChild(makeEndpointRow('LOKAL (MESIN YANG SAMA)', 'http://localhost:' + data.port, false));

        if (added === 0) {
          const note = document.createElement('div');
          note.className = 'notice';
          note.textContent = 'Tidak ada alamat LAN eksternal terdeteksi. Gunakan http://localhost:' + data.port + ' di mesin ini.';
          endpointsEl.appendChild(note);
        }
      }

      function probePeer(peerId, btn) {
        btn.disabled = true;
        btn.textContent = '[MENGUJI...]';
        fetch('/probe/' + encodeURIComponent(peerId))
          .then(function (r) { return r.json(); })
          .then(function (res) {
            probeMessages[peerId] = res.reachable
              ? 'Terjangkau (' + res.host + ':' + res.port + ')'
              : 'Gagal: ' + (res.error || 'tidak terjangkau');
            return loadStatus();
          })
          .catch(function (err) {
            probeMessages[peerId] = 'Error probe: ' + (err && err.message ? err.message : 'gagal');
            btn.disabled = false;
            btn.textContent = '[CEK PORT]';
          });
      }

      function renderPeers(peers) {
        clearChildren(peersEl);
        peersCountTagEl.textContent = peers.length + ' PEER';

        if (!peers || peers.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'notice';
          empty.textContent = 'Belum ada peer terdaftar. Jalankan P2Pod app dan arahkan URL Discovery ke salah satu alamat di atas.';
          peersEl.appendChild(empty);
          return;
        }

        peers.forEach(function (peer) {
          const card = document.createElement('div');
          card.className = 'peer-card';

          const info = document.createElement('div');
          info.className = 'peer-info';

          const head = document.createElement('div');
          head.className = 'peer-head';

          const name = document.createElement('span');
          name.className = 'peer-name';
          name.textContent = peer.displayName || '(tanpa nama)';
          head.appendChild(name);

          const reachTag = document.createElement('span');
          if (peer.reachable === true) {
            reachTag.className = 'tag tag-ok';
            reachTag.textContent = 'PORT OK';
          } else if (peer.reachable === false) {
            reachTag.className = 'tag tag-danger';
            reachTag.textContent = 'PORT TERTUTUP';
          } else {
            reachTag.className = 'tag';
            reachTag.textContent = 'BELUM DIUJI';
          }
          head.appendChild(reachTag);

          if (peer.advertised) {
            const adv = document.createElement('span');
            adv.className = 'tag tag-cyan';
            adv.textContent = 'ADVERTISED';
            head.appendChild(adv);
          }

          info.appendChild(head);

          const ep = document.createElement('div');
          ep.className = 'peer-sub';
          ep.textContent = 'ENDPOINT: ' + peer.publicEndpoint + ' | OBSERVED: ' + peer.observedIp + ' | HEARTBEAT: ' + formatSeen(peer.lastSeen);
          info.appendChild(ep);

          const pid = document.createElement('div');
          pid.className = 'peer-sub';
          pid.textContent = 'PEER_ID: ' + peer.peerId + (peer.webId ? ' | WEBID: ' + peer.webId : '');
          info.appendChild(pid);

          if (probeMessages[peer.peerId]) {
            const msg = document.createElement('div');
            msg.className = 'peer-sub';
            msg.textContent = 'HASIL UJI: ' + probeMessages[peer.peerId];
            info.appendChild(msg);
          }

          const actions = document.createElement('div');
          actions.className = 'peer-actions';

          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'btn';
          copyBtn.textContent = '[SALIN PEER ID]';
          copyBtn.addEventListener('click', function () {
            copyText(peer.peerId, copyBtn);
          });

          const probeBtn = document.createElement('button');
          probeBtn.type = 'button';
          probeBtn.className = 'btn btn-cyan';
          probeBtn.textContent = '[CEK PORT]';
          probeBtn.addEventListener('click', function () {
            probePeer(peer.peerId, probeBtn);
          });

          actions.appendChild(copyBtn);
          actions.appendChild(probeBtn);

          card.appendChild(info);
          card.appendChild(actions);
          peersEl.appendChild(card);
        });
      }

      function loadStatus() {
        if (inFlightStatus) return inFlightStatus;
        btnRefresh.disabled = true;
        inFlightStatus = fetch('/status')
          .then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          })
          .then(function (data) {
            errorBoxEl.hidden = true;
            statusBadgeEl.className = 'tag tag-ok';
            statusBadgeEl.textContent = 'ONLINE';
            portBadgeEl.textContent = 'PORT :' + data.port;
            statPeersEl.textContent = String(data.peers.length);
            statUptimeEl.textContent = formatUptime(data.uptimeSeconds || 0);
            statTokenEl.textContent = data.tokenRequired ? 'AKTIF (WAJIB)' : 'TIDAK ADA';
            statAdvertiseEl.textContent = data.allowAdvertise ? 'DIIZINKAN' : 'DIBATASI';
            ttlNoteEl.textContent = 'TTL pendaftaran peer: ' + data.peerTtlSeconds + ' detik (diperbarui otomatis oleh heartbeat klien).';
            proxyNoteEl.textContent = 'TRUST_PROXY: ' + (data.trustProxy ? 'ON' : 'OFF');
            lastUpdatedEl.textContent = 'DIPERBARUI: ' + new Date().toLocaleTimeString();

            renderEndpoints(data);
            renderPeers(data.peers || []);
          })
          .catch(function (err) {
            statusBadgeEl.className = 'tag tag-danger';
            statusBadgeEl.textContent = 'TERPUTUS';
            errorBoxEl.hidden = false;
            errorBoxEl.textContent = 'Gagal memuat status Discovery: ' + (err && err.message ? err.message : 'server tidak merespons') + '. Klik SEGARKAN untuk mencoba lagi.';
          })
          .finally(function () {
            inFlightStatus = null;
            btnRefresh.disabled = false;
          });
        return inFlightStatus;
      }

      function schedulePolling() {
        if (timerId) clearInterval(timerId);
        if (autoRefresh) {
          timerId = setInterval(loadStatus, 5000);
          pollStateEl.textContent = 'POLLING: 5 DETIK';
          btnAuto.textContent = 'AUTO: ON';
        } else {
          pollStateEl.textContent = 'POLLING: MANUAL';
          btnAuto.textContent = 'AUTO: OFF';
        }
      }

      btnRefresh.addEventListener('click', function () {
        loadStatus();
      });

      btnAuto.addEventListener('click', function () {
        autoRefresh = !autoRefresh;
        schedulePolling();
      });

      loadStatus();
      schedulePolling();
    })();
  </script>
</body>
</html>`;
}
