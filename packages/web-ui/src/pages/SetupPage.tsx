import React from 'react';
import {
  Button,
  CrtWindowFrame,
  PixelIdenticon,
  StatusBanner,
  SyntaxTagBadge,
} from '../components/ui/Primitives';
import { ProfileSetupForm } from '../components/ProfileSetupForm';
import type { BridgeClientData } from '../hooks/useBridgeClient';

export interface SetupPageProps {
  bridge: BridgeClientData;
}

export function SetupPage({ bridge }: SetupPageProps): React.ReactElement {
  const existingProfiles = bridge.profiles.filter((p) => p.complete);
  const authInfoIdx = existingProfiles.length > 0 ? '03' : '02';
  const netInfoIdx = existingProfiles.length > 0 ? '04' : '03';

  return (
    <main className="console-shell">
      <header className="console-hud-header">
        <div className="console-brand-group">
          <PixelIdenticon seed="p2pod-first-run" size={36} />
          <div>
            <div className="console-wordmark">
              <span>P2POD</span>
              <span className="console-wordmark-slash">//</span>
              <span>FIRST RUN</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)' }}>
              Web UI lokal | identitas Ed25519 | chat E2EE
            </div>
          </div>
          <SyntaxTagBadge label="SETUP MODE" tone="warning" />
        </div>
      </header>

      {!bridge.wsConnected ? (
        <StatusBanner
          tone="warning"
          title="Daemon Lokal Belum Terhubung"
          description="Pastikan aplikasi P2Pod berjalan (npm run user:web atau Docker) dan UI dibuka di http://127.0.0.1:3333. WebSocket akan mencoba menyambung ulang otomatis."
          actionLabel="Muat Ulang"
          onAction={() => window.location.reload()}
        />
      ) : null}

      {bridge.bridgeError ? (
        <StatusBanner
          tone="error"
          title="Kendala Setup"
          description={bridge.bridgeError}
          actionLabel="Tutup Pesan"
          onAction={bridge.clearBridgeError}
        />
      ) : null}

      <div className="setup-grid">
        <CrtWindowFrame
          title="01 // MASUK ATAU BUAT AKUN"
          variant="magenta"
          fill
          statusBarLeft="UI LOKAL: 127.0.0.1"
          statusBarRight="1 SOLID POD = 1 PROFIL"
        >
          <ProfileSetupForm bridge={bridge} />
        </CrtWindowFrame>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {existingProfiles.length > 0 ? (
            <CrtWindowFrame
              title="02 // AKUN DI PERANGKAT INI"
              statusBarLeft={`${existingProfiles.length} PROFIL SIAP`}
              statusBarRight="LOCAL + POD"
            >
              <div className="roster-list">
                {existingProfiles.map((prof) => (
                  <div
                    key={prof.homeDir}
                    className="roster-item"
                    style={{ alignItems: 'center', justifyContent: 'space-between' }}
                  >
                    <div className="roster-item__main">
                      <PixelIdenticon seed={prof.fingerprint} size={32} />
                      <div className="roster-item__info">
                        <div className="roster-item__name">{prof.name}</div>
                        <div className="roster-item__sub">
                          {prof.pod?.enabled
                            ? `POD: ${prof.pod.webId ?? prof.pod.podUrl ?? 'terhubung'}`
                            : 'MODE: LOKAL SAJA'}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="cyan"
                      size="sm"
                      disabled={bridge.profileBusy}
                      onClick={() => void bridge.switchProfile(prof.homeDir)}
                    >
                      MASUK
                    </Button>
                  </div>
                ))}
              </div>
            </CrtWindowFrame>
          ) : null}

          <CrtWindowFrame title={`${authInfoIdx} // DUA JALUR MASUK`} statusBarLeft="HYBRID AUTH" statusBarRight="E2EE">
            <ol
              style={{
                margin: 0,
                paddingLeft: '1.2rem',
                fontSize: '0.8125rem',
                color: 'var(--ink-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-xs)',
              }}
            >
              <li>Pilih Masuk dengan Solid Pod untuk menautkan WebID dan backup cloud, atau Mode Lokal untuk chat offline/LAN tanpa akun cloud.</li>
              <li>Setiap 1 Solid Pod terikat ke 1 profil di perangkat ini agar riwayat tidak bercampur.</li>
              <li>Isi URL Discovery Platform yang sama dengan peer lain (gunakan tab 1 Jaringan untuk Wi-Fi yang sama).</li>
              <li>Akun lokal selalu bisa ditautkan ke Solid Pod nanti melalui panel [SOLID POD] di console.</li>
            </ol>
          </CrtWindowFrame>

          <CrtWindowFrame title={`${netInfoIdx} // LINTAS JARINGAN`} statusBarLeft="PUBLIC IP" statusBarRight="PORT FORWARD">
            <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--ink-secondary)' }}>
              Chat langsung memerlukan port TCP yang bisa dijangkau dari luar. Discovery hanya
              memetakan Peer ID ke alamat; pesan tetap terenkripsi end-to-end dan tidak disimpan
              di server discovery.
            </p>
            <p style={{ margin: 'var(--space-sm) 0 0', fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
              Tanpa port forwarding, peer masih bisa chat pada jaringan lokal. CGNAT memerlukan
              relay (belum termasuk dalam versi ini).
            </p>
          </CrtWindowFrame>
        </div>
      </div>
    </main>
  );
}
