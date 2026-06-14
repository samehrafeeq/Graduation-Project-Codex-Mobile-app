import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { formatCurrency } from '@/lib/utils';
// If using chart kit
import { BarChart } from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

export default function SellerStatsScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['seller-stats'],
    queryFn: () => servicesApi.getMyStats(),
  });

  const stats = data?.data;

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (!stats) return null;

  const totalServices = stats.totalServices || 0;
  const totalViews = stats.totalViews || 0;
  const totalOrders = stats.totalOrders || 0;
  const totalEarnings = stats.totalEarnings || 0;

  // Chart data
  const chartData = {
    labels: ['الخدمات', 'الطلبات', 'المشاهدات'],
    datasets: [
      {
        data: [totalServices, totalOrders, Math.min(totalViews, 1000)], // Limit views for chart scale
      },
    ],
  };

  const StatCard = ({ title, value, icon, color }: any) => (
    <View style={[styles.statCard, Shadow.sm]}>
      <View style={[styles.iconBox, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>إحصائيات المبيعات</Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Total Earnings Banner */}
        <LinearGradient colors={Colors.gradientPrimary} style={styles.earningsBanner}>
          <Text style={styles.earningsLabel}>إجمالي الأرباح</Text>
          <Text style={styles.earningsValue}>{formatCurrency(totalEarnings)}</Text>
        </LinearGradient>

        <View style={styles.grid}>
          <StatCard title="إجمالي الخدمات" value={totalServices} icon="briefcase" color={Colors.info} />
          <StatCard title="الطلبات المكتملة" value={totalOrders} icon="checkmark-circle" color={Colors.success} />
          <StatCard title="مشاهدات الخدمات" value={totalViews} icon="eye" color={Colors.warning} />
        </View>

        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>نظرة عامة على النشاط</Text>
          <BarChart
            data={chartData}
            width={width - Spacing.lg * 2}
            height={220}
            yAxisLabel=""
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: Colors.backgroundCard,
              backgroundGradientFrom: Colors.backgroundCard,
              backgroundGradientTo: Colors.backgroundCard,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              style: { borderRadius: 16 },
              propsForLabels: { fontSize: 12, fontWeight: 'bold' }
            }}
            style={{ marginVertical: 8, borderRadius: 16 }}
            fromZero
          />
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right' },
  content: { padding: Spacing.lg },
  earningsBanner: { borderRadius: BorderRadius.xl, padding: Spacing.xl, alignItems: 'center', marginBottom: Spacing.lg },
  earningsLabel: { fontSize: FontSize.md, color: 'rgba(255,255,255,0.8)', marginBottom: Spacing.sm },
  earningsValue: { fontSize: FontSize.display, fontWeight: '900', color: Colors.white },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.lg },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.lg, padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  iconBox: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  statValue: { fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, marginBottom: 4 },
  statTitle: { fontSize: FontSize.sm, color: Colors.textSecondary },
  chartContainer: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.xl, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  chartTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right', marginBottom: Spacing.md },
});
