import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  FlatList,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useQuery } from '@tanstack/react-query';
import { walletApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { formatCurrency, formatDateTime } from '@/lib/utils';

type Tab = 'overview' | 'topup' | 'withdraw' | 'history';

export default function WalletScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [topupAmount, setTopupAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<number | null>(null);
  const [screenshot, setScreenshot] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawPhone, setWithdrawPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: walletData, refetch: refetchWallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => walletApi.getMyWallet(),
  });
  const { data: txData, refetch: refetchTx } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => walletApi.getMyTransactions(),
  });
  const { data: methodsData } = useQuery({
    queryKey: ['payment-methods'],
    queryFn: () => walletApi.getPaymentMethods(),
  });
  const { data: topupRequestsData, refetch: refetchTopup } = useQuery({
    queryKey: ['topup-requests'],
    queryFn: () => walletApi.getMyTopupRequests(),
  });

  const wallet = walletData?.data;
  const transactions = txData?.data || [];
  const methods = methodsData?.data || [];
  const topupRequests = topupRequestsData?.data || [];

  const pickScreenshot = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const a = result.assets[0];
      setScreenshot({ uri: a.uri, name: a.fileName || 'screenshot.jpg', type: a.mimeType || 'image/jpeg' });
    }
  };

  const handleTopup = async () => {
    if (!selectedMethod) { Alert.alert('خطأ', 'اختر طريقة الدفع'); return; }
    if (!topupAmount || isNaN(Number(topupAmount)) || Number(topupAmount) <= 0) {
      Alert.alert('خطأ', 'أدخل مبلغاً صحيحاً'); return;
    }
    setSubmitting(true);
    try {
      await walletApi.createTopupRequest({
        paymentMethodId: selectedMethod,
        amount: Number(topupAmount),
        screenshot,
      });
      Alert.alert('تم', 'تم إرسال طلب الشحن، سيتم مراجعته من الإدارة');
      setTopupAmount('');
      setSelectedMethod(null);
      setScreenshot(null);
      refetchTopup();
      setActiveTab('overview');
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في إرسال طلب الشحن');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || isNaN(Number(withdrawAmount)) || Number(withdrawAmount) <= 0) {
      Alert.alert('خطأ', 'أدخل مبلغاً صحيحاً'); return;
    }
    if (!withdrawPhone) { Alert.alert('خطأ', 'أدخل رقم الهاتف'); return; }
    if (Number(withdrawAmount) > (wallet?.balance || 0)) {
      Alert.alert('خطأ', 'الرصيد غير كافٍ'); return;
    }
    setSubmitting(true);
    try {
      await walletApi.requestWithdrawal({ amount: Number(withdrawAmount), phoneNumber: withdrawPhone });
      Alert.alert('تم', 'تم إرسال طلب السحب بنجاح');
      setWithdrawAmount('');
      setWithdrawPhone('');
      refetchWallet();
      setActiveTab('overview');
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في طلب السحب');
    } finally {
      setSubmitting(false);
    }
  };

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'overview', label: 'الرصيد', icon: 'wallet-outline' },
    { key: 'topup', label: 'شحن', icon: 'add-circle-outline' },
    { key: 'withdraw', label: 'سحب', icon: 'arrow-up-circle-outline' },
    { key: 'history', label: 'السجل', icon: 'time-outline' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>المحفظة الرقمية</Text>

        {/* Balance Card */}
        <LinearGradient colors={Colors.gradientPrimary} style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>الرصيد الحالي</Text>
          <Text style={styles.balanceAmount}>
            {formatCurrency(wallet?.balance || 0)}
          </Text>
          <Text style={styles.balanceUser}>{user?.name}</Text>
        </LinearGradient>

        {/* Tabs */}
        <View style={styles.tabs}>
          {tabs.map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tab, activeTab === t.key && styles.tabActive]}
              onPress={() => setActiveTab(t.key)}
            >
              <Ionicons name={t.icon} size={18} color={activeTab === t.key ? Colors.primary : Colors.textMuted} />
              <Text style={[styles.tabText, activeTab === t.key && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <View>
            <Text style={styles.sectionTitle}>طلبات الشحن الأخيرة</Text>
            {topupRequests.length === 0 ? (
              <EmptyState icon="receipt-outline" title="لا توجد طلبات شحن" />
            ) : (
              topupRequests.slice(0, 5).map((req: any) => (
                <View key={req.id} style={[styles.card, Shadow.sm]}>
                  <View style={styles.cardRow}>
                    <Badge
                      label={req.status === 'pending' ? 'قيد المراجعة' : req.status === 'approved' ? 'مقبول' : 'مرفوض'}
                      variant={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'error' : 'warning'}
                      size="sm"
                    />
                    <Text style={styles.cardAmount}>{formatCurrency(req.amount)}</Text>
                  </View>
                  <Text style={styles.cardDate}>{formatDateTime(req.createdAt)}</Text>
                  {req.reviewNote && <Text style={styles.cardNote}>{req.reviewNote}</Text>}
                </View>
              ))
            )}

            <Text style={[styles.sectionTitle, { marginTop: Spacing.lg }]}>آخر المعاملات</Text>
            {transactions.slice(0, 5).map((tx: any) => (
              <View key={tx.id} style={[styles.card, Shadow.sm]}>
                <View style={styles.cardRow}>
                  <Text style={[styles.txAmount, tx.type === 'credit' || tx.type === 'order_earning' || tx.type === 'topup' || tx.type === 'refund' ? styles.credit : styles.debit]}>
                    {tx.type === 'credit' || tx.type === 'order_earning' || tx.type === 'topup' || tx.type === 'refund' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </Text>
                  <Text style={styles.txDesc} numberOfLines={1}>{tx.description || tx.type}</Text>
                </View>
                <Text style={styles.cardDate}>{formatDateTime(tx.createdAt)}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Topup Tab */}
        {activeTab === 'topup' && (
          <View>
            <Text style={styles.sectionTitle}>طريقة الدفع</Text>
            {methods.filter((m: any) => m.isActive).map((m: any) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.methodCard, selectedMethod === m.id && styles.methodCardSelected]}
                onPress={() => setSelectedMethod(m.id)}
              >
                <View style={styles.methodCheck}>
                  <Ionicons
                    name={selectedMethod === m.id ? 'radio-button-on' : 'radio-button-off'}
                    size={22}
                    color={selectedMethod === m.id ? Colors.primary : Colors.textMuted}
                  />
                </View>
                <View style={styles.methodInfo}>
                  <Text style={styles.methodName}>{m.name}</Text>
                  <Text style={styles.methodType}>{m.type}</Text>
                  <Text style={styles.methodNumber}>{m.accountNumber}</Text>
                </View>
              </TouchableOpacity>
            ))}

            <Input
              label="المبلغ (EGP)"
              placeholder="0.00"
              keyboardType="numeric"
              leftIcon="cash-outline"
              value={topupAmount}
              onChangeText={setTopupAmount}
              containerStyle={{ marginTop: Spacing.md }}
            />

            <TouchableOpacity style={styles.uploadScreenshot} onPress={pickScreenshot} activeOpacity={0.8}>
              {screenshot ? (
                <Image source={{ uri: screenshot.uri }} style={styles.screenshotPreview} />
              ) : (
                <>
                  <Ionicons name="image-outline" size={28} color={Colors.textMuted} />
                  <Text style={styles.uploadText}>ارفع إيصال الدفع (اختياري)</Text>
                </>
              )}
            </TouchableOpacity>

            <Button title="إرسال طلب الشحن" onPress={handleTopup} loading={submitting} size="lg" style={{ marginTop: Spacing.md }} />
          </View>
        )}

        {/* Withdraw Tab */}
        {activeTab === 'withdraw' && (
          <View>
            <View style={[styles.balanceSmall, Shadow.sm]}>
              <Text style={styles.balanceSmallLabel}>الرصيد المتاح للسحب</Text>
              <Text style={styles.balanceSmallAmount}>{formatCurrency(wallet?.balance || 0)}</Text>
            </View>
            <Input label="المبلغ المراد سحبه" placeholder="0.00" keyboardType="numeric" leftIcon="cash-outline" value={withdrawAmount} onChangeText={setWithdrawAmount} />
            <Input label="رقم الهاتف (للاستلام)" placeholder="01xxxxxxxxx" keyboardType="phone-pad" leftIcon="call-outline" value={withdrawPhone} onChangeText={setWithdrawPhone} />
            <Button title="طلب السحب" onPress={handleWithdraw} loading={submitting} size="lg" style={{ marginTop: Spacing.md }} />
          </View>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <View>
            {transactions.length === 0 ? (
              <EmptyState icon="time-outline" title="لا توجد معاملات" />
            ) : (
              transactions.map((tx: any) => (
                <View key={tx.id} style={[styles.card, Shadow.sm]}>
                  <View style={styles.cardRow}>
                    <Text style={[styles.txAmount, tx.type === 'credit' || tx.type === 'order_earning' || tx.type === 'topup' || tx.type === 'refund' ? styles.credit : styles.debit]}>
                      {tx.type === 'credit' || tx.type === 'order_earning' || tx.type === 'topup' || tx.type === 'refund' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </Text>
                    <Text style={styles.txDesc} numberOfLines={1}>{tx.description || tx.type}</Text>
                  </View>
                  <Text style={styles.cardDate}>{formatDateTime(tx.createdAt)}</Text>
                </View>
              ))
            )}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: Spacing.lg, paddingBottom: 0 },
  backBtn: { marginBottom: Spacing.sm },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right', marginBottom: Spacing.md },
  balanceCard: { borderRadius: BorderRadius.xl, padding: Spacing.xl, alignItems: 'center', marginBottom: Spacing.lg },
  balanceLabel: { fontSize: FontSize.md, color: 'rgba(255,255,255,0.8)', marginBottom: Spacing.sm },
  balanceAmount: { fontSize: FontSize.display, fontWeight: '900', color: Colors.white, marginBottom: Spacing.xs },
  balanceUser: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)' },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: Colors.border, marginHorizontal: -Spacing.lg },
  tab: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, gap: 4 },
  tabActive: { borderTopWidth: 2, borderTopColor: Colors.primary },
  tabText: { fontSize: FontSize.xs, color: Colors.textMuted, fontWeight: '600' },
  tabTextActive: { color: Colors.primary },
  content: { padding: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.white, textAlign: 'right', marginBottom: Spacing.md },
  card: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardAmount: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.primary },
  cardDate: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'right' },
  cardNote: { fontSize: FontSize.sm, color: Colors.warning, textAlign: 'right', marginTop: 4 },
  txAmount: { fontSize: FontSize.lg, fontWeight: '800' },
  txDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1, textAlign: 'right' },
  credit: { color: Colors.success },
  debit: { color: Colors.error },
  methodCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1.5, borderColor: Colors.border, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  methodCardSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },
  methodCheck: {},
  methodInfo: { flex: 1 },
  methodName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right' },
  methodType: { fontSize: FontSize.xs, color: Colors.primary, textAlign: 'right', marginTop: 2 },
  methodNumber: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right', marginTop: 2 },
  uploadScreenshot: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: Spacing.lg, minHeight: 100 },
  screenshotPreview: { width: '100%', height: 120, borderRadius: BorderRadius.sm, resizeMode: 'cover' },
  uploadText: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: Spacing.sm },
  balanceSmall: { backgroundColor: Colors.primaryGlow, borderRadius: BorderRadius.lg, padding: Spacing.lg, alignItems: 'center', marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.primary },
  balanceSmallLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: 4 },
  balanceSmallAmount: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.primary },
});
