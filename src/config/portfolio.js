export const DISCORD_ID = '1508400186622218250';

// Set to a string like 'VENOME' to override the Hero/Navbar brand wordmark,
// or keep null to derive it dynamically from your live Lanyard profile.
export const HERO_TITLE_OVERRIDE = null;

// Optional custom banner URL (or Lanyard KV `banner`).
// Leave null to automatically render your Discord nameplate or monochrome avatar backdrop.
export const CUSTOM_BANNER_URL = null;

// Spotify album track audio ("FUNK TAKA" from open.spotify.com/album/1rrOSTWKuSmfuGZaNiN1FW)
// Can also be overridden dynamically via Lanyard KV `music`.
export const CUSTOM_AUDIO_URL =
  'https://p.scdn.co/mp3-preview/5056c6da5e664080f006b74b63aaf08e4ed2f8cf';

export const AUDIO_TRACK_META = {
  title: 'FUNK TAKA',
  artist: 'ICEDMANE, DYSMANE',
  albumUrl: 'https://open.spotify.com/album/1rrOSTWKuSmfuGZaNiN1FW',
};

// Social icon grid (centered icons for verified user profiles).
// Any link can also be overridden dynamically via Lanyard KV (e.g., kv.github, kv.instagram).
export const SOCIAL_LINKS = [
  {
    id: 'discord',
    label: 'Discord',
    url: `https://discord.com/users/${DISCORD_ID}`,
    kvKey: 'discord',
    copyValue: 'venome03',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/shuvo.oovi',
    kvKey: 'instagram',
  },
  {
    id: 'spotify',
    label: 'Spotify',
    url: 'https://open.spotify.com/user/316p65leybhjfsnwjjcjbi7nzo34',
    kvKey: 'spotify',
  },
  {
    id: 'steam',
    label: 'Steam',
    url: 'https://steamcommunity.com/profiles/76561198645616921/home',
    kvKey: 'steam',
  },
  {
    id: 'github',
    label: 'GitHub',
    url: 'https://github.com/venome0880-glitch',
    kvKey: 'github',
  },
  {
    id: 'roblox',
    label: 'Roblox',
    url: 'https://www.roblox.com/users/12097388738/profile',
    kvKey: 'roblox',
  },
  {
    id: 'soundcloud',
    label: 'SoundCloud',
    url: 'https://soundcloud.com/venome-22',
    kvKey: 'soundcloud',
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    url: 'https://www.pinterest.com/venome0880/',
    kvKey: 'pinterest',
  },
  {
    id: 'twitch',
    label: 'Twitch',
    url: 'https://www.twitch.tv/vennome0880',
    kvKey: 'twitch',
  },
];

// Showcase items displayed inside the 3D floating Architecture Matrix.
export const SHOWCASE_PROJECTS = [
  {
    id: 'neon-void',
    status: 'ONLINE',
    tech: 'Discord Bot',
    category: 'Live Platform',
    title: 'NEON VOID',
    description:
      'All-in-one Discord bot for community moderation, high-quality music, server tag rewards, ticketing, leveling, and real-time dashboard management.',
    domain: 'neonvoid.site',
    url: 'https://neonvoid.site/',
    featured: true,
    stack: ['Discord Bot', 'Music Engine', 'Moderation', 'Web Dashboard'],
  },
  {
    id: 'moon-dashboard',
    status: 'ONLINE',
    tech: 'Railway',
    category: 'Music Dashboard',
    title: 'MOON DASHBOARD',
    description:
      'Real-time Discord music dashboard for controlling playback, queue management, and server music settings with a modern web interface.',
    domain: 'moon-production-1b2b5be8.up.railway.app',
    url: 'https://moon-production-1b2b5be8.up.railway.app/',
    featured: true,
    stack: ['Music Control', 'Live Queue', 'Railway Cloud', 'Web UI'],
  },
  {
    id: 'kirala',
    status: null,
    tech: 'TypeScript',
    category: 'Bot & Dashboard',
    title: 'KIRALA',
    description:
      'Production-grade Discord bot and web dashboard featuring unified slash-command and web logic engineered for modern communities.',
    domain: 'github.com/venome0880-glitch/kirala',
    url: 'https://github.com/venome0880-glitch/kirala',
    featured: true,
    stack: ['TypeScript', 'Discord Bot', 'Web Dashboard', 'Unified Logic'],
  },
  {
    id: 'discord-welcome-selfbot',
    status: null,
    tech: 'Python',
    category: 'Automation',
    title: 'DISCORD WELCOME SELFBOT',
    description:
      'Discord self-bot driven by a single .setwelcome command that posts an automated welcome message and dashboard when a member joins.',
    domain: 'github.com/venome0880-glitch/discord-welcome-selfbot',
    url: 'https://github.com/venome0880-glitch/discord-welcome-selfbot',
    featured: true,
    stack: ['Python', 'Discord Automation', 'Welcome Flow'],
  },
  {
    id: 'truth-and-dare',
    status: null,
    tech: 'HTML5',
    category: 'Interactive App',
    title: 'TRUTH OR DARE SPINNER',
    description:
      'Interactive party game player wheel spinner built with HTML5 Canvas, Tailwind CSS, Web Audio API, turn announcements, and curated challenges.',
    domain: 'github.com/venome0880-glitch/truth-and-dare-',
    url: 'https://github.com/venome0880-glitch/truth-and-dare-',
    featured: true,
    stack: ['HTML5 Canvas', 'Tailwind CSS', 'Web Audio API', 'JavaScript'],
  },
];

// Direct communication channels shown in the Contact card.
// Discord username updates automatically from Lanyard when available.
export const CONTACT_CONFIG = {
  instagram: {
    label: 'Instagram',
    subtitle: 'Fastest Direct Response',
    handle: '@shuvo.oovi',
    url: 'https://www.instagram.com/shuvo.oovi',
    kvKey: 'instagram',
  },
  discord: {
    label: 'Discord',
    subtitle: 'Realtime Dev Node',
    fallbackHandle: '@venome03',
    url: `https://discord.com/users/${DISCORD_ID}`,
  },
  email: {
    label: 'Email',
    subtitle: 'Direct Mail Protocol',
    address: 'venome0880@gmail.com',
    kvKey: 'email',
  },
};
