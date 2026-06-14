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
  FlatList,
  Image,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { ordersApi, reviewsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import StarRating from '@/components/StarRating';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { ORDER_STATUS, ORDER_STATUS_COLOR } from '@/constants/config';
import { formatCurrency, formatDateTime } from '@/lib/utils';

type OrderStatus = keyof typeof ORDER_STATUS;

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [showStatusForm, setShowStatusForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersApi.getOne(Number(id)),
  });

  const order = data?.data;
  const isBuyer = user?.role === 'buyer';
  const isSeller = user?.role === 'seller';

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) { Alert.alert('خطأ', 'يرجى إدخال سبب الإلغاء'); return; }
    setSubmitting(true);
    try {
      await ordersApi.updateStatus(Number(id), { status: 'cancelled', cancelReason });
      refetch();
      setShowCancelForm(false);
      Alert.alert('تم', 'تم إلغاء الطلب بنجاح');
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في إلغاء الطلب');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    setSubmitting(true);
    try {
      await ordersApi.updateStatus(Number(id), { status: newStatus });
      refetch();
      setShowStatusForm(false);
      Alert.alert('تم', 'تم تحديث حالة الطلب');
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في تحديث الحالة');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReview = async () => {
    setSubmitting(true);
    try {
      await reviewsApi.create({ orderId: Number(id), rating: reviewRating, comment: reviewComment });
      refetch();
      setShowReviewForm(false);
      Alert.alert('شكراً', 'تم إرسال تقييمك بنجاح');
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في إرسال التقييم');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (!order) return null;

  const statusColor = (ORDER_STATUS_COLOR[order.status as OrderStatus] || 'muted') as any;
  const statusLabel = ORDER_STATUS[order.status as OrderStatus] || order.status;
  const otherUser = isBuyer ? order.seller : order.buyer;

  const sellerNextStatuses: Record<string, string[]> = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['in_progress', 'cancelled'],
    in_progress: ['delivered'],
    delivered: [],
    completed: [],
    cancelled: [],
  };
  const nextStatuses = sellerNextStatuses[order.status] || [];

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={22} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>تفاصيل الطلب #{order.id}</Text>
          <Badge label={statusLabel} variant={statusColor} />
        </LinearGradient>

        <View style={styles.content}>
          {/* Service Info */}
          <View style={[styles.card, Shadow.sm]}>
            <Text style={styles.cardLabel}>الخدمة</Text>
            <Text style={styles.serviceName}>{order.service?.title || 'خدمة محذوفة'}</Text>
            <View style={styles.priceRow}>
              <Text style={styles.price}>{formatCurrency(order.price || order.totalPrice)}</Text>
              <Text style={styles.priceLabel}>السعر الإجمالي</Text>
            </View>
          </View>

          {/* User Info */}
          <View style={[styles.card, Shadow.sm]}>
            <Text style={styles.cardLabel}>{isBuyer ? 'البائع' : 'المشتري'}</Text>
            <TouchableOpacity
              style={styles.userRow}
              onPress={() => router.push(`/(app)/user/${otherUser?.id}`)}
              activeOpacity={0.8}
            >
              <Ionicons name="chevron-back" size={18} color={Colors.textMuted} />
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{otherUser?.name}</Text>
                <Text style={styles.userEmail}>{otherUser?.email}</Text>
              </View>
              <Avatar uri={otherUser?.avatar} name={otherUser?.name} size={44} />
            </TouchableOpacity>
          </View>

          {/* Dates */}
          <View style={[styles.card, Shadow.sm]}>
            <Text style={styles.cardLabel}>المواعيد</Text>
            <View style={styles.dateRow}>
              <Text style={styles.dateValue}>{formatDateTime(order.createdAt)}</Text>
              <Text style={styles.dateLabel}>تاريخ الطلب</Text>
              <Ionicons name="calendar-outline" size={16} color={Colors.textMuted} />
            </View>
            {order.deliveryDueDate && (
              <View style={styles.dateRow}>
                <Text style={styles.dateValue}>{formatDateTime(order.deliveryDueDate)}</Text>
                <Text style={styles.dateLabel}>موعد التسليم</Text>
                <Ionicons name="time-outline" size={16} color={Colors.textMuted} />
              </View>
            )}
          </View>

          {/* Cancel reason */}
          {order.cancelReason && (
            <View style={[styles.card, Shadow.sm, { borderColor: Colors.error }]}>
              <Text style={styles.cardLabel}>سبب الإلغاء</Text>
              <Text style={styles.cancelReason}>{order.cancelReason}</Text>
            </View>
          )}

          {/* Buyer actions */}
          {isBuyer && order.status === 'pending' && (
            <View style={styles.actionsSection}>
              {!showCancelForm ? (
                <Button title="إلغاء الطلب" variant="danger" onPress={() => setShowCancelForm(true)} />
              ) : (
                <View style={[styles.card, Shadow.sm]}>
                  <Text style={styles.cardLabel}>سبب الإلغاء</Text>
                  <Input
                    placeholder="أدخل سبب الإلغاء..."
                    value={cancelReason}
                    onChangeText={setCancelReason}
                    multiline
                    numberOfLines={3}
                  />
                  <View style={styles.formBtns}>
                    <Button title="إلغاء" variant="outline" onPress={() => setShowCancelForm(false)} style={{ flex: 1 }} />
                    <Button title="تأكيد الإلغاء" variant="danger" onPress={handleCancelOrder} loading={submitting} style={{ flex: 1 }} />
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Buyer review after completion */}
          {isBuyer && order.status === 'completed' && !order.review && (
            <View style={styles.actionsSection}>
              {!showReviewForm ? (
                <Button title="✍️ إضافة تقييم" onPress={() => setShowReviewForm(true)} />
              ) : (
                <View style={[styles.card, Shadow.sm]}>
                  <Text style={styles.cardLabel}>تقييمك للخدمة</Text>
                  <View style={styles.ratingRow}>
                    <StarRating rating={reviewRating} editable onRate={setReviewRating} size={30} />
                  </View>
                  <Input
                    label="تعليق (اختياري)"
                    placeholder="شارك تجربتك..."
                    value={reviewComment}
                    onChangeText={setReviewComment}
                    multiline
                    numberOfLines={3}
                  />
                  <View style={styles.formBtns}>
                    <Button title="إلغاء" variant="outline" onPress={() => setShowReviewForm(false)} style={{ flex: 1 }} />
                    <Button title="إرسال التقييم" onPress={handleSubmitReview} loading={submitting} style={{ flex: 1 }} />
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Show review if exists */}
          {order.review && (
            <View style={[styles.card, Shadow.sm]}>
              <Text style={styles.cardLabel}>التقييم المقدم</Text>
              <StarRating rating={order.review.rating} showValue />
              {order.review.comment && (
                <Text style={styles.reviewComment}>{order.review.comment}</Text>
              )}
            </View>
          )}

          {/* Seller actions */}
          {isSeller && nextStatuses.length > 0 && (
            <View style={styles.actionsSection}>
              <Text style={styles.actionsTitle}>تحديث حالة الطلب</Text>
              <View style={styles.statusBtns}>
                {nextStatuses.map((s) => (
                  <Button
                    key={s}
                    title={ORDER_STATUS[s as OrderStatus] || s}
                    variant={s === 'cancelled' ? 'danger' : 'primary'}
                    onPress={() => handleUpdateStatus(s)}
                    loading={submitting}
                    size="sm"
                    style={{ flex: 1 }}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Chat with other party */}
          <View style={styles.actionsSection}>
            <Button
              title={`محادثة مع ${isBuyer ? 'البائع' : 'المشتري'}`}
              variant="outline"
              onPress={() => router.push('/(app)/(tabs)/chat')}
              icon={<Ionicons name="chatbubble-outline" size={18} color={Colors.primary} />}
            />
          </View>

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, gap: Spacing.sm },
  backBtn: { marginBottom: Spacing.xs },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right' },
  content: { padding: Spacing.lg },
  card: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  cardLabel: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textMuted, textAlign: 'right', marginBottom: Spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  serviceName: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.white, textAlign: 'right', marginBottom: Spacing.sm },
  priceRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  price: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.primary },
  priceLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  userRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  userInfo: { flex: 1 },
  userName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right' },
  userEmail: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right' },
  dateRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xs },
  dateLabel: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right' },
  dateValue: { fontSize: FontSize.sm, color: Colors.text, fontWeight: '600' },
  cancelReason: { fontSize: FontSize.md, color: Colors.error, textAlign: 'right' },
  actionsSection: { marginBottom: Spacing.md, gap: Spacing.sm },
  actionsTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right', marginBottom: Spacing.sm },
  formBtns: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  statusBtns: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  ratingRow: { alignItems: 'flex-end', marginBottom: Spacing.md },
  reviewComment: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'right', marginTop: Spacing.sm },
});
