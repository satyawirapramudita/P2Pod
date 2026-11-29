import React, { useEffect, useRef, useState } from 'react';
import { Button, InputField, StatusBanner } from './ui/Primitives';
import { inferNetworkMode, NetworkConfigFields, NetworkMode } from './NetworkConfigFields';
import type { BridgeClientData } from '../hooks/useBridgeClient';

export interface ProfileSetupFormProps {
  bridge: BridgeClientData;
  submitLabel?: string;
  onCreated?: () => void;
}

export function ProfileSetupForm({
  bridge,
  submitLabel = 'Buat Profil & Buka Console',
  onCreated,
}: ProfileSetupFormProps): React.ReactElement {
  const defaultsApplied = useRef(false);
  const [displayName, setDisplayName] = useState('');
  const [networkMode, setNetworkMode] = useState<NetworkMode>('lan');
  const [dockerLanEnabled, setDockerLanEnabled] = useState(false);
  const [discoveryUrl, setDiscoveryUrl] = useState('http://localhost:4000');
  const [listenPort, setListenPort] = useState('5000');
  const [publicHost, setPublicHost] = useState('');
  const [publicPort, setPublicPort] = useState('');
  const [discoveryToken, setDiscoveryToken] = useState('');
  const [podUrl, setPodUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  useEffect(() => {
    if (!bridge.defaults || defaultsApplied.current) return;
    defaultsApplied.current = true;
    if (bridge.defaults.discoveryUrl) setDiscoveryUrl(bridge.defaults.discoveryUrl);
    if (bridge.defaults.listenPort) setListenPort(String(bridge.defaults.listenPort));
    if (bridge.defaults.publicHost) setPublicHost(bridge.defaults.publicHost);
    if (bridge.defaults.publicPort) setPublicPort(String(bridge.defaults.publicPort));
    const initialMode = inferNetworkMode({
      publicHost: bridge.defaults.publicHost,
      publicPort: bridge.defaults.publicPort,
    });
    setNetworkMode(initialMode);
    setDockerLanEnabled(Boolean(bridge.defaults.inDocker || bridge.defaults.publicHost));
  }, [bridge.defaults]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setFormError(null);
    setWarning(null);

    const name = displayName.trim();
    if (!name) {
      setFormError('Nama user wajib diisi.');
      return;
    }
    if (!discoveryUrl.trim()) {
      setFormError('URL Discovery Platform wajib diisi.');
      return;
    }

    const portNum = Number(listenPort);
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      setFormError('Port TCP harus berupa angka antara 1 sampai 65535.');
      return;
    }

    const keepManualHost = networkMode === 'internet' || dockerLanEnabled;
    const publicPortNum =
      networkMode === 'internet' && publicPort.trim() ? Number(publicPort) : undefined;
    if (
      publicPortNum !== undefined &&
      (!Number.isInteger(publicPortNum) || publicPortNum < 1 || publicPortNum > 65535)
    ) {
      setFormError('Port publik harus berupa angka antara 1 sampai 65535.');
      return;
    }

    try {
      const result = await bridge.createProfile({
        displayName: name,
        discoveryUrl: discoveryUrl.trim(),
        listenPort: portNum,
        publicHost: keepManualHost ? publicHost.trim() || undefined : undefined,
        publicPort: publicPortNum,
        discoveryToken:
          networkMode === 'internet' ? discoveryToken.trim() || undefined : undefined,
        podUrl: podUrl.trim() || undefined,
      });
      if (result.warning) setWarning(result.warning);
      onCreated?.();
    } catch (err: any) {
      setFormError(err?.message ?? 'Gagal membuat profil.');
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}
    >
      <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--ink-secondary)' }}>
        Buat identitas Ed25519 permanen di perangkat ini. Semua pengaturan lain bisa diubah lagi
        dari console.
      </p>

      <InputField
        label="Nama tampilan"
        placeholder="mis. satya"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        required
      />

      <NetworkConfigFields
        mode={networkMode}
        onModeChange={setNetworkMode}
        discoveryUrl={discoveryUrl}
        onDiscoveryUrlChange={setDiscoveryUrl}
        listenPort={listenPort}
        onListenPortChange={setListenPort}
        publicHost={publicHost}
        onPublicHostChange={setPublicHost}
        publicPort={publicPort}
        onPublicPortChange={setPublicPort}
        discoveryToken={discoveryToken}
        onDiscoveryTokenChange={setDiscoveryToken}
        discoveryTokenPlaceholder={
          bridge.defaults?.hasDiscoveryToken
            ? 'Diatur oleh environment'
            : 'Kosongkan jika discovery publik tanpa token'
        }
        dockerLanEnabled={dockerLanEnabled}
        onDockerLanToggle={setDockerLanEnabled}
        inDocker={bridge.defaults?.inDocker}
        onCheckDiscovery={bridge.checkDiscovery}
        onDetectPublicIp={bridge.detectPublicIp}
      />

      <InputField
        label="URL Solid Pod (opsional)"
        placeholder="http://localhost:3000/nama/ atau https://pod.example.com/"
        value={podUrl}
        onChange={(e) => setPodUrl(e.target.value)}
        helperText="Kosongkan untuk mulai tanpa Solid Pod. Login/link Pod bisa dilakukan dari console."
      />

      {warning ? (
        <StatusBanner tone="warning" title="Profil dibuat dengan catatan" description={warning} />
      ) : null}

      {formError ? (
        <StatusBanner tone="error" title="Setup gagal" description={formError} />
      ) : null}

      <div className="sg-row" style={{ justifyContent: 'flex-end' }}>
        <Button type="submit" variant="primary" disabled={bridge.profileBusy}>
          {bridge.profileBusy ? 'Membuat profil...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
