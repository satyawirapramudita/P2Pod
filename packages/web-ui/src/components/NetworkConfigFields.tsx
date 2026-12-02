import React, { useState } from 'react';
import { Button, InputField, StatusBanner, Tabs } from './ui/Primitives';
import type { ProbeResult } from '../types/bridge';

export type NetworkMode = 'lan' | 'internet';

export function isPrivateLanHost(host: string): boolean {
  const clean = host.trim().replace(/^\[|\]$/g, '').toLowerCase();
  if (!clean) return false;
  if (clean === 'localhost' || clean === '::1') return true;
  const parts = clean.split('.');
  if (parts.length !== 4 || parts.some((p) => !/^\d+$/.test(p))) return false;
  const [a, b] = parts.map(Number);
  return (
    a === 10 ||
    a === 127 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254)
  );
}

export function inferNetworkMode(params: {
  publicHost?: string;
  publicPort?: number | string;
  hasToken?: boolean;
}): NetworkMode {
  const host = (params.publicHost ?? '').trim();
  const hasPublicPort = Boolean(String(params.publicPort ?? '').trim());
  if (hasPublicPort || params.hasToken) return 'internet';
  if (host && !isPrivateLanHost(host)) return 'internet';
  return 'lan';
}

export interface NetworkConfigFieldsProps {
  mode: NetworkMode;
  onModeChange: (mode: NetworkMode) => void;
  discoveryUrl: string;
  onDiscoveryUrlChange: (value: string) => void;
  listenPort: string;
  onListenPortChange: (value: string) => void;
  publicHost: string;
  onPublicHostChange: (value: string) => void;
  publicPort: string;
  onPublicPortChange: (value: string) => void;
  discoveryToken: string;
  onDiscoveryTokenChange: (value: string) => void;
  discoveryTokenPlaceholder: string;
  dockerLanEnabled: boolean;
  onDockerLanToggle: (enabled: boolean) => void;
  inDocker?: boolean;
  onCheckDiscovery: (url: string) => Promise<{ url: string; ok: boolean; error?: string }>;
  onDetectPublicIp: () => Promise<string | null>;
  onProbePublic?: () => Promise<void>;
  probeBusy?: boolean;
  probeResult?: ProbeResult | null;
}

export function NetworkConfigFields({
  mode,
  onModeChange,
  discoveryUrl,
  onDiscoveryUrlChange,
  listenPort,
  onListenPortChange,
  publicHost,
  onPublicHostChange,
  publicPort,
  onPublicPortChange,
  discoveryToken,
  onDiscoveryTokenChange,
  discoveryTokenPlaceholder,
  dockerLanEnabled,
  onDockerLanToggle,
  inDocker,
  onCheckDiscovery,
  onDetectPublicIp,
  onProbePublic,
  probeBusy = false,
  probeResult = null,
}: NetworkConfigFieldsProps): React.ReactElement {
  const [checkState, setCheckState] = useState<{ status: 'idle' | 'ok' | 'error'; message?: string }>({
    status: 'idle',
  });
  const [checkingDiscovery, setCheckingDiscovery] = useState(false);
  const [detectingIp, setDetectingIp] = useState(false);

  const handleCheck = async (): Promise<void> => {
    if (!discoveryUrl.trim()) {
      setCheckState({ status: 'error', message: 'URL discovery wajib diisi.' });
      return;
    }
    setCheckingDiscovery(true);
    setCheckState({ status: 'idle' });
    try {
      const result = await onCheckDiscovery(discoveryUrl);
      setCheckState(
        result.ok
          ? { status: 'ok', message: `Discovery terjangkau: ${result.url}` }
          : { status: 'error', message: result.error ?? 'Discovery tidak menjawab.' }
      );
    } catch (err: any) {
      setCheckState({ status: 'error', message: err?.message ?? 'Gagal memeriksa discovery.' });
    } finally {
      setCheckingDiscovery(false);
    }
  };

  const handleDetectIp = async (): Promise<void> => {
    setDetectingIp(true);
    try {
      const ip = await onDetectPublicIp();
      if (ip) onPublicHostChange(ip);
    } finally {
      setDetectingIp(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
      <div className="ui-field">
        <span className="ui-field__label">Mode Jaringan</span>
        <Tabs
          ariaLabel="Pilih mode jaringan 1 jaringan LAN atau lintas internet"
          activeTab={mode}
          onSelect={onModeChange}
          tabs={[
            { id: 'lan', label: '1 Jaringan (LAN)' },
            { id: 'internet', label: 'Lintas Internet' },
          ]}
        />
      </div>

      <div className="network-mode-panel">
        <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--ink-secondary)' }}>
          {mode === 'lan'
            ? 'Untuk chat antar laptop di Wi-Fi atau hotspot yang sama. Cukup isi URL Discovery dan Port TCP.'
            : 'Untuk chat lintas jaringan atau internet. Atur port forwarding pada router atau VPS, lalu isi alamat publik.'}
        </p>

        <InputField
          label="URL Discovery Platform"
          placeholder={
            mode === 'lan'
              ? 'http://localhost:4000 atau http://192.168.1.10:4000'
              : 'https://discovery.example.com atau http://203.0.113.10:4000'
          }
          value={discoveryUrl}
          onChange={(e) => {
            onDiscoveryUrlChange(e.target.value);
            setCheckState({ status: 'idle' });
          }}
          helperText="Semua peer yang ingin saling menemukan harus memakai server Discovery yang sama."
          required
        />

        <div className="sg-row">
          <Button
            variant="secondary"
            size="sm"
            disabled={checkingDiscovery}
            onClick={() => void handleCheck()}
          >
            {checkingDiscovery ? '[MEMERIKSA...]' : '[CEK DISCOVERY]'}
          </Button>
          {checkState.status !== 'idle' ? (
            <span
              style={{
                fontSize: '0.75rem',
                color: checkState.status === 'ok' ? 'var(--status-success)' : 'var(--status-danger)',
              }}
            >
              {checkState.message}
            </span>
          ) : null}
        </div>

        {mode === 'lan' ? (
          <>
            <InputField
              label="Port TCP listener"
              type="number"
              min={1}
              max={65535}
              value={listenPort}
              onChange={(e) => onListenPortChange(e.target.value)}
              helperText="Port lokal untuk menerima koneksi chat masuk (default 5000)."
              required
            />

            <label className="ui-check-row">
              <input
                type="checkbox"
                checked={dockerLanEnabled}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onDockerLanToggle(checked);
                  if (!checked) {
                    onPublicHostChange('');
                    onPublicPortChange('');
                  }
                }}
              />
              <span>
                {inDocker
                  ? 'Berjalan di Docker: atur IP Wi-Fi/LAN laptop agar peer lain bisa menghubungi'
                  : 'Pakai Docker di laptop ini? Atur IP Wi-Fi/LAN laptop secara manual'}
              </span>
            </label>

            {dockerLanEnabled ? (
              <InputField
                label="IP Wi-Fi / LAN Laptop (Docker)"
                placeholder="mis. 192.168.1.25 atau 10.249.18.134"
                value={publicHost}
                onChange={(e) => onPublicHostChange(e.target.value)}
                helperText="Cek lewat ipconfig di Windows atau ifconfig di Mac/Linux. Jangan pakai IP publik ISP pada mode 1 jaringan."
              />
            ) : null}
          </>
        ) : (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 'var(--space-sm)',
              }}
            >
              <InputField
                label="Port TCP listener"
                type="number"
                min={1}
                max={65535}
                value={listenPort}
                onChange={(e) => onListenPortChange(e.target.value)}
                helperText="Port lokal node menerima TCP."
                required
              />
              <InputField
                label="Port publik (opsional)"
                type="number"
                min={1}
                max={65535}
                placeholder={listenPort || '5000'}
                value={publicPort}
                onChange={(e) => onPublicPortChange(e.target.value)}
                helperText="Kosongkan jika sama dengan port listener."
              />
            </div>

            <InputField
              label="Public host / IP"
              placeholder="mis. 203.0.113.10 atau p2pod.example.com"
              value={publicHost}
              onChange={(e) => onPublicHostChange(e.target.value)}
              helperText="Alamat publik atau domain yang mengarah ke port TCP Anda."
            />

            <div className="sg-row">
              <Button
                variant="secondary"
                size="sm"
                disabled={detectingIp}
                onClick={() => void handleDetectIp()}
              >
                {detectingIp ? '[MENDETEKSI...]' : '[DETEKSI IP PUBLIK]'}
              </Button>
              {onProbePublic ? (
                <Button variant="cyan" size="sm" disabled={probeBusy} onClick={() => void onProbePublic()}>
                  {probeBusy ? '[MENGUJI...]' : '[UJI PORT PUBLIK]'}
                </Button>
              ) : null}
              {probeResult ? (
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: probeResult.reachable ? 'var(--status-success)' : 'var(--status-danger)',
                  }}
                >
                  {probeResult.reachable
                    ? `Port terjangkau (${probeResult.host}:${probeResult.port})`
                    : `Tidak terjangkau: ${probeResult.error ?? 'timeout'}`}
                </span>
              ) : null}
            </div>

            {probeResult && !probeResult.reachable ? (
              <StatusBanner
                tone="warning"
                title="Port publik belum terjangkau"
                description="Periksa firewall, port-forward router (TCP listener ke host), dan pastikan public host/port benar. Jika di belakang CGNAT, koneksi masuk membutuhkan relay."
              />
            ) : null}

            <InputField
              label="Token Discovery (opsional)"
              type="password"
              placeholder={discoveryTokenPlaceholder}
              value={discoveryToken}
              onChange={(e) => onDiscoveryTokenChange(e.target.value)}
            />
          </>
        )}
      </div>
    </div>
  );
}
