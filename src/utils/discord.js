export function getAvatarUrl(user, size = 512) {
  if (!user?.id) {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
  if (user.avatar) {
    const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=${size}`;
  }
  try {
    const defaultIndex = Number((BigInt(user.id) >> 22n) % 6n);
    return `https://cdn.discordapp.com/embed/avatars/${defaultIndex}.png`;
  } catch {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
}

export function getAvatarDecorationUrl(user, size = 240) {
  const asset = user?.avatar_decoration_data?.asset;
  if (!asset) return null;
  return `https://cdn.discordapp.com/avatar-decoration-presets/${asset}.png?size=${size}`;
}

export function getNameplateAssets(user) {
  const asset = user?.collectibles?.nameplate?.asset;
  if (!asset) return null;
  const cleanAsset = asset.endsWith('/') ? asset : `${asset}/`;
  return {
    videoUrl: `https://cdn.discordapp.com/assets/collectibles/${cleanAsset}asset.webm`,
    staticUrl: `https://cdn.discordapp.com/assets/collectibles/${cleanAsset}static.png`,
    palette: user.collectibles.nameplate.palette || 'violet',
  };
}

export function getClanTag(user) {
  const guild = user?.primary_guild;
  if (!guild?.tag) return null;
  const badgeUrl =
    guild.identity_guild_id && guild.badge
      ? `https://cdn.discordapp.com/clan-badges/${guild.identity_guild_id}/${guild.badge}.png?size=32`
      : null;
  return {
    tag: guild.tag,
    badgeUrl,
  };
}

const FLAG_DEFINITIONS = [
  { bit: 1 << 0, id: 'staff', label: 'Discord Staff', color: '#5865F2' },
  { bit: 1 << 1, id: 'partner', label: 'Partnered Server Owner', color: '#5865F2' },
  { bit: 1 << 2, id: 'hypesquad', label: 'HypeSquad Events', color: '#F59E0B' },
  { bit: 1 << 3, id: 'bug_hunter_1', label: 'Bug Hunter', color: '#22C55E' },
  { bit: 1 << 6, id: 'bravery', label: 'HypeSquad Bravery', color: '#9C84EF' },
  { bit: 1 << 7, id: 'brilliance', label: 'HypeSquad Brilliance', color: '#F47B67' },
  { bit: 1 << 8, id: 'balance', label: 'HypeSquad Balance', color: '#45DDC0' },
  { bit: 1 << 9, id: 'early_supporter', label: 'Early Supporter', color: '#EC4899' },
  { bit: 1 << 14, id: 'bug_hunter_2', label: 'Bug Hunter Gold', color: '#EAB308' },
  { bit: 1 << 17, id: 'verified_dev', label: 'Verified Bot Developer', color: '#5865F2' },
  { bit: 1 << 18, id: 'mod_alumni', label: 'Moderator Programs Alumni', color: '#38BDF8' },
  { bit: 1 << 22, id: 'active_dev', label: 'Active Developer', color: '#22C55E' },
];

export function getDiscordBadges(publicFlags = 0) {
  if (!publicFlags) return [];
  return FLAG_DEFINITIONS.filter((flag) => (publicFlags & flag.bit) === flag.bit);
}

function formatProfileBadgeLabel(badge) {
  const id = badge?.id || '';
  if (id === 'premium' || id.startsWith('premium_')) return 'Nitro';
  if (id.startsWith('guild_booster_')) return 'Server Booster';
  if (id === 'quest_completed') return 'Quest Completed';
  if (id === 'orb') return 'Orbs';
  if (id === 'legacy_username') return 'Originally Known As';
  if (id === 'active_developer') return 'Active Developer';
  return badge?.description || id;
}

export function getProfileBadges(profile, publicFlags = 0) {
  if (Array.isArray(profile?.badges) && profile.badges.length > 0) {
    return profile.badges.map((badge) => ({
      id: badge.id,
      label: formatProfileBadgeLabel(badge),
      description: badge.description || badge.id,
      iconUrl: badge.icon ? `https://cdn.discordapp.com/badge-icons/${badge.icon}.png` : null,
      link: badge.link || null,
    }));
  }
  return getDiscordBadges(publicFlags);
}

export function getStatusMeta(status) {
  switch (status) {
    case 'online':
      return {
        label: 'Online',
        color: '#23a55a',
        ring: 'rgba(35, 165, 90, 0.35)',
      };
    case 'idle':
      return {
        label: 'Idle',
        color: '#f0b232',
        ring: 'rgba(240, 178, 50, 0.35)',
      };
    case 'dnd':
      return {
        label: 'Do Not Disturb',
        color: '#f23f43',
        ring: 'rgba(242, 63, 67, 0.35)',
      };
    default:
      return {
        label: 'Offline',
        color: '#80848e',
        ring: 'rgba(128, 132, 142, 0.25)',
      };
  }
}

export function getActivityImageUrl(activity, key = 'large_image') {
  const raw = activity?.assets?.[key];
  if (!raw) return null;
  if (raw.startsWith('mp:external/')) {
    const cleaned = raw.replace(/^mp:external\/[^/]+\//, '');
    if (cleaned.startsWith('https/')) return `https://${cleaned.slice(6)}`;
    if (cleaned.startsWith('http/')) return `http://${cleaned.slice(5)}`;
    return `https://${cleaned}`;
  }
  if (raw.startsWith('spotify:')) {
    return `https://i.scdn.co/image/${raw.replace('spotify:', '')}`;
  }
  if (activity?.application_id) {
    return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${raw}.png`;
  }
  return null;
}

export function formatTimeMs(ms) {
  if (!ms || ms < 0) return '0:00';
  const totalSec = Math.floor(ms / 1000);
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
