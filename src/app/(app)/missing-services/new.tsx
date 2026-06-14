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
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { missingServicesApi } from '@/lib/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Colors, FontSize, Spacing, BorderRadius } from '@/constants/colors';

const schema = z.object({
  title: z.string().min(5, 'يرجى كتابة عنوان واضح للخدمة المطلوبة'),
  description: z.string().min(20, 'يرجى كتابة تفاصيل كافية ليتمكن البائعون من فهم طلبك'),
  averageBudget: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, 'أدخل ميزانية صحيحة'),
});

type FormData = z.infer<typeof schema>;

export default function NewMissingServiceScreen() {
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      await missingServicesApi.create({
        title: data.title,
        description: data.description,
        averageBudget: Number(data.averageBudget),
      });
      Alert.alert('تم', 'تم نشر طلبك بنجاح، سيتمكن البائعون من رؤيته وإضافة عروضهم.');
      router.back();
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في نشر الطلب');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>طلب خدمة غير متوفرة</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={24} color={Colors.primary} />
          <Text style={styles.infoText}>
            إذا لم تجد الخدمة التي تبحث عنها، اكتب تفاصيلها هنا وسيقوم البائعون المهتمون بالتواصل معك وتقديم عروضهم.
          </Text>
        </View>

        <View style={styles.form}>
          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, value } }) => (
              <Input label="ما هي الخدمة التي تبحث عنها؟" placeholder="مثال: مطلوب مطور لإنشاء تطبيق جوال مشابه لأوبر" onChangeText={onChange} value={value} error={errors.title?.message} />
            )}
          />
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <Input label="تفاصيل الطلب" placeholder="اشرح بدقة ما تريده، الميزات المطلوبة، وأي تفاصيل أخرى هامة تساعد البائعين على فهم طلبك..." multiline numberOfLines={6} onChangeText={onChange} value={value} error={errors.description?.message} />
            )}
          />
          <Controller
            control={control}
            name="averageBudget"
            render={({ field: { onChange, value } }) => (
              <Input label="الميزانية المقترحة (EGP)" placeholder="0.00" keyboardType="numeric" leftIcon="cash-outline" onChangeText={onChange} value={value} error={errors.averageBudget?.message} />
            )}
          />

          <Button title="نشر الطلب" onPress={handleSubmit(onSubmit)} loading={submitting} size="lg" style={{ marginTop: Spacing.md }} />
        </View>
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
  infoBox: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: Colors.primaryGlow, padding: Spacing.md, borderRadius: BorderRadius.lg, marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.primary },
  infoText: { flex: 1, fontSize: FontSize.sm, color: Colors.text, textAlign: 'right', marginRight: Spacing.md, lineHeight: 22 },
  form: { backgroundColor: Colors.backgroundCard, padding: Spacing.lg, borderRadius: BorderRadius.xl, borderWidth: 1, borderColor: Colors.border },
});
