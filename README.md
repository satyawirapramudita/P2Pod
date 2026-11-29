# P2Pod

P2Pod is a decentralized peer-to-peer chat application. Messages travel directly between peers over encrypted TCP; a lightweight **Discovery Platform** only maps a Peer ID to a reachable host/port. Conversation history stays local and can optionally be backed up to a Solid Pod.

The **web UI is the primary interface**. The CLI remains available for hosting the Discovery Platform and for advanced/headless operation. See [CLI.md](CLI.md) for every command.

## Roles

| Role | What it does |
|---|---|
| **Discovery Platform** | Stateless Express service + web status dashboard (`:4000`) that maps `Peer ID -> host:port`. Never stores messages. |
| **P2Pod app** | Serves the local web UI (`:3333`), runs the P2P node (`:5000`), encrypts chat with ECDH + AES-256-GCM, and stores history locally. |
| **Solid Pod (optional)** | Solid-compatible storage for JSON-LD chat archives and WebID identity linking (uses local OIDC callback `:3888`). |

The web UI binds to `127.0.0.1` only. Peers connect to the app's TCP port, not to the UI.

## Quick start with Docker

1. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

2. Edit `.env`:

   - `PUBLIC_HOST` — the address other peers should dial: the Docker host's LAN IP for same-network chat, or a public IP/DNS name for cross-network chat.
   - `P2P_PORT` — the TCP port exposed by your router or firewall (usually `5000`).
   - `DISCOVERY_URL` — keep `http://discovery:4000` if this machine also hosts Discovery (`--profile host`), or set it to the host's LAN/public URL (e.g. `http://192.168.1.20:4000`) when running client-only.
   - `DISCOVERY_TOKEN` — optional shared secret for a public discovery server.

3. Build and start based on your role:

   - **Host machine** (runs Discovery + your P2Pod app):
     ```bash
     docker compose --profile host up -d --build
     ```
   - **Peer / client-only machine** (runs only your P2Pod app; connects to an existing Discovery host):
     ```bash
     docker compose up -d --build
     ```
   - **Discovery-only server** (dedicated VPS/host with no local chat app):
     ```bash
     docker compose up -d --build discovery
     ```

4. Open the UI:

   ```text
   http://127.0.0.1:3333
   ```

5. Complete the first-run wizard in the browser: pick **`1 Jaringan (LAN)`** or **`Lintas Internet`**, enter your name and Discovery URL, and optionally link a Solid Pod.

If ports `3333` / `3888` / `4000` / `5000` are already used by a local dev process, change `UI_PORT`, `OIDC_CALLBACK_PORT`, `DISCOVERY_PORT`, or `P2P_PORT` in `.env` before starting, or stop the old process.

Check status:

```bash
docker compose ps
docker compose logs -f app
docker compose logs -f discovery
```

Stop:

```bash
docker compose --profile host down
```

Chat history, profiles, and optional local Pod data live in the `p2pod-data` volume.

## Quick start without Docker

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run build
```

Start the Discovery Platform in one terminal (host machine only):

```bash
npm run discovery
```

Open `http://127.0.0.1:4000/` in your browser at any time to see the Discovery status dashboard, registered peers, and copyable LAN URLs.

Start the peer app (`npm run user:web`) on each machine:

```bash
npm run user:web
```

Open `http://127.0.0.1:3333` and create your profile in the UI.

## Step-by-step: Same-network chat (2 laptops on Wi-Fi / LAN)

For testing on the same Wi-Fi or mobile hotspot, running without Docker (`npm run discovery` + `npm run user:web`) is the simplest option because Node detects your real Wi-Fi IP directly.

### Laptop A (Host: Discovery + Peer A)

1. Allow TCP ports `4000` (Discovery) and `5000` (P2P) on Laptop A's firewall (see firewall commands below; use `-Profile Any` on Windows if the Wi-Fi profile is Public).
2. Start Discovery (`npm run discovery`) or start Docker Host mode (`docker compose --profile host up -d --build` with `PUBLIC_HOST=<Laptop_A_WiFi_IP>` in `.env`).
3. Open the Discovery dashboard at `http://127.0.0.1:4000/` and click **`[SALIN URL]`** on your Wi-Fi interface row (e.g. `http://192.168.1.10:4000`) to share with Laptop B.
4. Start the P2Pod app (`npm run user:web` if not using Docker) and open `http://127.0.0.1:3333/`.
5. In the **`1 Jaringan (LAN)`** tab:
   - Enter your **Nama tampilan** (e.g. `alice`).
   - Keep **URL Discovery Platform** as `http://localhost:4000` (or `http://discovery:4000` in Docker).
   - Leave **Public host** disabled if running via `npm run user:web`. *(If using Docker, check the Docker LAN IP option and enter Laptop A's Wi-Fi IP from `ipconfig`.)*
   - Click **`[CEK DISCOVERY]`** to verify green status, then click **`Buat Profil & Buka Console`**.

### Laptop B (Peer / Client-only)

1. Allow TCP port `5000` in Laptop B's firewall if Laptop B will also accept incoming connections.
2. Start only the client app:
   - Without Docker: `npm run user:web`
   - With Docker: `docker compose up -d --build` *(starts `app` only without an idle `discovery` container)*
3. Open `http://127.0.0.1:3333/` on Laptop B and stay on the **`1 Jaringan (LAN)`** tab:
   - Enter your **Nama tampilan** (e.g. `bob`).
   - Paste Laptop A's LAN Discovery URL (`http://192.168.1.10:4000`) into **URL Discovery Platform**. *(Do not use `localhost` or `172.x` Docker IPs.)*
   - If Laptop B is also using Docker, check the Docker LAN IP option and enter Laptop B's Wi-Fi IP.
   - Click **`[CEK DISCOVERY]`**, then **`Buat Profil & Buka Console`**.
4. In Console left pane **`01 // PEERS`** (`Online` tab), click **`[SEGARKAN]`** and click Laptop A's card (**`CONNECT`**) to start E2EE chat. *(Or click **`[+HOST]`** to connect directly by LAN IP + port `5000` + Peer ID without Discovery.)*

> Note: Campus or public Wi-Fi (`10.x.x.x`) sometimes enables Client/AP Isolation, which causes timeouts even with firewalls open. If `Test-NetConnection <Host_IP> -Port 4000` times out after allowing firewall rules, connect both laptops to a mobile hotspot instead.

## Chatting across different networks

Direct TCP chat needs an inbound path to the peer's TCP listener. Public IP alone is not enough — the port must also be reachable.

For a typical home setup:

1. Host the Discovery Platform on a public VPS or forward TCP `4000` to the discovery host.
2. Forward your app's TCP port (`5000` by default) on your router to the machine running the app.
3. In Setup or the Console **`[NETWORK]`** modal, switch to the **`Lintas Internet`** tab and set:
   - **Public host / IP** — your public IP (or click **`[DETEKSI IP PUBLIK]`**) or DNS name.
   - **Port publik** — the external port (leave blank if it matches your TCP listener port).
4. Ask the other peer to do the same.
5. Click **`[UJI PORT PUBLIK]`** in the **`[NETWORK]`** modal (or **`[CEK PORT]`** on the Discovery dashboard at `http://<discovery-host>:4000/`) to test inbound TCP reachability.

Firewall examples:

```bash
# Linux (ufw)
sudo ufw allow 4000/tcp
sudo ufw allow 5000/tcp
```

```powershell
# Windows (run as Administrator)
New-NetFirewallRule -DisplayName "P2Pod Discovery 4000" -Direction Inbound -Protocol TCP -LocalPort 4000 -Action Allow -Profile Any
New-NetFirewallRule -DisplayName "P2Pod P2P 5000" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow -Profile Any
```

Notes:

- Both peers should forward the port for reliable two-way connections.
- If only one side is reachable, the unreachable side must initiate the connection.
- **CGNAT** users cannot receive inbound connections without a relay. This version does not include a relay.
- The web UI is intentionally local-only. On a remote Docker host, use an SSH tunnel:

  ```bash
  ssh -L 3333:127.0.0.1:3333 user@your-server
  ```

  Then open `http://127.0.0.1:3333` on your machine.

### Using a separate public discovery server

Run only the discovery service on a public host:

```bash
docker compose up -d discovery
```

On each user's machine, run the app with the public discovery URL:

```bash
P2P_DISCOVERY_URL=https://discovery.example.com npm run user:web
```

If the discovery server is behind a reverse proxy, set `TRUST_PROXY=1` and use HTTPS in `P2P_DISCOVERY_URL`.

## What you can do in the UI

- **First run** — create an Ed25519 identity and profile.
- **Online peers** — see peers registered on the same discovery server.
- **Chat** — connect, send E2EE messages, disconnect, reconnect.
- **Direct connect** — connect by hostname/IP + TCP port + Peer ID without discovery.
- **Offline archive** — read locally stored conversation history while peers are offline.
- **Network settings** — change discovery URL, listener port, public endpoint, and discovery token.
- **Profiles** — create, switch, and delete local identities.
- **Solid Pod** — log in, link the Ed25519 identity to a WebID, and sync archives.
- **Topology/logs** — inspect the local peer graph and system log.

## Storage and security

- Identity keys are generated and stored locally; Peer ID is the Ed25519 public key.
- Session keys use ephemeral ECDH P-256; every chat message uses AES-256-GCM.
- Both peers sign the session transcript, so a man-in-the-middle is detected.
- The Discovery Platform only sees Peer ID, display name, WebID (optional), and endpoint metadata.
- Local chat history is written to disk immediately (local-first, crash-safe).
- Solid Pod sync is optional and disabled if no Pod is configured.
- The UI is served only on loopback. The P2P listener is the only port that needs public exposure.

## CLI

The complete, action-oriented CLI reference is in [CLI.md](CLI.md). This includes:

- discovery setup and options
- app/UI startup
- profile creation and management
- chat and direct-connect fallback commands
- Solid Pod commands
- Docker commands
- all flags and troubleshooting commands

## Project structure

```text
packages/
├── shared/              # protocol + discovery API types
├── discovery-platform/  # discovery server
├── user-client/         # peer daemon, WebBridge, local storage, Solid modules
└── web-ui/              # React + Vite web console
scripts/                 # generic Pod setup/stop and CSS patch
Dockerfile               # multi-target discovery/web images
docker-compose.yml       # public discovery + local UI app
```

## Development checks

```bash
npm run typecheck
npm run build
```

Docker health checks are defined in `docker-compose.yml`.

## License

MIT