import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, Send } from 'lucide-react';
import { CONTACT_CONFIG, DISCORD_ID, DISCORD_PROFILES } from '../config/portfolio';
import { SocialIconSvg } from './SocialIcons';

export default function ContactSection({ byId, onNotify }) {
  const [copiedId, setCopiedId] = useState(null);
  const primaryKv = byId[DISCORD_ID]?.data?.kv || {};

  const instagramUrl = primaryKv.instagram || CONTACT_CONFIG.instagram.url;
  const instagramHandle = primaryKv.instagram_handle || CONTACT_CONFIG.instagram.handle;
  const emailAddress = primaryKv.email || CONTACT_CONFIG.email.address;

  const discordChannels = DISCORD_PROFILES.map((profile) => {
    const user = byId[profile.id]?.data?.discord_user;
    const handle = user?.username ? `@${user.username}` : `ID: ${profile.id}`;
    return {
      id: `discord-${profile.id}`,
      name: CONTACT_CONFIG.discord.label,
      tag: profile.label,
      value: handle,
      url: `https://discord.com/users/${profile.id}`,
      icon: (
        <span style={{ color: '#818cf8', width: 18, height: 18, display: 'flex' }}>
          <SocialIconSvg id="discord" />
        </span>
      ),
    };
  });

  const channels = [
    instagramUrl && instagramHandle
      ? {
          id: 'instagram',
          name: CONTACT_CONFIG.instagram.label,
          tag: CONTACT_CONFIG.instagram.subtitle,
          value: instagramHandle,
          url: instagramUrl,
          icon: (
            <span style={{ color: '#f472b6', width: 18, height: 18, display: 'flex' }}>
              <SocialIconSvg id="instagram" />
            </span>
          ),
        }
      : null,
    ...discordChannels,
    emailAddress
      ? {
          id: 'email',
          name: CONTACT_CONFIG.email.label,
          tag: CONTACT_CONFIG.email.subtitle,
          value: emailAddress,
          url: `mailto:${emailAddress}`,
          icon: <Mail size={18} style={{ color: '#e2e8f0' }} />,
        }
      : null,
  ].filter(Boolean);

  const handleCopy = async (id, value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      onNotify?.(`Copied ${label}: ${value}`);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      onNotify?.(`Copy failed — ${value}`);
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="contact-card">
        <div className="section-badge" style={{ margin: '0 auto' }}>
          <span className="section-badge-dot" aria-hidden="true" />
          <span>DIRECT COMMUNICATION // CHANNELS</span>
        </div>

        <h2 className="contact-title">
          <span className="contact-title-white">LET&apos;S WORK </span>
          <span className="contact-title-muted">TOGETHER.</span>
        </h2>

        <p className="contact-subtitle">
          Have a project in mind, need scalable architecture, or want to consult on backend systems?
          Reach out directly across verified nodes.
        </p>

        <div className="contact-channels">
          {channels.map((ch) => {
            const isCopied = copiedId === ch.id;
            const isMail = ch.url.startsWith('mailto:');

            return (
              <div key={ch.id} className="contact-row">
                <div className="contact-row-left">
                  <div className="contact-icon-box">{ch.icon}</div>
                  <div style={{ minWidth: 0 }}>
                    <div className="contact-row-title">
                      <span className="contact-row-name">{ch.name}</span>
                      <span className="contact-row-tag">&bull; {ch.tag}</span>
                    </div>
                    <div className="contact-row-handle">{ch.value}</div>
                  </div>
                </div>

                <div className="contact-row-actions">
                  <button
                    type="button"
                    className={`contact-action-btn ${isCopied ? 'is-copied' : ''}`}
                    onClick={() => handleCopy(ch.id, ch.value, ch.name)}
                    title={`Copy ${ch.name}`}
                    aria-label={`Copy ${ch.name}`}
                  >
                    {isCopied ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                  <a
                    href={ch.url}
                    target={isMail ? undefined : '_blank'}
                    rel={isMail ? undefined : 'noreferrer'}
                    className="contact-action-btn"
                    title={`Open ${ch.name}`}
                    aria-label={`Open ${ch.name}`}
                  >
                    <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <div className="contact-cta-row">
          <a
            href={instagramUrl || `https://discord.com/users/${DISCORD_ID}`}
            target="_blank"
            rel="noreferrer"
            className="contact-btn-primary"
          >
            <span>{instagramUrl ? 'MESSAGE ON INSTAGRAM' : 'MESSAGE ON DISCORD'}</span>
            <Send size={14} />
          </a>

          {emailAddress && (
            <a href={`mailto:${emailAddress}`} className="contact-btn-secondary">
              <Mail size={14} />
              <span>SEND EMAIL</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
