import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { formatCurrency } from '@/lib/utils';

export default function SellerServicesScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['my-services'],
    queryFn: () => servicesApi.getMy(),
  });

  const services: any[] = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleDelete = (id: number, title: string) => {
    Alert.alert(
      'حذف الخدمة',
      `هل أنت متأكد من حذف خدمة "${title}"؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              await servicesApi.remove(id);
              refetch();
              Alert.alert('تم', 'تم حذف الخدمة بنجاح');
            } catch (err: any) {
              Alert.alert('خطأ', err?.response?.data?.message || 'فشل في حذف الخدمة');
            }
          },
        },
      ],
    );
  };

  const statusConfig: Record<string, { label: string; variant: any }> = {
    pending: { label: 'قيد المراجعة', variant: 'warning' },
    approved: { label: 'مفعّلة', variant: 'success' },
    rejected: { label: 'مرفوضة', variant: 'error' },
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>خدماتي</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/(app)/seller/services/new')}
        >
          <LinearGradient colors={Colors.gradientPrimary} style={styles.addBtnGradient}>
            <Ionicons name="add" size={22} color={Colors.white} />
            <Text style={styles.addBtnText}>إضافة</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>

      {/* Stats bar */}
      <View style={styles.statsBar}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{services.filter((s) => s.status === 'approved').length}</Text>
          <Text style={styles.statLabel}>مفعّلة</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: Colors.warning }]}>
            {services.filter((s) => s.status === 'pending').length}
          </Text>
          <Text style={styles.statLabel}>قيد المراجعة</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{services.length}</Text>
          <Text style={styles.statLabel}>الإجمالي</Text>
        </View>
      </View>

      {isLoading ? (
        <LoadingSpinner text="جاري تحميل الخدمات..." />
      ) : (
        <FlatList
          data={services}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          renderItem={({ item }) => {
            const sc = statusConfig[item.status] || { label: item.status, variant: 'muted' };
            return (
              <View style={[styles.card, Shadow.sm]}>
                <View style={styles.cardHeader}>
                  <Badge label={sc.label} variant={sc.variant} size="sm" />
                  <Text style={styles.cardId}>#{item.id}</Text>
                </View>
                <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

                {item.rejectionReason && (
                  <Text style={styles.rejectionReason}>سبب الرفض: {item.rejectionReason}</Text>
                )}

                <View style={styles.cardFooter}>
                  <Text style={styles.cardPrice}>{formatCurrency(item.price)}</Text>
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={styles.editBtn}
                      onPress={() => router.push(`/(app)/seller/services/${item.id}/edit`)}
                    >
                      <Ionicons name="pencil-outline" size={18} color={Colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => handleDelete(item.id, item.title)}
                    >
                      <Ionicons name="trash-outline" size={18} color={Colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon="briefcase-outline"
              title="لا توجد خدمات بعد"
              description="أضف خدمتك الأولى وابدأ في كسب الأرباح"
              actionLabel="إضافة خدمة جديدة"
              onAction={() => router.push('/(app)/seller/services/new')}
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
    paddingTop: 56,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right' },
  addBtn: { borderRadius: BorderRadius.md, overflow: 'hidden' },
  addBtnGradient: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: 6 },
  addBtnText: { fontSize: FontSize.sm, color: Colors.white, fontWeight: '700' },
  statsBar: { flexDirection: 'row', backgroundColor: Colors.backgroundCard, borderBottomWidth: 1, borderBottomColor: Colors.border },
  stat: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md },
  statValue: { fontSize: FontSize.xl, fontWeight: '900', color: Colors.primary },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  statDivider: { width: 1, backgroundColor: Colors.border, marginVertical: Spacing.md },
  list: { padding: Spacing.lg, gap: Spacing.md },
  card: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  cardId: { fontSize: FontSize.xs, color: Colors.textMuted },
  cardTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right', marginBottom: 4 },
  cardDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right', marginBottom: Spacing.sm, lineHeight: 20 },
  rejectionReason: { fontSize: FontSize.sm, color: Colors.error, textAlign: 'right', marginBottom: Spacing.sm, backgroundColor: Colors.errorBg, padding: Spacing.sm, borderRadius: BorderRadius.sm },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPrice: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.primary },
  cardActions: { flexDirection: 'row', gap: Spacing.sm },
  editBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primaryGlow, alignItems: 'center', justifyContent: 'center' },
  deleteBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.errorBg, alignItems: 'center', justifyContent: 'center' },
});
