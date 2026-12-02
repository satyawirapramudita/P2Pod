import React, { useEffect, useRef, useState } from 'react';
import { Button, InputField, SelectField, StatusBanner, Tabs } from './ui/Primitives';
import { inferNetworkMode, NetworkConfigFields, NetworkMode } from './NetworkConfigFields';
import type { BridgeClientData } from '../hooks/useBridgeClient';

export type AccountEntryMode = 'pod' | 'local';

export interface ProfileSetupFormProps {
  bridge: BridgeClientData;
  submitLabel?: string;
  onCreated?: () => void;
}

export function ProfileSetupForm({
  bridge,
  submitLabel,
  onCreated,
}: ProfileSetupFormProps): React.ReactElement {
  const defaultsApplied = useRef(false);
  const completedHandled = useRef(false);
  const [entryMode, setEntryMode] = useState<AccountEntryMode>('pod');
  const [podAuthMode, setPodAuthMode] = useState<'browser' | 'account'>('browser');
  const [podIssuer, setPodIssuer] = useState('https://solidcommunity.net');
  const [podEmail, setPodEmail] = useState('');
  const [podPassword, setPodPassword] = useState('');
  const [podUrlOverride, setPodUrlOverride] = useState('');

  const [displayName, setDisplayName] = useState('');
  const [networkMode, setNetworkMode] = useState<NetworkMode>('lan');
  const [dockerLanEnabled, setDockerLanEnabled] = useState(false);
  const [discoveryUrl, setDiscoveryUrl] = useState('http://localhost:4000');
  const [listenPort, setListenPort] = useState('5000');
  const [publicHost, setPublicHost] = useState('');
  const [publicPort, setPublicPort] = useState('');
  const [discoveryToken, setDiscoveryToken] = useState('');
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
    if (!bridge.defaults.publicHost && bridge.defaults.inDocker) {
      void bridge.detectHost().then((result) => {
        if (result.host) {
          setPublicHost((current) => current || (result.host as string));
        }
      });
    }
  }, [bridge.defaults]);

  useEffect(() => {
    if (bridge.podLogin.status === 'completed' && !completedHandled.current) {
      completedHandled.current = true;
      onCreated?.();
    } else if (bridge.podLogin.status !== 'completed') {
      completedHandled.current = false;
    }
  }, [bridge.podLogin.status, onCreated]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setFormError(null);
    setWarning(null);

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

    const resolvedPublicHost = keepManualHost ? publicHost.trim() : '';
    const resolvedToken =
      networkMode === 'internet' ? discoveryToken.trim() || undefined : undefined;

    if (entryMode === 'pod') {
      if (!podIssuer.trim()) {
        setFormError('URL Solid Provider wajib diisi.');
        return;
      }
      if (podAuthMode === 'account' && (!podEmail.trim() || !podPassword)) {
        setFormError('Email dan password akun Solid Pod wajib diisi.');
        return;
      }
      try {
        await bridge.startPodOnboard({
          mode: podAuthMode,
          issuerUrl: podIssuer.trim(),
          email: podAuthMode === 'account' ? podEmail.trim() : undefined,
          password: podAuthMode === 'account' ? podPassword : undefined,
          podUrl: podUrlOverride.trim() || undefined,
          displayName: displayName.trim() || undefined,
          discoveryUrl: discoveryUrl.trim(),
          listenPort: portNum,
          publicHost: resolvedPublicHost,
          publicPort: publicPortNum,
          discoveryToken: resolvedToken,
        });
        if (podAuthMode === 'account') {
          onCreated?.();
        }
      } catch (err: any) {
        setFormError(err?.message ?? 'Login Solid Pod gagal.');
      }
      return;
    }

    const name = displayName.trim();
    if (!name) {
      setFormError('Nama tampilan wajib diisi untuk mode lokal.');
      return;
    }

    try {
      const result = await bridge.createProfile({
        displayName: name,
        discoveryUrl: discoveryUrl.trim(),
        listenPort: portNum,
        publicHost: resolvedPublicHost,
        publicPort: publicPortNum,
        discoveryToken: resolvedToken,
      });
      if (result.warning) setWarning(result.warning);
      onCreated?.();
    } catch (err: any) {
      setFormError(err?.message ?? 'Gagal membuat profil.');
    }
  };

  const buttonText =
    submitLabel ??
    (entryMode === 'pod'
      ? podAuthMode === 'browser'
        ? 'Login Solid Pod (Browser) & Masuk'
        : 'Login Akun Pod & Masuk'
      : 'Buat Akun Lokal & Masuk');

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}
    >
      <div className="ui-field">
        <span className="ui-field__label">Jalur Masuk Akun</span>
        <Tabs
          ariaLabel="Pilih masuk dengan Solid Pod atau buat akun lokal tanpa Pod"
          activeTab={entryMode}
          onSelect={(mode) => {
            setEntryMode(mode);
            setFormError(null);
            bridge.resetPodLogin();
          }}
          tabs={[
            { id: 'pod', label: 'Masuk dengan Solid Pod' },
            { id: 'local', label: 'Mode Lokal (Tanpa Pod)' },
          ]}
        />
      </div>

      <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--ink-secondary)' }}>
        {entryMode === 'pod'
          ? 'Tautkan 1 Solid Pod ke profil perangkat ini. WebID diverifikasi dengan kunci Ed25519 dan riwayat chat otomatis disinkronkan ke Pod Anda.'
          : 'Mulai cepat tanpa akun cloud. Identitas Ed25519 dan riwayat chat tersimpan lokal, dan bisa dihubungkan ke Solid Pod kapan saja nanti.'}
      </p>

      {entryMode === 'pod' ? (
        <div className="network-mode-panel">
          <SelectField
            label="Metode Login Solid"
            value={podAuthMode}
            onChange={(e) => setPodAuthMode(e.target.value as 'browser' | 'account')}
            options={[
              { value: 'browser', label: 'Browser OIDC (solidcommunity.net / Solid-OIDC)' },
              { value: 'account', label: 'Email & Password (Community Solid Server)' },
            ]}
          />

          <InputField
            label="URL Solid Provider / Issuer"
            placeholder="https://solidcommunity.net atau http://localhost:3000"
            value={podIssuer}
            onChange={(e) => setPodIssuer(e.target.value)}
            required
          />

          {podAuthMode === 'account' ? (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: 'var(--space-sm)',
                }}
              >
                <InputField
                  label="Email Akun Solid"
                  type="email"
                  placeholder="nama@example.com"
                  value={podEmail}
                  onChange={(e) => setPodEmail(e.target.value)}
                  required
                />
                <InputField
                  label="Password"
                  type="password"
                  value={podPassword}
                  onChange={(e) => setPodPassword(e.target.value)}
                  required
                />
              </div>
              <InputField
                label="URL Solid Pod (opsional)"
                placeholder="Kosongkan untuk deteksi otomatis dari WebID"
                value={podUrlOverride}
                onChange={(e) => setPodUrlOverride(e.target.value)}
              />
            </>
          ) : null}

          <InputField
            label="Nama tampilan (opsional)"
            placeholder="Kosongkan untuk memakai nama dari WebID Solid"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            helperText="Jika Solid Pod sudah pernah ditautkan ke profil di perangkat ini, sistem otomatis masuk ke profil tersebut."
          />
        </div>
      ) : (
        <InputField
          label="Nama tampilan"
          placeholder="mis. satya"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
        />
      )}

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

      {entryMode === 'pod' && bridge.podLogin.status === 'awaiting_browser' ? (
        <StatusBanner
          tone="warning"
          title="Menunggu Otorisasi di Browser..."
          description="Selesaikan login pada provider Solid lalu klik Authorize untuk menautkan akun ke profil ini."
        />
      ) : null}

      {entryMode === 'pod' && bridge.podLogin.status === 'awaiting_browser' && bridge.podLogin.authUrl ? (
        <div className="sg-row">
          <a
            href={bridge.podLogin.authUrl}
            target="_blank"
            rel="noreferrer"
            className="ui-btn ui-btn--cyan ui-btn--sm"
          >
            Buka Halaman Login Solid
          </a>
        </div>
      ) : null}

      {entryMode === 'pod' && bridge.podLogin.status === 'linking' ? (
        <StatusBanner
          title="Menautkan Identitas ke Solid Pod..."
          description="Menulis klaim Ed25519 dan menyiapkan console Anda."
        />
      ) : null}

      {warning ? (
        <StatusBanner tone="warning" title="Profil dibuat dengan catatan" description={warning} />
      ) : null}

      {formError ? (
        <StatusBanner tone="error" title="Setup gagal" description={formError} />
      ) : null}

      <div className="sg-row" style={{ justifyContent: 'flex-end' }}>
        <Button type="submit" variant="primary" disabled={bridge.profileBusy}>
          {bridge.profileBusy
            ? entryMode === 'pod'
              ? 'Memproses Solid Pod...'
              : 'Membuat profil...'
            : buttonText}
        </Button>
      </div>
    </form>
  );
}
