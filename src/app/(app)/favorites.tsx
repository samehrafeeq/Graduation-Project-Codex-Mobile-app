import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { favoritesApi } from '@/lib/api';
import ServiceCard from '@/components/ServiceCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Colors, FontSize, Spacing } from '@/constants/colors';

export default function FavoritesScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoritesApi.getAll(),
  });

  const favorites = (data?.data || []).map((f: any) => ({
    ...f.service,
    isFavorite: true,
  }));

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleUnfavorite = async (serviceId: number) => {
    try {
      await favoritesApi.toggle(serviceId);
      refetch();
    } catch {}
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>المفضلة</Text>
        <Text style={styles.count}>{favorites.length} خدمة</Text>
      </View>

      {isLoading ? (
        <LoadingSpinner text="جاري التحميل..." />
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          renderItem={({ item }) => (
            <ServiceCard
              service={item}
              onFavoriteToggle={handleUnfavorite}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="heart-outline"
              title="لا توجد خدمات مفضلة"
              description="اضغط على قلب ❤️ على أي خدمة لإضافتها للمفضلة"
              actionLabel="تصفح الخدمات"
              onAction={() => router.push('/(app)/(tabs)/services')}
            />
          }
          ListFooterComponent={<View style={{ height: 40 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.backgroundSecondary,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingTop: 56,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right' },
  count: { fontSize: FontSize.sm, color: Colors.textMuted },
  list: { padding: Spacing.lg },
});
