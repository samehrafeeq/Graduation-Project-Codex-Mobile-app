import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { kycApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { formatDate } from '@/lib/utils';

export default function VerificationScreen() {
  const { user, refreshProfile } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['kyc-status'],
    queryFn: () => kycApi.getStatus(),
  });

  const kyc = data?.data;

  if (isLoading) return <LoadingSpinner fullScreen />;

  const statusConfig = {
    approved: {
      icon: 'shield-checkmark',
      color: Colors.success,
      bg: Colors.successBg,
      title: '✅ الحساب موثق',
      desc: 'تم التحقق من هويتك بنجاح. يمكنك الآن نشر خدماتك واستلام الطلبات.',
      badge: 'success' as const,
      label: 'موافق عليه',
    },
    pending: {
      icon: 'time',
      color: Colors.warning,
      bg: Colors.warningBg,
      title: '⏳ قيد المراجعة',
      desc: 'مستنداتك قيد المراجعة من قِبَل فريقنا. سيتم إخطارك في أقرب وقت.',
      badge: 'warning' as const,
      label: 'قيد المراجعة',
    },
    rejected: {
      icon: 'close-circle',
      color: Colors.error,
      bg: Colors.errorBg,
      title: '❌ تم رفض الطلب',
      desc: 'عذراً، تم رفض طلب التوثيق. يرجى مراجعة سبب الرفض وإعادة تقديم المستندات.',
      badge: 'error' as const,
      label: 'مرفوض',
    },
  };

  const currentStatus = kyc?.status as keyof typeof statusConfig || 'pending';
  const config = statusConfig[currentStatus];

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>توثيق الحساب (KYC)</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: config.bg, borderColor: config.color + '40' }, Shadow.md]}>
          <View style={[styles.statusIcon, { backgroundColor: config.color + '20' }]}>
            <Ionicons name={config.icon as any} size={48} color={config.color} />
          </View>
          <Text style={[styles.statusTitle, { color: config.color }]}>{config.title}</Text>
          <Text style={styles.statusDesc}>{config.desc}</Text>
          <Badge label={config.label} variant={config.badge} />
        </View>

        {/* Rejection reason */}
        {currentStatus === 'rejected' && kyc?.rejectionReason && (
          <View style={[styles.card, Shadow.sm, { borderColor: Colors.error + '40' }]}>
            <Text style={styles.cardLabel}>سبب الرفض</Text>
            <Text style={styles.rejectionReason}>{kyc.rejectionReason}</Text>
          </View>
        )}

        {/* Review date */}
        {kyc?.reviewedAt && (
          <View style={[styles.card, Shadow.sm]}>
            <Text style={styles.cardLabel}>تاريخ المراجعة</Text>
            <Text style={styles.cardValue}>{formatDate(kyc.reviewedAt)}</Text>
          </View>
        )}

        {/* Info cards */}
        {currentStatus === 'approved' && (
          <View style={styles.infoCards}>
            <View style={[styles.infoCard, Shadow.sm]}>
              <Ionicons name="briefcase-outline" size={24} color={Colors.primary} />
              <Text style={styles.infoCardText}>يمكنك الآن إضافة خدماتك</Text>
              <Button title="إدارة الخدمات" size="sm" onPress={() => router.push('/(app)/seller/services')} />
            </View>
          </View>
        )}

        {currentStatus === 'pending' && (
          <View style={[styles.card, Shadow.sm]}>
            <Text style={styles.cardLabel}>ماذا يحدث الآن؟</Text>
            <View style={styles.stepsList}>
              {[
                { step: '1', text: 'تم استلام مستنداتك بنجاح', done: true },
                { step: '2', text: 'مراجعة المستندات من قِبَل الفريق', done: false },
                { step: '3', text: 'إخطارك بنتيجة المراجعة عبر الإشعارات', done: false },
              ].map((s) => (
                <View key={s.step} style={styles.stepItem}>
                  <View style={[styles.stepDot, s.done && styles.stepDotDone]}>
                    <Text style={styles.stepNum}>{s.done ? '✓' : s.step}</Text>
                  </View>
                  <Text style={[styles.stepText, s.done && styles.stepTextDone]}>{s.text}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {currentStatus === 'rejected' && (
          <Button
            title="إعادة تقديم المستندات"
            onPress={() => router.push('/(auth)/register-seller')}
            size="lg"
            style={{ marginTop: Spacing.md }}
          />
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, gap: Spacing.sm },
  backBtn: { marginBottom: Spacing.xs },
  title: { fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right' },
  content: { padding: Spacing.lg },
  statusCard: { borderRadius: BorderRadius.xl, padding: Spacing.xl, alignItems: 'center', marginBottom: Spacing.lg, borderWidth: 1 },
  statusIcon: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  statusTitle: { fontSize: FontSize.xl, fontWeight: '900', textAlign: 'center', marginBottom: Spacing.sm },
  statusDesc: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: Spacing.md },
  card: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  cardLabel: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textMuted, textAlign: 'right', marginBottom: Spacing.sm },
  cardValue: { fontSize: FontSize.md, color: Colors.text, textAlign: 'right', fontWeight: '600' },
  rejectionReason: { fontSize: FontSize.md, color: Colors.error, textAlign: 'right', lineHeight: 22 },
  infoCards: { gap: Spacing.md, marginBottom: Spacing.md },
  infoCard: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.lg, padding: Spacing.lg, alignItems: 'center', gap: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  infoCardText: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center' },
  stepsList: { gap: Spacing.md },
  stepItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  stepDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: Colors.border },
  stepDotDone: { backgroundColor: Colors.successBg, borderColor: Colors.success },
  stepNum: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textMuted },
  stepText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right' },
  stepTextDone: { color: Colors.success },
});
