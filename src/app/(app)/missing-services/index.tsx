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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { missingServicesApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { MISSING_SERVICE_STATUS } from '@/constants/config';
import { formatCurrency, timeAgo } from '@/lib/utils';

export default function MissingServicesScreen() {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['missing-services'],
    queryFn: () => user?.role === 'buyer' ? missingServicesApi.getMy() : missingServicesApi.getAll(),
  });

  const items = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getStatusVariant = (status: string) => {
    if (status === 'found') return 'success';
    if (status === 'not_found') return 'error';
    return 'warning';
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>الخدمات المفقودة</Text>
        {user?.role === 'buyer' && (
          <TouchableOpacity onPress={() => router.push('/(app)/missing-services/new')}>
            <Ionicons name="add-circle" size={28} color={Colors.primary} />
          </TouchableOpacity>
        )}
      </LinearGradient>

      {isLoading ? (
        <LoadingSpinner text="جاري التحميل..." />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, Shadow.sm]}
              activeOpacity={0.8}
              onPress={() => user?.role === 'seller' ? router.push(`/(app)/missing-services/${item.id}/reply`) : null}
            >
              <View style={styles.cardHeader}>
                <Badge
                  label={MISSING_SERVICE_STATUS[item.foundStatus as keyof typeof MISSING_SERVICE_STATUS]}
                  variant={getStatusVariant(item.foundStatus)}
                  size="sm"
                />
                <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
              </View>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.cardDesc} numberOfLines={3}>{item.description}</Text>
              
              <View style={styles.cardFooter}>
                <View style={styles.priceBox}>
                  <Ionicons name="cash-outline" size={16} color={Colors.primary} />
                  <Text style={styles.price}>{formatCurrency(item.averageBudget)}</Text>
                </View>
                {user?.role === 'seller' && (
                  <Text style={styles.replyText}>أضف عرضك ←</Text>
                )}
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <EmptyState
              icon="cube-outline"
              title="لا توجد طلبات"
              description={user?.role === 'buyer' ? "لم تقم بطلب أي خدمة مفقودة بعد" : "لا توجد طلبات خدمات مفقودة حالياً"}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right' },
  list: { padding: Spacing.lg, gap: Spacing.md },
  card: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  time: { fontSize: FontSize.xs, color: Colors.textMuted },
  cardTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right', marginBottom: 4 },
  cardDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right', lineHeight: 20, marginBottom: Spacing.md },
  cardFooter: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
  priceBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, backgroundColor: Colors.primaryGlow, paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: BorderRadius.sm },
  price: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.primary },
  replyText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600' },
});
