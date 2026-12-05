import { ArrowUpRight } from 'lucide-react';
import { DISCORD_ID } from '../config/portfolio';
import { getAvatarUrl, getStatusMeta } from '../utils/discord';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'presence', label: 'Presence' },
  { id: 'showcase', label: 'Showcase' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ lanyard, activeSection, brandTitle }) {
  const user = lanyard?.discord_user;
  const statusMeta = getStatusMeta(lanyard?.discord_status);
  const avatarUrl = getAvatarUrl(user || { id: DISCORD_ID }, 128);

  return (
    <header className="navbar-wrap">
      <nav className="navbar-pill" aria-label="Primary navigation">
        <a href="#home" className="navbar-brand">
          <span className="navbar-avatar-wrap">
            <img src={avatarUrl} alt={brandTitle} className="navbar-avatar" />
            <span
              className="navbar-status-dot"
              style={{
                backgroundColor: statusMeta.color,
                boxShadow: `0 0 8px ${statusMeta.ring}`,
              }}
              title={`Discord: ${statusMeta.label}`}
            />
          </span>
          <span className="navbar-brand-text">{brandTitle}</span>
        </a>

        <div className="navbar-links">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`navbar-link ${isActive ? 'is-active' : ''}`}
              >
                {isActive && <span className="navbar-active-dot" aria-hidden="true" />}
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>

        <a href="#contact" className="navbar-cta">
          <span>Connect</span>
          <ArrowUpRight size={13} strokeWidth={2.5} />
        </a>
      </nav>
    </header>
  );
}
