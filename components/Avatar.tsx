'use client';

import { PixelAvatar } from './PixelAvatar';

/**
 * Unified avatar. Renders, in priority order:
 *   1. an uploaded photo (user.avatar URL) if present
 *   2. a chosen pixel avatar (avatar_choice 1-10)
 *   3. the fallback initial circle
 *
 * Use this everywhere an avatar appears so the pixel choice shows up
 * consistently across the app.
 */
export function Avatar({
  name,
  avatarChoice = 0,
  photoUrl,
  size = 40,
  className = '',
}: {
  name?: string;
  avatarChoice?: number;
  photoUrl?: string | null;
  size?: number;
  className?: string;
}) {
  const initial = (name || '?').trim()[0]?.toUpperCase() || '?';
  const px = `${size}px`;

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name || ''}
        className={`rounded-full object-cover ${className}`}
        style={{ width: px, height: px }}
      />
    );
  }

  if (avatarChoice >= 1 && avatarChoice <= 10) {
    return <PixelAvatar choice={avatarChoice} size={size} className={`rounded-full ${className}`} />;
  }

  return (
    <div
      className={`rounded-full bg-orange-500 text-white font-bold flex items-center justify-center ${className}`}
      style={{ width: px, height: px, fontSize: size * 0.42 }}
    >
      {initial}
    </div>
  );
}
