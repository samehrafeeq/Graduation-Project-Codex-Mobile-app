import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { servicesApi, categoriesApi, notificationsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import ServiceCard from '@/components/ServiceCard';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { getImageUrl } from '@/lib/utils';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { user } = useAuth();
  const isSeller = user?.role === 'seller';

  const { data: servicesData, isLoading: loadingServices, refetch } = useQuery({
    queryKey: ['services'],
    queryFn: () => servicesApi.getPublic(),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getActive(),
  });

  const { data: notifData } = useQuery({
    queryKey: ['unread-notifications'],
    queryFn: () => notificationsApi.getUnreadCount(),
    refetchInterval: 30000,
  });

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const services = servicesData?.data || [];
  const categories = categoriesData?.data || [];
  const unreadCount = notifData?.data?.count || 0;
  const featuredServices = services.slice(0, 5);
  const recentServices = services.slice(0, 10);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Header */}
        <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>مرحباً، {user?.name?.split(' ')[0]} 👋</Text>
              <Badge
                label={user?.role === 'seller' ? 'بائع' : 'مشتري'}
                variant={user?.role === 'seller' ? 'success' : 'primary'}
                size="sm"
              />
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity
                style={styles.notifBtn}
                onPress={() => router.push('/(app)/notifications')}
              >
                <Ionicons name="notifications-outline" size={24} color={Colors.text} />
                {unreadCount > 0 && (
                  <View style={styles.notifBadge}>
                    <Text style={styles.notifBadgeText}>{unreadCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push('/(app)/(tabs)/profile')}>
                <Avatar uri={user?.avatar} name={user?.name} size={40} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <TouchableOpacity
            style={styles.searchBar}
            onPress={() => router.push('/(app)/(tabs)/services')}
            activeOpacity={0.85}
          >
            <Ionicons name="search-outline" size={20} color={Colors.textMuted} />
            <Text style={styles.searchText}>ابحث عن خدمة...</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Quick actions (Seller) */}
        {isSeller && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>إجراءات سريعة</Text>
            <View style={styles.quickActions}>
              <TouchableOpacity
                style={styles.quickAction}
                onPress={() => router.push('/(app)/seller/services')}
              >
                <LinearGradient colors={Colors.gradientPrimary} style={styles.qaIcon}>
                  <Ionicons name="briefcase-outline" size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.qaText}>خدماتي</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickAction}
                onPress={() => router.push('/(app)/seller/services/new')}
              >
                <LinearGradient colors={Colors.gradientSuccess} style={styles.qaIcon}>
                  <Ionicons name="add-circle-outline" size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.qaText}>خدمة جديدة</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickAction}
                onPress={() => router.push('/(app)/wallet')}
              >
                <LinearGradient colors={['#FFB800', '#FF8C00']} style={styles.qaIcon}>
                  <Ionicons name="wallet-outline" size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.qaText}>المحفظة</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickAction}
                onPress={() => router.push('/(app)/seller/stats')}
              >
                <LinearGradient colors={['#FF6584', '#FF8C6C']} style={styles.qaIcon}>
                  <Ionicons name="bar-chart-outline" size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.qaText}>الإحصائيات</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Quick actions (Buyer) */}
        {!isSeller && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>إجراءات سريعة</Text>
            <View style={styles.quickActions}>
              <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/(app)/(tabs)/orders')}>
                <LinearGradient colors={Colors.gradientPrimary} style={styles.qaIcon}>
                  <Ionicons name="bag-outline" size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.qaText}>طلباتي</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/(app)/favorites')}>
                <LinearGradient colors={['#FF6584', '#FF4D6A']} style={styles.qaIcon}>
                  <Ionicons name="heart-outline" size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.qaText}>المفضلة</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/(app)/wallet')}>
                <LinearGradient colors={['#FFB800', '#FF8C00']} style={styles.qaIcon}>
                  <Ionicons name="wallet-outline" size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.qaText}>المحفظة</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickAction} onPress={() => router.push('/(app)/missing-services/new')}>
                <LinearGradient colors={Colors.gradientSuccess} style={styles.qaIcon}>
                  <Ionicons name="add-circle-outline" size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.qaText}>اطلب خدمة</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Categories */}
        {categories.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>التصنيفات</Text>
              <TouchableOpacity onPress={() => router.push('/(app)/(tabs)/services')}>
                <Text style={styles.seeAll}>عرض الكل</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
              {categories.map((cat: any) => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.categoryChip}
                  onPress={() => router.push({ pathname: '/(app)/(tabs)/services', params: { categoryId: cat.id } })}
                  activeOpacity={0.8}
                >
                  {cat.icon && <Text style={styles.catIcon}>{cat.icon}</Text>}
                  <Text style={styles.catName}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Featured Services */}
        {loadingServices ? (
          <LoadingSpinner text="جاري التحميل..." />
        ) : featuredServices.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>خدمات مميزة</Text>
              <TouchableOpacity onPress={() => router.push('/(app)/(tabs)/services')}>
                <Text style={styles.seeAll}>عرض الكل</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: Spacing.lg }}>
              {featuredServices.map((s: any) => (
                <ServiceCard key={s.id} service={s} horizontal />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Recent Services */}
        {recentServices.length > 0 && (
          <View style={[styles.section, { paddingHorizontal: Spacing.lg }]}>
            <Text style={styles.sectionTitle}>أحدث الخدمات</Text>
            {recentServices.map((s: any) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </View>
        )}

        {/* AI Support Banner */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.aiBanner}
            onPress={() => router.push('/(app)/ai-chat')}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={['rgba(108,99,255,0.3)', 'rgba(67,233,123,0.15)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.aiBannerGradient}
            >
              <View style={styles.aiContent}>
                <Text style={styles.aiTitle}>🤖 الدعم بالذكاء الاصطناعي</Text>
                <Text style={styles.aiDesc}>لديك سؤال؟ مساعدنا الذكي متاح 24/7</Text>
              </View>
              <Ionicons name="chatbubble-ellipses-outline" size={40} color={Colors.primary} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    padding: Spacing.lg,
    paddingTop: 56,
    paddingBottom: Spacing.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerLeft: { gap: Spacing.xs },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  greeting: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.white },
  notifBtn: { position: 'relative', padding: Spacing.xs },
  notifBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.error,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: { fontSize: 10, color: Colors.white, fontWeight: '700' },
  searchBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchText: { color: Colors.textMuted, fontSize: FontSize.md, flex: 1, textAlign: 'right' },
  section: { marginBottom: Spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.white, paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  seeAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600' },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  quickAction: { flex: 1, alignItems: 'center', gap: Spacing.xs },
  qaIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  qaText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: '600', textAlign: 'center' },
  categoriesScroll: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catIcon: { fontSize: 16 },
  catName: { fontSize: FontSize.sm, color: Colors.text, fontWeight: '600' },
  aiBanner: { marginHorizontal: Spacing.lg, borderRadius: BorderRadius.xl, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  aiBannerGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.lg },
  aiContent: { flex: 1 },
  aiTitle: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.white, marginBottom: Spacing.xs },
  aiDesc: { fontSize: FontSize.sm, color: Colors.textSecondary },
});
