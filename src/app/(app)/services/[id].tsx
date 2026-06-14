import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  FlatList,
  Dimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation } from '@tanstack/react-query';
import { servicesApi, reviewsApi, favoritesApi, chatApi, ordersApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import StarRating from '@/components/StarRating';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Button from '@/components/ui/Button';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { getImageUrl, formatDate, formatCurrency, timeAgo } from '@/lib/utils';

const { width } = Dimensions.get('window');

export default function ServiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [currentImage, setCurrentImage] = useState(0);
  const [isFav, setIsFav] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['service', id],
    queryFn: async () => {
      const res = await servicesApi.getOnePublic(Number(id));
      // Track view
      servicesApi.trackEvent(Number(id), 'detail_view').catch(() => {});
      // Check favorite
      if (user) {
        favoritesApi.check(Number(id)).then((r) => setIsFav(r.data.isFavorite)).catch(() => {});
      }
      return res;
    },
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => reviewsApi.getByService(Number(id)),
  });
  const { data: summaryData } = useQuery({
    queryKey: ['reviews-summary', id],
    queryFn: () => reviewsApi.getSummary(Number(id)),
  });

  const service = data?.data;
  const reviews = reviewsData?.data || [];
  const summary = summaryData?.data;

  const handleFavorite = async () => {
    try {
      await favoritesApi.toggle(Number(id));
      setIsFav(!isFav);
    } catch {}
  };

  const handleChat = async () => {
    if (!user) { router.push('/(auth)/login'); return; }
    if (user.id === service?.seller?.id) return;
    try {
      const res = await chatApi.startConversation({
        sellerId: service.seller.id,
        serviceId: Number(id),
        message: `مرحباً، أود الاستفسار عن خدمة: ${service.title}`,
      });
      servicesApi.trackEvent(Number(id), 'chat_start').catch(() => {});
      router.push(`/(app)/chat/${res.data.conversationId}`);
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في بدء المحادثة');
    }
  };

  const handleOrder = async () => {
    if (!user) { router.push('/(auth)/login'); return; }
    if (user.role === 'seller') {
      Alert.alert('تنبيه', 'البائعون لا يمكنهم طلب الخدمات');
      return;
    }
    Alert.alert(
      'تأكيد الطلب',
      `هل تريد طلب خدمة "${service.title}" بسعر ${formatCurrency(service.price)}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تأكيد',
          onPress: async () => {
            try {
              const res = await ordersApi.create({ serviceId: Number(id) });
              servicesApi.trackEvent(Number(id), 'order_start').catch(() => {});
              router.push(`/(app)/orders/${res.data.id}`);
            } catch (err: any) {
              Alert.alert('خطأ', err?.response?.data?.message || 'فشل في إنشاء الطلب');
            }
          },
        },
      ],
    );
  };

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (!service) return null;

  const images = service.images?.length ? service.images : [null];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={styles.gallery}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / width);
              setCurrentImage(idx);
            }}
            scrollEventThrottle={16}
          >
            {images.map((img: string | null, i: number) => (
              <View key={i} style={{ width }}>
                {img ? (
                  <Image source={{ uri: getImageUrl(img) }} style={styles.image} resizeMode="cover" />
                ) : (
                  <LinearGradient colors={Colors.gradientCard} style={styles.image}>
                    <Ionicons name="briefcase-outline" size={64} color={Colors.textMuted} />
                  </LinearGradient>
                )}
              </View>
            ))}
          </ScrollView>

          {/* Back button */}
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={22} color={Colors.white} />
          </TouchableOpacity>

          {/* Favorite button */}
          <TouchableOpacity style={styles.favBtn} onPress={handleFavorite}>
            <Ionicons
              name={isFav ? 'heart' : 'heart-outline'}
              size={22}
              color={isFav ? Colors.error : Colors.white}
            />
          </TouchableOpacity>

          {/* Image dots */}
          {images.length > 1 && (
            <View style={styles.dots}>
              {images.map((_: any, i: number) => (
                <View key={i} style={[styles.dot, currentImage === i && styles.dotActive]} />
              ))}
            </View>
          )}
        </View>

        {/* Service Info */}
        <View style={styles.content}>
          {/* Category & Title */}
          {service.category && (
            <Badge label={service.category.name} variant="primary" size="sm" style={{ alignSelf: 'flex-end' }} />
          )}
          <Text style={styles.title}>{service.title}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <StarRating
              rating={summary?.avgRating || 0}
              showValue
              reviewCount={summary?.totalReviews || 0}
            />
            <Text style={styles.views}>
              {service.detailViews || 0} مشاهدة
            </Text>
          </View>

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatCurrency(service.price)}</Text>
            <Text style={styles.priceLabel}>السعر</Text>
          </View>

          {/* Delivery time */}
          {service.deliveryDays && (
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>{service.deliveryDays} يوم</Text>
              <Text style={styles.infoLabel}>مدة التسليم</Text>
              <Ionicons name="time-outline" size={18} color={Colors.textMuted} />
            </View>
          )}

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>الوصف</Text>
            <Text style={styles.description}>{service.description}</Text>
          </View>

          {/* Requirements */}
          {service.requirements && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>متطلبات العمل</Text>
              <Text style={styles.description}>{service.requirements}</Text>
            </View>
          )}

          {/* Seller */}
          {service.seller && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>البائع</Text>
              <TouchableOpacity
                style={styles.sellerCard}
                onPress={() => router.push(`/(app)/user/${service.seller.id}`)}
                activeOpacity={0.88}
              >
                <Avatar uri={service.seller.avatar} name={service.seller.name} size={56} />
                <View style={styles.sellerInfo}>
                  <Text style={styles.sellerName}>{service.seller.name}</Text>
                  {service.seller.bio && (
                    <Text style={styles.sellerBio} numberOfLines={2}>{service.seller.bio}</Text>
                  )}
                  {service.seller.country && (
                    <Text style={styles.sellerLocation}>
                      📍 {service.seller.country}{service.seller.city ? `, ${service.seller.city}` : ''}
                    </Text>
                  )}
                </View>
                <Ionicons name="chevron-back" size={18} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>
          )}

          {/* Reviews */}
          {reviews.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                التقييمات ({summary?.totalReviews || reviews.length})
              </Text>
              {reviews.slice(0, 5).map((rev: any) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.reviewUser}>
                      <Avatar uri={rev.buyer?.avatar} name={rev.buyer?.name} size={36} />
                      <Text style={styles.reviewerName}>{rev.buyer?.name}</Text>
                    </View>
                    <View style={styles.reviewRight}>
                      <StarRating rating={rev.rating} size={13} />
                      <Text style={styles.reviewDate}>{timeAgo(rev.createdAt)}</Text>
                    </View>
                  </View>
                  {rev.comment && (
                    <Text style={styles.reviewComment}>{rev.comment}</Text>
                  )}
                </View>
              ))}
            </View>
          )}

          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      {user?.id !== service?.seller?.id && (
        <View style={styles.bottomBar}>
          <Button
            title="محادثة"
            onPress={handleChat}
            variant="outline"
            style={styles.chatBtn}
            icon={<Ionicons name="chatbubble-outline" size={18} color={Colors.primary} />}
          />
          <Button
            title="طلب الخدمة"
            onPress={handleOrder}
            style={styles.orderBtn}
            icon={<Ionicons name="bag-outline" size={18} color={Colors.white} />}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  gallery: { position: 'relative' },
  image: { width, height: 280, alignItems: 'center', justifyContent: 'center' },
  backBtn: {
    position: 'absolute', top: 48, right: Spacing.md,
    backgroundColor: Colors.overlay, width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  favBtn: {
    position: 'absolute', top: 48, left: Spacing.md,
    backgroundColor: Colors.overlay, width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  dots: { position: 'absolute', bottom: Spacing.sm, width: '100%', flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.overlayLight },
  dotActive: { backgroundColor: Colors.white, width: 18 },
  content: { padding: Spacing.lg },
  title: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.white, textAlign: 'right', marginVertical: Spacing.sm },
  ratingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  views: { fontSize: FontSize.xs, color: Colors.textMuted },
  priceRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md, backgroundColor: Colors.primaryGlow, padding: Spacing.md, borderRadius: BorderRadius.md },
  price: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.primary },
  priceLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  infoRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  infoLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  infoValue: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, flex: 1, textAlign: 'right' },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.white, textAlign: 'right', marginBottom: Spacing.md },
  description: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'right', lineHeight: 26 },
  sellerCard: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border },
  sellerInfo: { flex: 1 },
  sellerName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right' },
  sellerBio: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right', marginTop: 2 },
  sellerLocation: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'right', marginTop: 4 },
  reviewCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  reviewUser: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  reviewerName: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  reviewRight: { alignItems: 'flex-end', gap: 4 },
  reviewDate: { fontSize: FontSize.xs, color: Colors.textMuted },
  reviewComment: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right', lineHeight: 20 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: Spacing.md,
    padding: Spacing.md, paddingBottom: 28,
    backgroundColor: Colors.backgroundCard,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  chatBtn: { flex: 1 },
  orderBtn: { flex: 2 },
});
