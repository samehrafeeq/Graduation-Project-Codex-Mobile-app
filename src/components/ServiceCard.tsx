import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, FontSize, Spacing, Shadow } from '@/constants/colors';
import { getImageUrl, formatCurrency, truncate } from '@/lib/utils';
import StarRating from './StarRating';

interface ServiceCardProps {
  service: {
    id: number;
    title: string;
    description: string;
    price: number;
    images?: string[];
    category?: { name: string };
    seller?: { name: string; avatar: string | null };
    avgRating?: number;
    reviewCount?: number;
    isFavorite?: boolean;
  };
  onFavoriteToggle?: (id: number) => void;
  horizontal?: boolean;
}

export default function ServiceCard({ service, onFavoriteToggle, horizontal = false }: ServiceCardProps) {
  const image = service.images?.[0];
  const imageUrl = getImageUrl(image);

  const handlePress = () => {
    router.push(`/(app)/services/${service.id}`);
  };

  if (horizontal) {
    return (
      <TouchableOpacity style={[styles.cardH, Shadow.md]} onPress={handlePress} activeOpacity={0.9}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.imageH} resizeMode="cover" />
        ) : (
          <View style={[styles.imageH, styles.imagePlaceholder]}>
            <Ionicons name="briefcase-outline" size={32} color={Colors.textMuted} />
          </View>
        )}
        <View style={styles.contentH}>
          <Text style={styles.category}>{service.category?.name || 'عام'}</Text>
          <Text style={styles.titleH} numberOfLines={2}>{service.title}</Text>
          <View style={styles.row}>
            <StarRating rating={service.avgRating || 0} size={13} showValue reviewCount={service.reviewCount} />
          </View>
          <Text style={styles.priceH}>{formatCurrency(service.price)}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={[styles.card, Shadow.md]} onPress={handlePress} activeOpacity={0.9}>
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
        ) : (
          <LinearGradient colors={Colors.gradientCard} style={[styles.image, styles.imagePlaceholder]}>
            <Ionicons name="briefcase-outline" size={40} color={Colors.textMuted} />
          </LinearGradient>
        )}
        {onFavoriteToggle && (
          <TouchableOpacity
            style={styles.favoriteBtn}
            onPress={() => onFavoriteToggle(service.id)}
          >
            <Ionicons
              name={service.isFavorite ? 'heart' : 'heart-outline'}
              size={20}
              color={service.isFavorite ? Colors.error : Colors.white}
            />
          </TouchableOpacity>
        )}
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{service.category?.name || 'عام'}</Text>
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>{service.title}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {truncate(service.description, 80)}
        </Text>
        <View style={styles.footer}>
          <View style={styles.row}>
            <StarRating rating={service.avgRating || 0} size={13} showValue reviewCount={service.reviewCount} />
          </View>
          <Text style={styles.price}>{formatCurrency(service.price)}</Text>
        </View>
        {service.seller && (
          <Text style={styles.sellerName}>بقلم: {service.seller.name}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 180,
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  favoriteBtn: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.overlay,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: Colors.primaryGlow,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  categoryBadgeText: {
    color: Colors.primaryLight,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  content: {
    padding: Spacing.md,
  },
  title: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
    textAlign: 'right',
  },
  description: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textAlign: 'right',
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  price: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: Colors.primary,
  },
  sellerName: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
  category: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 4,
  },
  // Horizontal card
  cardH: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    width: 280,
    marginRight: Spacing.md,
  },
  imageH: {
    width: 100,
    height: '100%',
    minHeight: 110,
  },
  contentH: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'center',
  },
  titleH: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
    textAlign: 'right',
  },
  priceH: {
    fontSize: FontSize.md,
    fontWeight: '800',
    color: Colors.primary,
    marginTop: Spacing.xs,
    textAlign: 'right',
  },
});
