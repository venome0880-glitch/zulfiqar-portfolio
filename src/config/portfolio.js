export const DISCORD_PROFILES = [
  {
    id: '1305905862170116096',
    label: 'Primary Node',
    fallbackDisplayName: 'ŻULFIQAR',
    fallbackUsername: '1305905862170116096',
  },
  {
    id: '307507530647732224',
    label: 'Secondary Node',
    fallbackDisplayName: 'ŻULFIQAR // II',
    fallbackUsername: '307507530647732224',
  },
];

export const DISCORD_ID = DISCORD_PROFILES[0].id;
export const DISCORD_IDS = DISCORD_PROFILES.map((p) => p.id);

// Fallback display name & handle used before Lanyard live sync is active
// (once each account joins discord.gg/lanyard, live Discord profile data takes over).
export const DEFAULT_BRAND_NAME = 'ŻULFIQAR';
export const DEFAULT_USERNAME = 'zulfiqar';

// Set to a string to force a custom Hero/Navbar wordmark, or keep null to use live Lanyard name.
export const HERO_TITLE_OVERRIDE = null;

// Optional custom banner URL (or Lanyard KV `banner`).
// Leave null to automatically render Discord nameplate or monochrome avatar backdrop.
export const CUSTOM_BANNER_URL = null;

// Spotify album track audio ("FUNK TAKA" from open.spotify.com/album/1rrOSTWKuSmfuGZaNiN1FW)
// Can also be overridden dynamically via Lanyard KV `music` or replaced with any MP3 URL.
export const CUSTOM_AUDIO_URL =
  'https://p.scdn.co/mp3-preview/5056c6da5e664080f006b74b63aaf08e4ed2f8cf';

export const AUDIO_TRACK_META = {
  title: 'FUNK TAKA',
  artist: 'ICEDMANE, DYSMANE',
  albumUrl: 'https://open.spotify.com/album/1rrOSTWKuSmfuGZaNiN1FW',
};

// Social icon grid shown on each Presence Card.
// Add links here or override via Lanyard KV (e.g., kv.github, kv.instagram).
export const SOCIAL_LINKS = [
  {
    id: 'discord',
    label: 'Discord',
    url: `https://discord.com/users/${DISCORD_ID}`,
    kvKey: 'discord',
    useProfileDiscordUrl: true,
  },
];

// Showcase items displayed inside the 3D floating Architecture Matrix.
// Replace with Żulfiqar's own websites, bots, or repositories.
export const SHOWCASE_PROJECTS = [
  {
    id: 'discord-presence',
    status: 'ONLINE',
    tech: 'React',
    category: 'Live Portfolio',
    title: 'DISCORD PRESENCE NODE',
    description:
      'Real-time Lanyard WebSocket portfolio streaming dual Discord profiles, status, Spotify tracks, and interactive 3D visuals.',
    domain: 'discord.com/users/1305905862170116096',
    url: 'https://discord.com/users/1305905862170116096',
    featured: true,
    stack: ['React', 'Lanyard WS', 'Web Audio', '3D CSS'],
  },
  {
    id: 'bot-automation',
    status: 'ONLINE',
    tech: 'Node.js',
    category: 'Discord Systems',
    title: 'COMMUNITY AUTOMATION',
    description:
      'Modular Discord automation workflows for role management, moderation hooks, and responsive community utilities.',
    domain: 'presence // zulfiqar',
    url: '#presence',
    featured: true,
    stack: ['Node.js', 'Discord API', 'Webhooks'],
  },
  {
    id: 'cloud-interface',
    status: null,
    tech: 'TypeScript',
    category: 'Web Interface',
    title: 'DARK GLASS DASHBOARD',
    description:
      'Minimalist dark-glass web interface engineered with smooth 3D perspective motion, real-time telemetry, and responsive design.',
    domain: 'contact // zulfiqar',
    url: '#contact',
    featured: true,
    stack: ['TypeScript', 'Vite', 'Modern CSS'],
  },
];

// Direct communication channels shown in the Contact card.
// Discord usernames update automatically from Lanyard once monitored.
export const CONTACT_CONFIG = {
  instagram: {
    label: 'Instagram',
    subtitle: 'Fastest Direct Response',
    handle: null,
    url: null,
    kvKey: 'instagram',
  },
  discord: {
    label: 'Discord',
    subtitle: 'Realtime Dev Node',
    fallbackHandle: `ID: ${DISCORD_ID}`,
    url: `https://discord.com/users/${DISCORD_ID}`,
  },
  email: {
    label: 'Email',
    subtitle: 'Direct Mail Protocol',
    address: null,
    kvKey: 'email',
  },
};
