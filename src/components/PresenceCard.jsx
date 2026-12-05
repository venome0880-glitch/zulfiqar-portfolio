import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Eye,
  Monitor,
  Smartphone,
  Globe,
  Volume2,
  VolumeX,
  Music2,
  Gamepad2,
  Sparkles,
} from 'lucide-react';
import {
  AUDIO_TRACK_META,
  CUSTOM_AUDIO_URL,
  CUSTOM_BANNER_URL,
  DISCORD_PROFILES,
  SOCIAL_LINKS,
} from '../config/portfolio';
import {
  formatTimeMs,
  getActivityImageUrl,
  getAvatarDecorationUrl,
  getAvatarUrl,
  getClanTag,
  getNameplateAssets,
  getProfileBadges,
  getStatusMeta,
} from '../utils/discord';
import { ambientAudio } from '../utils/ambientAudio';
import { SocialIconSvg } from './SocialIcons';

function ProfileCard({
  profileConfig,
  entry,
  isPrimary,
  displayedViews,
  musicOn,
  awaitingGesture,
  volumePct,
  onToggleMusic,
  onCycleVolume,
  onNotify,
}) {
  const discordId = profileConfig.id;
  const lanyard = entry?.data || null;
  const profile = entry?.profile || null;
  const loading = entry?.loading ?? true;
  const errorCode = entry?.errorCode || null;

  const user = lanyard?.discord_user;
  const kv = lanyard?.kv || {};
  const statusMeta = getStatusMeta(lanyard?.discord_status);

  const avatarUrl = getAvatarUrl(user || { id: discordId }, 512);
  const decorationUrl = getAvatarDecorationUrl(user, 240);
  const nameplate = getNameplateAssets(user);
  const clanTag = getClanTag(user) || getClanTag(profile?.user);
  const badges = getProfileBadges(profile, user?.public_flags);

  const displayName =
    user?.global_name ||
    user?.display_name ||
    user?.username ||
    (loading ? 'SYNCING...' : profileConfig.fallbackDisplayName);
  const username = user?.username || profileConfig.fallbackUsername;

  const activities = lanyard?.activities || [];
  const customStatus = activities.find((a) => a.type === 4);
  const primaryActivity = activities.find((a) => a.type !== 4);
  const spotify = lanyard?.listening_to_spotify ? lanyard?.spotify : null;

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!spotify && !primaryActivity?.timestamps?.start) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [spotify, primaryActivity?.timestamps?.start]);

  const cardRef = useRef(null);
  const glareRef = useRef(null);
  const pointerActiveRef = useRef(false);
  const tiltTargetRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 30, go: 0.35 });
  const tiltCurrentRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 30, go: 0.35 });

  useEffect(() => {
    let rafId = null;
    const startTime = performance.now() + (isPrimary ? 0 : 1800);

    const tick = (nowTime) => {
      const target = tiltTargetRef.current;
      const cur = tiltCurrentRef.current;

      if (!pointerActiveRef.current) {
        const t = (nowTime - startTime) * 0.001;
        target.rx = Math.cos(t * 0.9) * 3.0;
        target.ry = Math.sin(t * 0.75) * 4.2;
        target.gx = 50 + Math.sin(t * 0.75) * 18;
        target.gy = 35 + Math.cos(t * 0.9) * 14;
        target.go = 0.25;
      }

      cur.rx += (target.rx - cur.rx) * 0.09;
      cur.ry += (target.ry - cur.ry) * 0.09;
      cur.gx += (target.gx - cur.gx) * 0.1;
      cur.gy += (target.gy - cur.gy) * 0.1;
      cur.go += (target.go - cur.go) * 0.09;

      if (cardRef.current) {
        const scale = pointerActiveRef.current ? 1.02 : 1;
        cardRef.current.style.transform = `perspective(850px) rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`;
      }
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle 340px at ${cur.gx.toFixed(1)}% ${cur.gy.toFixed(1)}%, rgba(255, 255, 255, ${cur.go * 0.14}), rgba(167, 139, 250, ${cur.go * 0.09}) 42%, transparent 72%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isPrimary]);

  const handleCardMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const rawX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.75);
    const rawY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.75);
    const nx = Math.max(-1, Math.min(1, rawX));
    const ny = Math.max(-1, Math.min(1, rawY));

    pointerActiveRef.current = true;
    tiltTargetRef.current = {
      rx: ny * 12,
      ry: -nx * 16,
      gx: ((e.clientX - rect.left) / rect.width) * 100,
      gy: ((e.clientY - rect.top) / rect.height) * 100,
      go: 0.9,
    };
  };

  const resetCardTilt = () => {
    pointerActiveRef.current = false;
  };

  const renderPlatformBadge = () => {
    if (lanyard?.active_on_discord_desktop) {
      return { icon: <Monitor size={12} strokeWidth={2.4} />, title: 'Active on Desktop' };
    }
    if (lanyard?.active_on_discord_mobile) {
      return { icon: <Smartphone size={12} strokeWidth={2.4} />, title: 'Active on Mobile' };
    }
    if (lanyard?.active_on_discord_web) {
      return { icon: <Globe size={12} strokeWidth={2.4} />, title: 'Active on Web' };
    }
    return {
      icon: <span style={{ fontWeight: 900, fontSize: '12px', lineHeight: 1 }}>!</span>,
      title: `Status: ${statusMeta.label}`,
    };
  };

  const platformBadge = renderPlatformBadge();
  const customBanner = kv.banner || CUSTOM_BANNER_URL;

  let spotifyProgress = 0;
  let spotifyElapsed = '0:00';
  let spotifyTotal = '0:00';
  if (spotify?.timestamps?.start && spotify?.timestamps?.end) {
    const total = spotify.timestamps.end - spotify.timestamps.start;
    const elapsed = Math.max(0, Math.min(total, now - spotify.timestamps.start));
    spotifyProgress = total > 0 ? (elapsed / total) * 100 : 0;
    spotifyElapsed = formatTimeMs(elapsed);
    spotifyTotal = formatTimeMs(total);
  }

  const statusText =
    customStatus?.state ||
    (primaryActivity
      ? `${primaryActivity.name}`
      : errorCode === 'user_not_monitored'
        ? 'Join discord.gg/lanyard for live sync'
        : `Currently ${statusMeta.label.toLowerCase()}`);

  const handleSocialClick = (e, item, resolvedUrl) => {
    if (item.id === 'discord') {
      const textToCopy = user?.username || discordId;
      navigator.clipboard?.writeText(textToCopy).catch(() => {});
      onNotify?.(`Copied Discord ${textToCopy} & opened profile`);
    }
    if (resolvedUrl.startsWith('#')) {
      e.preventDefault();
      document.querySelector(resolvedUrl)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      className="presence-float-wrap"
      style={{ animationDelay: isPrimary ? '0s' : '1.4s' }}
      onMouseMove={handleCardMove}
      onMouseLeave={resetCardTilt}
    >
      <div className="presence-halo" aria-hidden="true" />
      <article
        ref={cardRef}
        className="presence-card"
        aria-label={`Discord Live Presence Card — ${profileConfig.label}`}
      >
        <div ref={glareRef} className="presence-card-glare" aria-hidden="true" />

        {/* Banner */}
        <div className="presence-banner">
          {customBanner ? (
            <img src={customBanner} alt="Profile banner" className="presence-banner-media" />
          ) : nameplate?.videoUrl ? (
            <video
              className="presence-banner-video"
              autoPlay
              loop
              muted
              playsInline
              poster={nameplate.staticUrl}
            >
              <source src={nameplate.videoUrl} type="video/webm" />
            </video>
          ) : (
            <img src={avatarUrl} alt="" className="presence-banner-media" />
          )}
          <div className="presence-banner-fade" />
        </div>

        {/* Avatar + Decoration + Status */}
        <div className="presence-avatar-area">
          <div className="presence-avatar-shell">
            <img src={avatarUrl} alt={displayName} className="presence-avatar-img" />
            {decorationUrl && (
              <img
                src={decorationUrl}
                alt="Discord avatar decoration"
                className="presence-avatar-deco"
              />
            )}
            <span className="presence-platform-badge" title={platformBadge.title}>
              {platformBadge.icon}
            </span>
            <span
              className="presence-status-badge"
              title={`Discord: ${statusMeta.label}`}
              style={{
                backgroundColor: statusMeta.color,
                boxShadow: `0 0 14px ${statusMeta.ring}`,
              }}
            />
          </div>
        </div>

        <div className="presence-body">
          {/* Display Name */}
          <h2 className="presence-display-name">
            <span>{displayName}</span>
          </h2>

          {/* All Live Discord Profile Badges */}
          {badges.length > 0 && (
            <div className="presence-badges-row" aria-label="Discord badges">
              {badges.map((badge) => (
                <span
                  key={badge.id}
                  className="discord-flag-pill"
                  title={badge.description || badge.label}
                >
                  {badge.iconUrl ? (
                    <img src={badge.iconUrl} alt="" className="discord-badge-icon" />
                  ) : (
                    <Sparkles size={11} style={{ color: badge.color }} />
                  )}
                  <span>{badge.label}</span>
                </span>
              ))}
            </div>
          )}

          {/* Inner Discord Mini-Card */}
          <div className="presence-subcard">
            <div className="presence-subcard-left">
              <div className="presence-mini-avatar-wrap">
                <img src={avatarUrl} alt={username} className="presence-mini-avatar" />
                <span
                  className="presence-mini-dot"
                  style={{ backgroundColor: statusMeta.color }}
                />
              </div>

              <div className="presence-subcard-meta">
                <div className="presence-username-row">
                  <span className="presence-username">{username}</span>
                  {clanTag && (
                    <span className="presence-clan-pill">
                      {clanTag.badgeUrl && (
                        <img
                          src={clanTag.badgeUrl}
                          alt=""
                          width={12}
                          height={12}
                          style={{ borderRadius: 2 }}
                        />
                      )}
                      <span>{clanTag.tag}</span>
                    </span>
                  )}
                </div>
                <p className="presence-status-line" title={statusText}>
                  {customStatus?.emoji?.name ? `${customStatus.emoji.name} ` : ''}
                  {statusText}
                </p>
              </div>
            </div>

            <a
              href={`https://discord.com/users/${discordId}`}
              target="_blank"
              rel="noreferrer"
              className="presence-ext-btn"
              title="Open Discord Profile"
              aria-label="Open Discord Profile"
            >
              <ArrowUpRight size={16} />
            </a>
          </div>

          {/* Live Spotify Player via Lanyard */}
          {spotify && (
            <div className="presence-live-activity">
              <div className="presence-activity-top">
                <img
                  src={spotify.album_art_url}
                  alt={spotify.album}
                  className="presence-activity-art"
                />
                <div className="presence-activity-text">
                  <div className="presence-activity-kicker">
                    <Music2 size={10} style={{ display: 'inline', marginRight: 4 }} />
                    Listening on Spotify
                  </div>
                  <div className="presence-activity-title">{spotify.song}</div>
                  <div className="presence-activity-sub">by {spotify.artist}</div>
                </div>
              </div>
              <div className="spotify-progress-wrap">
                <span>{spotifyElapsed}</span>
                <div className="spotify-progress-track">
                  <div
                    className="spotify-progress-fill"
                    style={{ width: `${spotifyProgress}%` }}
                  />
                </div>
                <span>{spotifyTotal}</span>
              </div>
            </div>
          )}

          {/* Live Game / IDE Rich Presence via Lanyard */}
          {!spotify && primaryActivity && (
            <div className="presence-live-activity is-app">
              <div className="presence-activity-top">
                {getActivityImageUrl(primaryActivity, 'large_image') ? (
                  <img
                    src={getActivityImageUrl(primaryActivity, 'large_image')}
                    alt={primaryActivity.name}
                    className="presence-activity-art"
                  />
                ) : (
                  <div
                    className="presence-activity-art"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(99, 102, 241, 0.14)',
                      color: '#a5b4fc',
                    }}
                  >
                    <Gamepad2 size={18} />
                  </div>
                )}
                <div className="presence-activity-text">
                  <div className="presence-activity-kicker">Live Rich Presence</div>
                  <div className="presence-activity-title">{primaryActivity.name}</div>
                  <div className="presence-activity-sub">
                    {[primaryActivity.details, primaryActivity.state].filter(Boolean).join(' • ') ||
                      (primaryActivity.timestamps?.start
                        ? `Elapsed ${formatTimeMs(now - primaryActivity.timestamps.start)}`
                        : 'Active now')}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Social Platform Grid */}
          <div className="social-grid" aria-label="Social links">
            {SOCIAL_LINKS.map((item) => {
              const resolvedUrl = item.useProfileDiscordUrl
                ? `https://discord.com/users/${discordId}`
                : kv[item.kvKey] || item.url;
              const isExternal = !resolvedUrl.startsWith('#');
              return (
                <a
                  key={item.id}
                  href={resolvedUrl}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noreferrer' : undefined}
                  className="social-icon-btn"
                  title={item.label}
                  aria-label={item.label}
                  onClick={(e) => handleSocialClick(e, item, resolvedUrl)}
                >
                  <SocialIconSvg id={item.id} />
                </a>
              );
            })}
          </div>
        </div>

        <div className="presence-divider" />

        {/* Card Footer */}
        <footer className="presence-footer">
          {isPrimary ? (
            <>
              <div className="presence-views" title="Local portfolio profile visits">
                <Eye size={14} />
                <span>{displayedViews.toLocaleString()}</span>
              </div>

              <div className="presence-music-controls">
                <button
                  type="button"
                  onClick={onToggleMusic}
                  className="presence-music-btn"
                  title={
                    awaitingGesture
                      ? `Click anywhere to play ${AUDIO_TRACK_META.title}`
                      : musicOn
                        ? `Pause ${AUDIO_TRACK_META.title} — ${AUDIO_TRACK_META.artist}`
                        : `Play ${AUDIO_TRACK_META.title} — ${AUDIO_TRACK_META.artist}`
                  }
                  style={{
                    opacity: musicOn ? 1 : 0.72,
                    textShadow: musicOn ? '0 0 12px rgba(167, 139, 250, 0.5)' : 'none',
                  }}
                >
                  {musicOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  <span>
                    {awaitingGesture ? `TAP TO PLAY (${volumePct}%)` : `MUSIC (${volumePct}%)`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onCycleVolume}
                  className="presence-volume-step"
                  title="Cycle music volume"
                >
                  VOL
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="presence-views" title={`Discord ID ${discordId}`}>
                <span>{profileConfig.label.toUpperCase()}</span>
              </div>
              <div
                className="presence-views"
                style={{ color: lanyard ? '#4ade80' : '#94a3b8' }}
              >
                <span>{lanyard ? statusMeta.label.toUpperCase() : 'LANYARD SYNC'}</span>
              </div>
            </>
          )}
        </footer>
      </article>
    </div>
  );
}

export default function PresenceCard({ byId, onNotify }) {
  const sectionRef = useRef(null);
  const inViewRef = useRef(false);
  const manuallyPausedRef = useRef(false);
  const [musicOn, setMusicOn] = useState(false);
  const [awaitingGesture, setAwaitingGesture] = useState(false);
  const [volumePct, setVolumePct] = useState(50);
  const [views, setViews] = useState(1);

  const primaryEntry = byId[DISCORD_PROFILES[0].id];
  const primaryKv = primaryEntry?.data?.kv || {};

  useEffect(() => {
    try {
      const storageKey = `portfolio_views_${DISCORD_PROFILES[0].id}`;
      const existing = Number(localStorage.getItem(storageKey) || '0');
      const next = existing + 1;
      localStorage.setItem(storageKey, String(next));
      setViews(next);
    } catch {
      setViews(1);
    }
  }, []);

  const displayedViews = primaryKv.views ? Number(primaryKv.views) || views : views;

  const volumeRef = useRef(volumePct);
  volumeRef.current = volumePct;

  const audioSource = primaryKv.music || CUSTOM_AUDIO_URL || null;
  const audioSourceRef = useRef(audioSource);
  audioSourceRef.current = audioSource;

  const attemptAutoPlay = useCallback(async () => {
    if (!inViewRef.current || manuallyPausedRef.current) return;
    ambientAudio.setVolume(volumeRef.current / 100);
    const started = await ambientAudio.start(audioSourceRef.current);
    if (!inViewRef.current || manuallyPausedRef.current) {
      ambientAudio.stop();
      setMusicOn(false);
      return;
    }
    if (started) {
      setMusicOn(true);
      setAwaitingGesture(false);
    } else {
      setMusicOn(false);
      setAwaitingGesture(true);
    }
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          inViewRef.current = true;
          if (!manuallyPausedRef.current) {
            attemptAutoPlay();
          }
        } else {
          inViewRef.current = false;
          manuallyPausedRef.current = false;
          setAwaitingGesture(false);
          ambientAudio.stop();
          setMusicOn(false);
        }
      },
      { threshold: 0.28 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      ambientAudio.stopImmediate();
    };
  }, [attemptAutoPlay]);

  useEffect(() => {
    const handleUserActivation = async (e) => {
      if (e.target?.closest?.('.presence-music-controls')) return;
      if (inViewRef.current && !manuallyPausedRef.current && !ambientAudio.isPlaying) {
        attemptAutoPlay();
      } else {
        await ambientAudio.unlock(audioSourceRef.current);
      }
    };

    window.addEventListener('click', handleUserActivation, { passive: true });
    window.addEventListener('pointerup', handleUserActivation, { passive: true });
    window.addEventListener('touchend', handleUserActivation, { passive: true });
    window.addEventListener('keydown', handleUserActivation, { passive: true });

    return () => {
      window.removeEventListener('click', handleUserActivation);
      window.removeEventListener('pointerup', handleUserActivation);
      window.removeEventListener('touchend', handleUserActivation);
      window.removeEventListener('keydown', handleUserActivation);
    };
  }, [attemptAutoPlay]);

  const toggleMusic = async () => {
    if (musicOn) {
      manuallyPausedRef.current = true;
      setAwaitingGesture(false);
      ambientAudio.stop();
      setMusicOn(false);
    } else {
      manuallyPausedRef.current = false;
      ambientAudio.setVolume(volumePct / 100);
      const started = await ambientAudio.start(audioSource);
      if (started) {
        setMusicOn(true);
        setAwaitingGesture(false);
      }
    }
  };

  const cycleVolume = async () => {
    const steps = [25, 50, 75, 100];
    const next = steps[(steps.indexOf(volumePct) + 1) % steps.length];
    setVolumePct(next);
    ambientAudio.setVolume(next / 100);
    if (!musicOn) {
      manuallyPausedRef.current = false;
      const started = await ambientAudio.start(audioSource);
      if (started) {
        setMusicOn(true);
        setAwaitingGesture(false);
      }
    }
  };

  return (
    <section id="presence" ref={sectionRef} className="presence-section">
      <div className="presence-cards-grid">
        {DISCORD_PROFILES.map((profileConfig, idx) => (
          <ProfileCard
            key={profileConfig.id}
            profileConfig={profileConfig}
            entry={byId[profileConfig.id]}
            isPrimary={idx === 0}
            displayedViews={displayedViews}
            musicOn={musicOn}
            awaitingGesture={awaitingGesture}
            volumePct={volumePct}
            onToggleMusic={toggleMusic}
            onCycleVolume={cycleVolume}
            onNotify={onNotify}
          />
        ))}
      </div>
    </section>
  );
}
