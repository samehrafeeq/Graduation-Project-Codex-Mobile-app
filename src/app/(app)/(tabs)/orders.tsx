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
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { ORDER_STATUS, ORDER_STATUS_COLOR } from '@/constants/config';
import { formatDate, formatCurrency } from '@/lib/utils';

type OrderStatus = keyof typeof ORDER_STATUS;
const ALL_STATUS = 'all';

export default function OrdersScreen() {
  const { user } = useAuth();
  const isBuyer = user?.role === 'buyer';
  const [filter, setFilter] = useState<string>(ALL_STATUS);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['orders', user?.role],
    queryFn: () => (isBuyer ? ordersApi.getByBuyer() : ordersApi.getBySeller()),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const allOrders: any[] = data?.data || [];
  const orders = filter === ALL_STATUS
    ? allOrders
    : allOrders.filter((o: any) => o.status === filter);

  const statusFilters = [ALL_STATUS, ...Object.keys(ORDER_STATUS)];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{isBuyer ? 'طلباتي' : 'طلبات العملاء'}</Text>

        {/* Status filter tabs */}
        <FlatList
          horizontal
          data={statusFilters}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterTab, filter === item && styles.filterTabActive]}
              onPress={() => setFilter(item)}
            >
              <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>
                {item === ALL_STATUS ? 'الكل' : ORDER_STATUS[item as OrderStatus]}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {isLoading ? (
        <LoadingSpinner text="جاري تحميل الطلبات..." />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, Shadow.sm]}
              onPress={() => router.push(`/(app)/orders/${item.id}`)}
              activeOpacity={0.88}
            >
              <View style={styles.cardHeader}>
                <Badge
                  label={ORDER_STATUS[item.status as OrderStatus] || item.status}
                  variant={(ORDER_STATUS_COLOR[item.status as OrderStatus] as any) || 'muted'}
                  size="sm"
                />
                <Text style={styles.orderId}>#{item.id}</Text>
              </View>

              <Text style={styles.serviceName} numberOfLines={1}>
                {item.service?.title || 'خدمة محذوفة'}
              </Text>

              <View style={styles.cardFooter}>
                <View style={styles.userInfo}>
                  <Avatar
                    uri={isBuyer ? item.seller?.avatar : item.buyer?.avatar}
                    name={isBuyer ? item.seller?.name : item.buyer?.name}
                    size={32}
                  />
                  <Text style={styles.userName}>
                    {isBuyer ? item.seller?.name : item.buyer?.name}
                  </Text>
                </View>
                <View style={styles.priceDate}>
                  <Text style={styles.price}>{formatCurrency(item.price || item.totalPrice)}</Text>
                  <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="bag-outline"
              title="لا توجد طلبات"
              description={filter !== ALL_STATUS ? 'لا توجد طلبات بهذه الحالة.' : 'لم تقم بأي طلبات بعد.'}
              actionLabel={isBuyer ? 'تصفح الخدمات' : undefined}
              onAction={isBuyer ? () => router.push('/(app)/(tabs)/services') : undefined}
            />
          }
          ListFooterComponent={<View style={{ height: 100 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.backgroundSecondary,
    paddingTop: 56,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.white, paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  filterScroll: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  filterTab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  filterTabActive: { backgroundColor: Colors.primaryGlow, borderColor: Colors.primary },
  filterText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '600' },
  filterTextActive: { color: Colors.primary },
  list: { padding: Spacing.lg, gap: Spacing.md },
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  orderId: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: '600' },
  serviceName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, textAlign: 'right', marginBottom: Spacing.md },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userInfo: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  userName: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '600' },
  priceDate: { alignItems: 'flex-end' },
  price: { fontSize: FontSize.md, fontWeight: '800', color: Colors.primary },
  date: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
});
