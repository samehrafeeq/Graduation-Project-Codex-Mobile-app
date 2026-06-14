import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  editable?: boolean;
  onRate?: (rating: number) => void;
  showValue?: boolean;
  reviewCount?: number;
}

export default function StarRating({
  rating,
  maxStars = 5,
  size = 16,
  editable = false,
  onRate,
  showValue = false,
  reviewCount,
}: StarRatingProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: maxStars }, (_, i) => {
        const filled = i < Math.floor(rating);
        const half = !filled && i < rating;
        return editable ? (
          <TouchableOpacity key={i} onPress={() => onRate?.(i + 1)}>
            <Ionicons
              name={filled ? 'star' : 'star-outline'}
              size={size}
              color={filled ? Colors.warning : Colors.textMuted}
            />
          </TouchableOpacity>
        ) : (
          <Ionicons
            key={i}
            name={filled ? 'star' : half ? 'star-half' : 'star-outline'}
            size={size}
            color={filled || half ? Colors.warning : Colors.textMuted}
          />
        );
      })}
      {showValue && (
        <Text style={[styles.value, { fontSize: size * 0.9 }]}>
          {rating.toFixed(1)}
          {reviewCount !== undefined && (
            <Text style={styles.count}> ({reviewCount})</Text>
          )}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  value: {
    color: Colors.warning,
    fontWeight: '700',
    marginLeft: 4,
  },
  count: {
    color: Colors.textMuted,
    fontWeight: '400',
  },
});
