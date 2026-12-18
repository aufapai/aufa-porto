import React, { useState } from 'react';
import { adminAuth, mediaStore, settingsStore } from '../../utils/adminStore';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useTheme } from '../../hooks/useTheme';
import IconPickerModal from './IconPickerModal';

const PANEL_LABELS = [
  { key: 'hero', label: 'Welcome / Hero Window' },
  { key: 'systemDialog', label: 'System Message Dialog' },
  { key: 'pictureViewer', label: 'Picture Viewer Window' },
  { key: 'nowPlaying', label: 'Now Playing Widget' },
  { key: 'portfolio', label: 'Portfolio Explorer' },
  { key: 'about', label: 'About & CV Window' },
  { key: 'blog', label: 'Blog Reader Window' },
  { key: 'wordDoc', label: 'MS Word Document Reader' },
  { key: 'contact', label: 'Contact Messenger' },
  { key: 'startMenu', label: 'Start Menu -> Control Panel' },
];

export const SettingsCategoryEditor = ({ section }) => {
  const { settings, updateSettings } = useSiteSettings();
  const { theme, setTheme } = useTheme();
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(settings)));
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [pickerKey, setPickerKey] = useState(null);
  const [uploadingField, setUploadingField] = useState('');

  // Security Center local state
  const [secForm, setSecForm] = useState({
    newEmail: settings?.seoGeo?.email || 'aufatea1@gmail.com',
    currentPassword: '',
    newPassword: '',
  });
  const [secMsg, setSecMsg] = useState('');

  const handleSaveSettings = async () => {
    setSaving(true);
    setStatusMsg('');
    const res = await updateSettings(draft);
    setSaving(false);
    if (res.ok) {
      setStatusMsg('Pengaturan berhasil disimpan ke Neon Postgres!');
    } else {
      setStatusMsg(`Gagal menyimpan: ${res.error}`);
    }
  };

  const handleImageUpload = async (group, field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(`${group}.${field}`);
    const res = await mediaStore.uploadImage(file);
    setUploadingField('');
    if (res.ok) {
      setDraft((prev) => ({
        ...prev,
        [group]: { ...(prev[group] || {}), [field]: res.url },
      }));
    } else {
      setStatusMsg(res.error);
    }
  };

  const handleSecuritySave = async (e) => {
    e.preventDefault();
    setSecMsg('');
    const res = await adminAuth.changePassword(secForm);
    if (res.ok) {
      setSecMsg(`Akun admin diperbarui (${res.email}).`);
      setSecForm((p) => ({ ...p, currentPassword: '', newPassword: '' }));
    } else {
      setSecMsg(`Error: ${res.error}`);
    }
  };

  const handleRunDbSetup = async () => {
    setSecMsg('Memeriksa & sinkronisasi skema Neon Postgres...');
    const res = await settingsStore.runSetup();
    if (res.ok) {
      setSecMsg(`Neon Postgres OK (${res.data?.tablesCreated || 9} tabel terverifikasi).`);
    } else {
      setSecMsg(`Setup gagal: ${res.data?.detail || res.data?.error || 'Periksa DATABASE_URL'}`);
    }
  };

  return (
    <div className="space-y-5">
      {statusMsg && (
        <div className="p-3 rounded border border-accent bg-accent/10 text-xs font-semibold text-ink">
          {statusMsg}
        </div>
      )}

      {section === 'appearance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs text-muted mb-1">SITE / OS NAME</label>
              <input
                value={draft.branding?.siteName || ''}
                onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, siteName: e.target.value } })}
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-muted mb-1">OWNER DISPLAY NAME</label>
              <input
                value={draft.branding?.ownerName || ''}
                onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, ownerName: e.target.value } })}
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-muted mb-1">ROLE / SUBTITLE</label>
              <input
                value={draft.branding?.ownerRole || ''}
                onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, ownerRole: e.target.value } })}
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-muted mb-1">LOCATION LABEL</label>
              <input
                value={draft.branding?.locationLabel || ''}
                onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, locationLabel: e.target.value } })}
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-muted mb-1">HERO HEADLINE</label>
            <input
              value={draft.branding?.heroTitle || ''}
              onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, heroTitle: e.target.value } })}
              className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-muted mb-1">TAGLINE</label>
            <input
              value={draft.branding?.tagline || ''}
              onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, tagline: e.target.value } })}
              className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-muted mb-1">HERO DESCRIPTION</label>
            <textarea
              rows={3}
              value={draft.branding?.heroDescription || ''}
              onChange={(e) => setDraft({ ...draft, branding: { ...draft.branding, heroDescription: e.target.value } })}
              className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
            />
          </div>

          {/* Theme Mode Toggle */}
          <div className="p-4 rounded border border-line bg-elevated flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm text-ink">Desktop Theme Mode</div>
              <div className="text-xs text-muted">Pilih Bliss Day (XP Luna) atau Night Aero (Vista)</div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setTheme('light');
                  setDraft({ ...draft, theme: { ...draft.theme, defaultMode: 'light' } });
                }}
                className={`px-3.5 py-1.5 text-xs font-bold ${theme === 'light' ? 'aero-btn' : 'aero-btn-secondary'}`}
              >
                Bliss Day
              </button>
              <button
                type="button"
                onClick={() => {
                  setTheme('dark');
                  setDraft({ ...draft, theme: { ...draft.theme, defaultMode: 'dark' } });
                }}
                className={`px-3.5 py-1.5 text-xs font-bold ${theme === 'dark' ? 'aero-btn' : 'aero-btn-secondary'}`}
              >
                Night Aero
              </button>
            </div>
          </div>

          {/* Editable Logos & Portraits */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { field: 'welcomeLogoUrl', label: 'Welcome Logo (Transparent PNG)' },
              { field: 'avatarUrl', label: 'User Avatar (Taskbar & Login)' },
              { field: 'cutoutPortraitUrl', label: 'Hero Cutout Portrait' },
              { field: 'casualPortraitUrl', label: 'Secondary / About Portrait' },
            ].map((item) => (
              <div key={item.field} className="p-3.5 rounded border border-line bg-elevated space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-ink font-semibold">{item.label}</span>
                  <label className="aero-btn-secondary cursor-pointer px-2.5 py-1 text-[11px] font-semibold">
                    {uploadingField === `branding.${item.field}` ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload('branding', item.field, e)}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  value={draft.branding?.[item.field] || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, [item.field]: e.target.value } })
                  }
                  className="w-full px-2.5 py-1.5 rounded bg-surface border border-line text-xs text-ink font-mono"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'icons' && (
        <div className="space-y-4">
          <p className="text-sm text-muted">
            Pilih ikon Windows XP dari pack bawaan atau upload ikon PNG 1:1 kustom untuk setiap jendela dan panel.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PANEL_LABELS.map((item) => {
              const iconUrl = draft.panelIcons?.[item.key] || '/icons/xp/Application Window.png';
              return (
                <div
                  key={item.key}
                  className="p-3.5 rounded border border-line bg-elevated flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded border border-line bg-surface flex items-center justify-center shrink-0">
                      <img src={iconUrl} alt={item.label} className="w-7 h-7 object-contain" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-ink truncate">{item.label}</div>
                      <div className="font-mono text-[10px] text-muted truncate">{iconUrl}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPickerKey(item.key)}
                    className="aero-btn-secondary px-3 py-1.5 text-xs font-semibold shrink-0"
                  >
                    Change Icon
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {section === 'welcome' && (
        <div className="space-y-4">
          <label className="flex items-center gap-2.5 p-3.5 rounded border border-line bg-elevated cursor-pointer">
            <input
              type="checkbox"
              checked={draft.welcomeScreen?.enabled !== false}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  welcomeScreen: { ...draft.welcomeScreen, enabled: e.target.checked },
                })
              }
              className="w-4 h-4"
            />
            <span className="text-sm font-semibold text-ink">
              Aktifkan Windows XP Welcome Screen saat pertama kali masuk website
            </span>
          </label>

          <label className="flex items-center gap-2.5 p-3.5 rounded border border-line bg-elevated cursor-pointer">
            <input
              type="checkbox"
              checked={draft.welcomeScreen?.soundEnabled !== false}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  welcomeScreen: { ...draft.welcomeScreen, soundEnabled: e.target.checked },
                })
              }
              className="w-4 h-4"
            />
            <span className="text-sm font-semibold text-ink">
              Putar suara startup Windows XP saat klik masuk / login
            </span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs text-muted mb-1">WELCOME TITLE</label>
              <input
                value={draft.welcomeScreen?.title || ''}
                onChange={(e) =>
                  setDraft({ ...draft, welcomeScreen: { ...draft.welcomeScreen, title: e.target.value } })
                }
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-muted mb-1">PROMPT INSTRUCTION</label>
              <input
                value={draft.welcomeScreen?.promptText || ''}
                onChange={(e) =>
                  setDraft({ ...draft, welcomeScreen: { ...draft.welcomeScreen, promptText: e.target.value } })
                }
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-muted mb-1">STARTUP AUDIO PATH / URL</label>
            <input
              value={draft.welcomeScreen?.soundUrl || ''}
              onChange={(e) =>
                setDraft({ ...draft, welcomeScreen: { ...draft.welcomeScreen, soundUrl: e.target.value } })
              }
              className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm font-mono text-ink"
            />
          </div>
        </div>
      )}

      {section === 'seo' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs text-muted mb-1">CANONICAL DOMAIN URL</label>
              <input
                value={draft.seoGeo?.canonicalUrl || ''}
                onChange={(e) => setDraft({ ...draft, seoGeo: { ...draft.seoGeo, canonicalUrl: e.target.value } })}
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm font-mono text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-muted mb-1">CONTACT EMAIL</label>
              <input
                value={draft.seoGeo?.email || ''}
                onChange={(e) => setDraft({ ...draft, seoGeo: { ...draft.seoGeo, email: e.target.value } })}
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs text-muted mb-1">DEFAULT META TITLE</label>
            <input
              value={draft.seoGeo?.metaTitle || ''}
              onChange={(e) => setDraft({ ...draft, seoGeo: { ...draft.seoGeo, metaTitle: e.target.value } })}
              className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
            />
          </div>

          <div>
            <label className="block font-mono text-xs text-muted mb-1">DEFAULT META DESCRIPTION (SEO &amp; GEO)</label>
            <textarea
              rows={3}
              value={draft.seoGeo?.metaDescription || ''}
              onChange={(e) =>
                setDraft({ ...draft, seoGeo: { ...draft.seoGeo, metaDescription: e.target.value } })
              }
              className="w-full px-3 py-2 rounded bg-elevated border border-line text-sm text-ink"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-xs text-muted mb-1">LINKEDIN URL</label>
              <input
                value={draft.seoGeo?.linkedinUrl || ''}
                onChange={(e) => setDraft({ ...draft, seoGeo: { ...draft.seoGeo, linkedinUrl: e.target.value } })}
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-xs font-mono text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-muted mb-1">INSTAGRAM URL</label>
              <input
                value={draft.seoGeo?.instagramUrl || ''}
                onChange={(e) => setDraft({ ...draft, seoGeo: { ...draft.seoGeo, instagramUrl: e.target.value } })}
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-xs font-mono text-ink"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-muted mb-1">LINKTREE / RESUME URL</label>
              <input
                value={draft.seoGeo?.linktreeUrl || ''}
                onChange={(e) => setDraft({ ...draft, seoGeo: { ...draft.seoGeo, linktreeUrl: e.target.value } })}
                className="w-full px-3 py-2 rounded bg-elevated border border-line text-xs font-mono text-ink"
              />
            </div>
          </div>
        </div>
      )}

      {section === 'security' && (
        <div className="space-y-6">
          {secMsg && (
            <div className="p-3 rounded border border-accent bg-accent/10 text-xs font-semibold text-ink">
              {secMsg}
            </div>
          )}

          <form onSubmit={handleSecuritySave} className="p-4 rounded border border-line bg-elevated space-y-4">
            <h3 className="font-display font-bold text-base text-ink">Update Admin Credentials (Neon Postgres)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-mono text-xs text-muted mb-1">ADMIN EMAIL</label>
                <input
                  type="email"
                  value={secForm.newEmail}
                  onChange={(e) => setSecForm({ ...secForm, newEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-surface border border-line text-sm text-ink"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-muted mb-1">CURRENT PASSWORD</label>
                <input
                  type="password"
                  value={secForm.currentPassword}
                  onChange={(e) => setSecForm({ ...secForm, currentPassword: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded bg-surface border border-line text-sm text-ink"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-muted mb-1">NEW PASSWORD (MIN 6 CHARS)</label>
                <input
                  type="password"
                  value={secForm.newPassword}
                  onChange={(e) => setSecForm({ ...secForm, newPassword: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-surface border border-line text-sm text-ink"
                />
              </div>
            </div>
            <button type="submit" className="aero-btn px-5 py-2 text-xs font-bold">
              Save Credentials
            </button>
          </form>

          <div className="p-4 rounded border border-line bg-elevated flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-bold text-sm text-ink">Neon Postgres Schema &amp; Seed Health</div>
              <div className="text-xs text-muted">Verifikasi 9 tabel Neon Postgres termasuk site_settings.</div>
            </div>
            <button type="button" onClick={handleRunDbSetup} className="aero-btn-secondary px-4 py-2 text-xs font-bold">
              Verify &amp; Sync Neon DB
            </button>
          </div>
        </div>
      )}

      {section !== 'security' && (
        <div className="pt-3 border-t border-line flex justify-end">
          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={saving}
            className="aero-btn px-6 py-2.5 text-xs font-bold disabled:opacity-60"
          >
            {saving ? 'Saving to Neon...' : 'Apply & Save Settings'}
          </button>
        </div>
      )}

      <IconPickerModal
        isOpen={Boolean(pickerKey)}
        currentIcon={pickerKey ? draft.panelIcons?.[pickerKey] : ''}
        onSelect={(url) => {
          if (!pickerKey) return;
          setDraft((prev) => ({
            ...prev,
            panelIcons: { ...(prev.panelIcons || {}), [pickerKey]: url },
          }));
        }}
        onClose={() => setPickerKey(null)}
      />
    </div>
  );
};
