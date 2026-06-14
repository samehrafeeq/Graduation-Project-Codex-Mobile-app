import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { missingServicesApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { formatCurrency, timeAgo } from '@/lib/utils';

export default function MissingServiceReplyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['missing-service', id],
    queryFn: () => missingServicesApi.getAll().then(res => res.data.find((item: any) => item.id === Number(id))),
  });

  const request = data;
  const isSeller = user?.role === 'seller';

  const handleReply = async () => {
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await missingServicesApi.addSellerComment(Number(id), comment);
      setComment('');
      Alert.alert('تم', 'تم إضافة عرضك بنجاح');
      refetch();
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في إضافة العرض');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (!request) return (
    <View style={styles.container}>
      <Text style={{color: Colors.white, textAlign: 'center', marginTop: 100}}>الطلب غير موجود</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>تفاصيل الطلب المفقود</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Request Details */}
        <View style={[styles.card, Shadow.sm]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{request.title}</Text>
            <Text style={styles.time}>{timeAgo(request.createdAt)}</Text>
          </View>
          <Text style={styles.desc}>{request.description}</Text>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>الميزانية المقترحة:</Text>
            <Text style={styles.budgetVal}>{formatCurrency(request.averageBudget)}</Text>
          </View>
          <View style={styles.buyerRow}>
            <Avatar uri={request.buyer?.avatar} name={request.buyer?.name} size={28} />
            <Text style={styles.buyerName}>{request.buyer?.name}</Text>
          </View>
        </View>

        {/* Existing Replies */}
        <Text style={styles.sectionTitle}>العروض المقدمة</Text>
        {request.comments && request.comments.length > 0 ? (
          request.comments.map((c: any, i: number) => (
            <View key={i} style={[styles.replyCard, Shadow.sm]}>
              <View style={styles.replyHeader}>
                <Avatar uri={c.seller?.avatar} name={c.seller?.name} size={32} />
                <View style={styles.replyInfo}>
                  <Text style={styles.replyName}>{c.seller?.name}</Text>
                  <Text style={styles.replyTime}>{timeAgo(c.createdAt)}</Text>
                </View>
              </View>
              <Text style={styles.replyText}>{c.comment}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noReplies}>لا توجد عروض حتى الآن. كن أول من يقدم عرضاً!</Text>
        )}

        {/* Reply Form */}
        {isSeller && (
          <View style={styles.replyForm}>
            <Text style={styles.formTitle}>أضف عرضك</Text>
            <Input
              placeholder="اكتب تفاصيل عرضك والسعر المقترح والمدة..."
              multiline
              numberOfLines={4}
              value={comment}
              onChangeText={setComment}
            />
            <Button
              title="إرسال العرض"
              onPress={handleReply}
              loading={submitting}
              style={{ marginTop: Spacing.sm }}
            />
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right' },
  content: { padding: Spacing.lg },
  card: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.xl },
  cardHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm },
  cardTitle: { flex: 1, fontSize: FontSize.lg, fontWeight: '800', color: Colors.white, textAlign: 'right', marginLeft: Spacing.sm },
  time: { fontSize: FontSize.xs, color: Colors.textMuted },
  desc: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'right', lineHeight: 24, marginBottom: Spacing.md },
  budgetRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.xs, backgroundColor: Colors.primaryGlow, padding: Spacing.sm, borderRadius: BorderRadius.md, marginBottom: Spacing.md },
  budgetLabel: { fontSize: FontSize.sm, color: Colors.text },
  budgetVal: { fontSize: FontSize.md, fontWeight: '800', color: Colors.primary },
  buyerRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: Spacing.sm },
  buyerName: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '600' },
  sectionTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right', marginBottom: Spacing.md },
  replyCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  replyHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  replyInfo: { flex: 1 },
  replyName: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.white, textAlign: 'right' },
  replyTime: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'right' },
  replyText: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'right', lineHeight: 22 },
  noReplies: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', marginBottom: Spacing.xl, fontStyle: 'italic' },
  replyForm: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, marginTop: Spacing.lg },
  formTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.primary, textAlign: 'right', marginBottom: Spacing.sm },
});
