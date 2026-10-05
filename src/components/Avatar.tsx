import React, { memo, useCallback, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { UI_TEXT } from '../constants/uiText';
import {
  AVATAR_COLORS,
  AVATAR_SIZES,
  AVATAR_TEXT_SIZE_RATIO,
} from '../constants/avatar';
import { colors } from '../theme';
import Skeleton from './Skeleton';

type AvatarProps = {
  url?: string | null;
  fullName: string;
  size?: number;
};

function Avatar({ url, fullName, size = AVATAR_SIZES.DEFAULT }: AvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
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
  const imageUrl = url && failedUrl !== url ? url : null;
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
  const accessibilityLabel = useMemo(
    () => `${fullName}${UI_TEXT.AVATAR_ACCESSIBILITY_SUFFIX}`,
    [fullName],
  );
  const handleImageError = useCallback(() => {
    if (imageUrl) {
      setFailedUrl(imageUrl);
    }
  }, [imageUrl]);

  if (imageSource) {
    return (
      <View
        style={[styles.avatar, sizeStyle]}
        accessibilityLabel={accessibilityLabel}
      >
        <Image
          source={imageSource}
          style={styles.image}
          onLoad={() => setLoadedUrl(imageUrl)}
          onError={handleImageError}
        />
        {loadedUrl !== imageUrl && (
          <Skeleton width={size} height={size} borderRadius={size / 2} />
        )}
      </View>
    );
  }

  return (
    <View
      style={[styles.avatar, styles.fallback, sizeStyle, { backgroundColor }]}
      accessibilityLabel={accessibilityLabel}
    >
      <Text style={[styles.initials, initialsStyle]}>{initials}</Text>
    </View>
  );
}

export default memo(Avatar);

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  fallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: colors.white,
    fontWeight: '700',
  },
});
