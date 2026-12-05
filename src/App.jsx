import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CUSTOM_AUDIO_URL,
  DEFAULT_BRAND_NAME,
  DISCORD_ID,
  DISCORD_IDS,
  HERO_TITLE_OVERRIDE,
} from './config/portfolio';
import { useLanyard } from './hooks/useLanyard';
import { ambientAudio } from './utils/ambientAudio';
import EnterOverlay from './components/EnterOverlay';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PresenceCard from './components/PresenceCard';
import ShowcaseMatrix from './components/ShowcaseMatrix';
import ContactSection from './components/ContactSection';

const PARTICLES = [
  { top: '14%', left: '12%', size: 3.5, color: '#ef4444', duration: '11s', delay: '0s' },
  { top: '24%', left: '74%', size: 2.5, color: '#38bdf8', duration: '15s', delay: '2.4s' },
  { top: '34%', left: '84%', size: 3, color: '#a78bfa', duration: '13s', delay: '1.2s' },
  { top: '42%', left: '28%', size: 2.5, color: '#e2e8f0', duration: '16s', delay: '3.1s' },
  { top: '52%', left: '11%', size: 3.5, color: '#f59e0b', duration: '12.5s', delay: '0.8s' },
  { top: '58%', left: '66%', size: 2.5, color: '#818cf8', duration: '14.5s', delay: '1.9s' },
  { top: '68%', left: '91%', size: 3.5, color: '#6366f1', duration: '12s', delay: '2.2s' },
  { top: '76%', left: '44%', size: 2.5, color: '#94a3b8', duration: '17s', delay: '0.4s' },
  { top: '81%', left: '22%', size: 3, color: '#22c55e', duration: '15s', delay: '1s' },
  { top: '88%', left: '78%', size: 3, color: '#38bdf8', duration: '13.5s', delay: '2.8s' },
  { top: '20%', left: '48%', size: 2.5, color: '#cbd5e1', duration: '18s', delay: '4s' },
  { top: '63%', left: '19%', size: 2.5, color: '#a78bfa', duration: '14s', delay: '3.5s' },
];

export default function App() {
  const { byId } = useLanyard(DISCORD_IDS);
  const [activeSection, setActiveSection] = useState('home');
  const [entered, setEntered] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const primaryLanyard = useMemo(() => {
    for (const id of DISCORD_IDS) {
      const candidate = byId[id]?.data;
      if (candidate?.discord_status && candidate.discord_status !== 'offline') {
        return candidate;
      }
    }
    for (const id of DISCORD_IDS) {
      if (byId[id]?.data) return byId[id].data;
    }
    return byId[DISCORD_ID]?.data || null;
  }, [byId]);

  const handleEnter = useCallback(() => {
    if (entered) return;
    const audioSource = primaryLanyard?.kv?.music || CUSTOM_AUDIO_URL || null;
    ambientAudio.unlock(audioSource);
    setEntered(true);
  }, [entered, primaryLanyard]);

  const brandTitle = useMemo(() => {
    if (HERO_TITLE_OVERRIDE) return HERO_TITLE_OVERRIDE;
    if (primaryLanyard?.kv?.title) return primaryLanyard.kv.title;
    const user = primaryLanyard?.discord_user;
    return (user?.global_name || user?.display_name || user?.username || DEFAULT_BRAND_NAME).toUpperCase();
  }, [primaryLanyard]);

  // Keep document title synchronized with live Discord display name
  useEffect(() => {
    document.title = `${brandTitle} // Discord Portfolio`;
  }, [brandTitle]);

  // Track active section on scroll for navbar highlight
  useEffect(() => {
    const ids = ['home', 'presence', 'showcase', 'contact'];
    const handleScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.4;
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  return (
    <>
      <div className="ambient-backdrop" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-primary" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-secondary" aria-hidden="true" />
      <div className="ambient-beam" aria-hidden="true" />
      <div className="ambient-grid" aria-hidden="true" />
      <div className="ambient-scanlines" aria-hidden="true" />
      <div className="ambient-particles" aria-hidden="true">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="particle-dot"
            style={{
              top: p.top,
              left: p.left,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              animationDuration: p.duration,
              animationDelay: p.delay,
              boxShadow: `0 0 10px ${p.color}`,
            }}
          />
        ))}
      </div>

      <EnterOverlay visible={!entered} onEnter={handleEnter} brandTitle={brandTitle} />
      <Navbar lanyard={primaryLanyard} activeSection={activeSection} brandTitle={brandTitle} />

      <main className="page-shell">
        <Hero brandTitle={brandTitle} />
        <PresenceCard byId={byId} onNotify={showToast} />
        <ShowcaseMatrix lanyard={primaryLanyard} brandTitle={brandTitle} />
        <ContactSection byId={byId} onNotify={showToast} />
      </main>

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
