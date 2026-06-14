import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, FontSize } from '@/constants/colors';
import { getImageUrl, getInitials } from '@/lib/utils';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  online?: boolean;
}

export default function Avatar({ uri, name, size = 44, online }: AvatarProps) {
  const imageUrl = getImageUrl(uri);
  const initials = getInitials(name || '?');
  const fontSize = size * 0.38;

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
        </View>
      )}
      {online !== undefined && (
        <View
          style={[
            styles.onlineDot,
            {
              backgroundColor: online ? Colors.success : Colors.textMuted,
              width: size * 0.25,
              height: size * 0.25,
              borderRadius: size * 0.125,
              right: 0,
              bottom: 0,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  placeholder: {
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  initials: {
    color: Colors.primary,
    fontWeight: '700',
  },
  onlineDot: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: Colors.background,
  },
});
