import React, { memo, useCallback, useMemo, useState } from 'react';
import { Image, PixelRatio, StyleSheet, Text, View } from 'react-native';
import { UI_TEXT } from '../constants/uiText';
import {
  AVATAR_COLORS,
  AVATAR_PRESENCE,
  AVATAR_SIZES,
  AVATAR_TEXT_SIZE_RATIO,
} from '../constants/avatar';
import { colors } from '../theme';
import Skeleton from './Skeleton';
import { getAvatarThumbnailUrl } from '../utils/avatarUrl';
import { useSignedAvatar } from '../hooks/useSignedAvatar';

type AvatarProps = {
  url?: string | null;
  fullName: string;
  size?: number;
  online?: boolean;
  userId?: string;
  currentUser?: boolean;
};

function Avatar({
  url: originalUrl,
  fullName,
  size = AVATAR_SIZES.DEFAULT,
  online,
  userId,
  currentUser = false,
}: AvatarProps) {
  const { url, refreshOnError } = useSignedAvatar(
    originalUrl,
    userId,
    currentUser,
  );
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [failedThumbnailUrl, setFailedThumbnailUrl] = useState<string | null>(
    null,
  );
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const { initials, backgroundColor } = useMemo(() => {
    const normalizedName = fullName.trim().toLowerCase();
    const value = normalizedName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    let hash = 0;
    for (const character of normalizedName) {
      hash = (hash * 31 + character.charCodeAt(0)) % AVATAR_COLORS.length;
    }

    return {
      initials: value || UI_TEXT.AVATAR_FALLBACK,
      backgroundColor: AVATAR_COLORS[hash],
    };
  }, [fullName]);
  const thumbnailUrl = useMemo(
    () =>
      url
        ? getAvatarThumbnailUrl(url, PixelRatio.getPixelSizeForLayoutSize(size))
        : null,
    [url, size],
  );
  const imageUrl =
    url && failedUrl !== url
      ? thumbnailUrl && failedThumbnailUrl !== thumbnailUrl
        ? thumbnailUrl
        : url
      : null;
  const imageSource = useMemo(
    () => (imageUrl ? { uri: imageUrl } : null),
    [imageUrl],
  );
  const sizeStyle = useMemo(
    () => ({ width: size, height: size, borderRadius: size / 2 }),
    [size],
  );
  const initialsStyle = useMemo(
    () => ({ fontSize: size * AVATAR_TEXT_SIZE_RATIO }),
    [size],
  );
  const presenceStyle = useMemo(() => {
    const presenceSize = Math.min(
      Math.max(size * AVATAR_PRESENCE.SIZE_RATIO, AVATAR_PRESENCE.MIN_SIZE),
      AVATAR_PRESENCE.MAX_SIZE,
    );
    const borderWidth = Math.min(
      Math.max(
        presenceSize * AVATAR_PRESENCE.BORDER_RATIO,
        AVATAR_PRESENCE.MIN_BORDER_WIDTH,
      ),
      AVATAR_PRESENCE.MAX_BORDER_WIDTH,
    );
    return {
      width: presenceSize,
      height: presenceSize,
      borderRadius: presenceSize / 2,
      borderWidth,
    };
  }, [size]);
  const accessibilityLabel = useMemo(
    () => `${fullName}${UI_TEXT.AVATAR_ACCESSIBILITY_SUFFIX}`,
    [fullName],
  );
  const handleImageError = useCallback(() => {
    refreshOnError();
    if (imageUrl) {
      if (imageUrl !== url) {
        setFailedThumbnailUrl(imageUrl);
      } else {
        setFailedUrl(imageUrl);
      }
    }
  }, [imageUrl, url, refreshOnError]);

  if (imageSource) {
    return (
      <View style={sizeStyle} accessibilityLabel={accessibilityLabel}>
        <Image
          source={imageSource}
          style={[styles.image, sizeStyle]}
          onLoad={() => setLoadedUrl(imageUrl)}
          onError={handleImageError}
        />
        {loadedUrl !== imageUrl && (
          <Skeleton width={size} height={size} borderRadius={size / 2} />
        )}
        {online !== undefined && (
          <View
            style={[
              styles.presence,
              presenceStyle,
              { backgroundColor: online ? colors.online : colors.offline },
            ]}
          />
        )}
      </View>
    );
  }

  return (
    <View
      style={[styles.fallback, sizeStyle, { backgroundColor }]}
      accessibilityLabel={accessibilityLabel}
    >
      <Text style={[styles.initials, initialsStyle]}>{initials}</Text>
      {online !== undefined && (
        <View
          style={[
            styles.presence,
            presenceStyle,
            { backgroundColor: online ? colors.online : colors.offline },
          ]}
        />
      )}
    </View>
  );
}

export default memo(Avatar);

const styles = StyleSheet.create({
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: colors.white,
    fontWeight: '700',
  },
  presence: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    borderColor: colors.white,
  },
});
