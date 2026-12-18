import React, { useState } from 'react';
import { messageStore } from '../../utils/adminStore';
import XpWindow from '../xp/XpWindow';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus('error');
      setErrorMsg('Harap isi nama, email, dan pesan sebelum mengirim.');
      return;
    }

    setStatus('submitting');
    setErrorMsg('');

    try {
      const res = await messageStore.send(formData);
      if (res.success || res.status === 'success') {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
        setErrorMsg(res.error || 'Gagal mengirim pesan. Silakan coba lagi atau kirim via email langsung.');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Terjadi kesalahan koneksi ke server.');
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  return (
    <section id="contact" className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <XpWindow
          title="Aufa Messenger - Send a Direct Message"
          subtitle="Online"
          windowKey="contact"
          helpText="Pesan yang kamu kirim akan langsung masuk ke Mail & Contact Inbox di Control Panel CMS."
          menuItems={['File', 'Contacts', 'Actions', 'Help']}
          statusLeft="Pesan tersimpan langsung ke Neon Postgres Inbox"
          statusRight="aufatea1@gmail.com"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Contact Card */}
            <div className="lg:col-span-5 p-6 sm:p-8 bg-elevated border-b lg:border-b-0 lg:border-r border-line space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src="/images/aufa-batik-laptop.jpg"
                  alt="Aufa Rafii Hadibrata"
                  className="w-16 h-16 rounded-md object-cover object-top border-2 border-accent"
                />
                <div>
                  <h2 className="font-display font-extrabold text-xl text-ink">
                    Aufa Rafii&apos; Hadibrata
                  </h2>
                  <p className="text-xs font-mono text-accent font-semibold">
                    Bogor / Jakarta, Indonesia
                  </p>
                </div>
              </div>

              <p className="text-sm text-muted leading-relaxed">
                Terbuka untuk diskusi seputar business development, optimasi alur kerja bisnis,
                kampanye digital marketing, dan identitas brand.
              </p>

              <div className="space-y-2 text-sm pt-2 border-t border-line">
                <div>
                  <span className="font-mono text-xs text-muted block">EMAIL</span>
                  <a
                    href="mailto:aufatea1@gmail.com"
                    className="font-semibold text-accent hover:underline"
                  >
                    aufatea1@gmail.com
                  </a>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <a
                    href="https://www.linkedin.com/in/aufa-hadibrata/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aero-btn-secondary min-h-[40px] inline-flex items-center px-3.5 py-1.5 text-xs font-semibold"
                  >
                    LinkedIn
                  </a>
                  <a
                    href="https://www.instagram.com/aufapai/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aero-btn-secondary min-h-[40px] inline-flex items-center px-3.5 py-1.5 text-xs font-semibold"
                  >
                    Instagram
                  </a>
                  <a
                    href="https://linktr.ee/aufarh"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aero-btn-secondary min-h-[40px] inline-flex items-center px-3.5 py-1.5 text-xs font-semibold"
                  >
                    Linktree
                  </a>
                </div>
              </div>
            </div>

            {/* Right Message Form */}
            <div className="lg:col-span-7 p-6 sm:p-8 bg-surface">
              {status === 'success' ? (
                <div className="py-8 space-y-4">
                  <div className="font-mono text-xs font-bold text-accent">MESSAGE DELIVERED</div>
                  <h3 className="font-display font-bold text-2xl text-ink">
                    Pesan kamu sudah terkirim.
                  </h3>
                  <p className="text-sm text-muted">
                    Terima kasih sudah menghubungi. Saya akan membalas lewat email yang kamu cantumkan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="aero-btn-secondary min-h-[40px] px-4 py-2 text-xs font-bold"
                  >
                    Kirim Pesan Lain
                  </button>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                  {status === 'error' && (
                    <div
                      role="alert"
                      className="p-3 rounded border border-red-500/60 bg-red-500/10 text-sm text-ink"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block font-mono text-xs text-muted mb-1.5">
                        NAMA
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={formData.name}
                        onChange={handleChange}
                        disabled={status === 'submitting'}
                        placeholder="Nama kamu"
                        className="w-full min-h-[42px] rounded bg-elevated border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-accent"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block font-mono text-xs text-muted mb-1.5">
                        EMAIL
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={status === 'submitting'}
                        placeholder="email@domain.com"
                        className="w-full min-h-[42px] rounded bg-elevated border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-accent"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block font-mono text-xs text-muted mb-1.5">
                      PESAN
                    </label>
                    <textarea
                      id="message"
                      rows="4"
                      value={formData.message}
                      onChange={handleChange}
                      disabled={status === 'submitting'}
                      placeholder="Ceritakan kebutuhan proyek, sistem operasional, atau kolaborasi..."
                      className="w-full rounded bg-elevated border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-accent resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="aero-btn min-h-[44px] px-6 py-2.5 text-sm font-bold disabled:opacity-60"
                  >
                    {status === 'submitting' ? 'Mengirim...' : 'Kirim Pesan'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </XpWindow>
      </div>
    </section>
  );
};

export default Contact;
