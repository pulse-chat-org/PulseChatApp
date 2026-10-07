import { AVATAR_SIGNING, AVATAR_THUMBNAILS } from '../constants/avatar';

export function getAvatarExpiry(url?: string | null): number | null {
  if (!url) return null;
  try {
    const params = new URL(url).searchParams;
    if (!params.has(AVATAR_SIGNING.KEY_ID_PARAM)) return null;
    const policy = params.get(AVATAR_SIGNING.POLICY_PARAM);
    const expiration = policy
      ? (
          JSON.parse(
            (globalThis as unknown as { atob(value: string): string }).atob(
              policy.replace(/-/g, '+').replace(/_/g, '=').replace(/~/g, '/'),
            ),
          ) as {
            Statement?: Array<{
              Condition?: { DateLessThan?: Record<string, number> };
            }>;
          }
        ).Statement?.[0]?.Condition?.DateLessThan?.[
          AVATAR_SIGNING.EXPIRY_POLICY_FIELD
        ]
      : Number(params.get(AVATAR_SIGNING.EXPIRES_PARAM));
    return typeof expiration === 'number' &&
      Number.isFinite(expiration) &&
      expiration > 0
      ? expiration * AVATAR_SIGNING.MILLISECONDS_PER_SECOND
      : null;
  } catch {
    return null;
  }
}

export function getAvatarThumbnailUrl(url: string, pixelSize: number): string {
  try {
    const parsed = new URL(url);
    if (
      !parsed.pathname.includes(AVATAR_THUMBNAILS.PATH) ||
      pixelSize > AVATAR_THUMBNAILS.PROFILE_SIZE
    ) {
      return url;
    }
    const suffix =
      pixelSize <= AVATAR_THUMBNAILS.SMALL_SIZE
        ? AVATAR_THUMBNAILS.SMALL_SUFFIX
        : AVATAR_THUMBNAILS.PROFILE_SUFFIX;
    return new URL(
      `${parsed.pathname}${suffix}${parsed.search}${parsed.hash}`,
      parsed.origin,
    ).toString();
  } catch {
    return url;
  }
}
