import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { supportApi } from '@/lib/api';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { TICKET_STATUS } from '@/constants/config';
import { formatDate } from '@/lib/utils';

const schema = z.object({
  title: z.string().min(5, 'عنوان التذكرة قصير جداً'),
  issueType: z.enum(['payment', 'order', 'account', 'technical', 'other'], { required_error: 'اختر نوع المشكلة' }),
  description: z.string().min(10, 'يرجى كتابة تفاصيل المشكلة بوضوح'),
  isIssue: z.boolean().default(true),
});

type FormData = z.infer<typeof schema>;

export default function SupportScreen() {
  const [activeTab, setActiveTab] = useState<'list' | 'new'>('list');
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['my-tickets'],
    queryFn: () => supportApi.getMy(),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { isIssue: true } });

  const tickets = data?.data || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const onSubmit = async (formData: FormData) => {
    setSubmitting(true);
    try {
      await supportApi.create({
        title: formData.title,
        description: formData.description,
        issueType: formData.issueType,
        isIssue: formData.isIssue,
      });
      Alert.alert('تم', 'تم فتح التذكرة بنجاح');
      reset();
      refetch();
      setActiveTab('list');
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في فتح التذكرة');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'primary';
      case 'in_progress': return 'warning';
      case 'resolved': return 'success';
      case 'closed': return 'muted';
      default: return 'muted';
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {/* Header */}
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={22} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>الدعم الفني</Text>
        </View>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'list' && styles.tabActive]}
            onPress={() => setActiveTab('list')}
          >
            <Text style={[styles.tabText, activeTab === 'list' && styles.tabTextActive]}>التذاكر</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'new' && styles.tabActive]}
            onPress={() => setActiveTab('new')}
          >
            <Text style={[styles.tabText, activeTab === 'new' && styles.tabTextActive]}>فتح تذكرة</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {activeTab === 'list' ? (
        isLoading ? (
          <LoadingSpinner text="جاري تحميل التذاكر..." />
        ) : (
          <FlatList
            data={tickets}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.card, Shadow.sm]}
                activeOpacity={0.8}
                onPress={() => Alert.alert('التفاصيل', 'سيتم إضافة شاشة تفاصيل التذكرة لاحقاً')}
              >
                <View style={styles.cardHeader}>
                  <Badge label={TICKET_STATUS[item.status as keyof typeof TICKET_STATUS] || item.status} variant={getStatusColor(item.status)} size="sm" />
                  <Text style={styles.ticketId}>#{item.id}</Text>
                </View>
                <Text style={styles.ticketTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.ticketType}>{item.issueType}</Text>
                <Text style={styles.ticketDate}>{formatDate(item.createdAt)}</Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <EmptyState
                icon="chatbubbles-outline"
                title="لا توجد تذاكر دعم"
                description="لم تقم بفتح أي تذكرة دعم فني حتى الآن."
              />
            }
          />
        )
      ) : (
        <FlatList
          data={[]}
          renderItem={() => null}
          ListEmptyComponent={
            <View style={styles.form}>
              <Controller
                control={control}
                name="title"
                render={({ field: { onChange, value } }) => (
                  <Input label="عنوان التذكرة" placeholder="اختصر المشكلة في جملة..." onChangeText={onChange} value={value} error={errors.title?.message} />
                )}
              />
              
              <Text style={styles.label}>نوع المشكلة</Text>
              <View style={styles.typeGrid}>
                {['payment', 'order', 'account', 'technical', 'other'].map((type) => (
                  <Controller
                    key={type}
                    control={control}
                    name="issueType"
                    render={({ field: { onChange, value } }) => (
                      <TouchableOpacity
                        style={[styles.typeChip, value === type && styles.typeChipActive]}
                        onPress={() => onChange(type)}
                      >
                        <Text style={[styles.typeText, value === type && styles.typeTextActive]}>{type}</Text>
                      </TouchableOpacity>
                    )}
                  />
                ))}
              </View>
              {errors.issueType && <Text style={styles.errorText}>{errors.issueType.message}</Text>}

              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, value } }) => (
                  <Input label="التفاصيل" placeholder="اشرح المشكلة بالتفصيل..." multiline numberOfLines={5} onChangeText={onChange} value={value} error={errors.description?.message} />
                )}
              />

              <Button title="إرسال التذكرة" onPress={handleSubmit(onSubmit)} loading={submitting} size="lg" style={{ marginTop: Spacing.md }} />
            </View>
          }
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: Spacing.lg },
  headerTop: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: Spacing.lg, gap: Spacing.md },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right' },
  tabs: { flexDirection: 'row', gap: Spacing.md },
  tab: { flex: 1, paddingVertical: Spacing.sm, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: FontSize.md, color: Colors.textMuted, fontWeight: '600' },
  tabTextActive: { color: Colors.primary },
  list: { padding: Spacing.lg, gap: Spacing.sm },
  card: { backgroundColor: Colors.backgroundCard, padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  ticketId: { fontSize: FontSize.xs, color: Colors.textMuted },
  ticketTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right', marginBottom: 4 },
  ticketType: { fontSize: FontSize.sm, color: Colors.primary, textAlign: 'right', marginBottom: Spacing.sm },
  ticketDate: { fontSize: FontSize.xs, color: Colors.textSecondary, textAlign: 'right' },
  form: { padding: Spacing.lg },
  label: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textMuted, textAlign: 'right', marginBottom: Spacing.xs, marginTop: Spacing.sm },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, justifyContent: 'flex-end', marginBottom: Spacing.sm },
  typeChip: { backgroundColor: Colors.surface, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border },
  typeChipActive: { backgroundColor: Colors.primaryGlow, borderColor: Colors.primary },
  typeText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  typeTextActive: { color: Colors.primary, fontWeight: '700' },
  errorText: { color: Colors.error, fontSize: FontSize.xs, textAlign: 'right', marginTop: -4, marginBottom: Spacing.sm },
});
