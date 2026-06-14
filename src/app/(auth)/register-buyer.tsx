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
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi } from '@/lib/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { Colors, FontSize, Spacing, BorderRadius } from '@/constants/colors';
import { COUNTRIES, CITIES } from '@/constants/locations';

const schema = z
  .object({
    name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
    email: z.string().email('بريد إلكتروني غير صالح'),
    phone: z.string().min(10, 'رقم الهاتف غير صالح'),
    password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
    confirmPassword: z.string(),
    country: z.string().optional(),
    city: z.string().optional(),
    bio: z.string().optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'كلمتا المرور غير متطابقتين',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterBuyerScreen() {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res = await authApi.registerBuyer({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        country: data.country,
        city: data.city,
        bio: data.bio,
      });
      router.push({
        pathname: '/(auth)/verify-otp',
        params: { userId: res.data.userId, role: 'buyer' },
      });
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'حدث خطأ أثناء إنشاء الحساب';
      Alert.alert('خطأ', Array.isArray(msg) ? msg.join('\n') : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={styles.gradient}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={24} color={Colors.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <LinearGradient colors={Colors.gradientPrimary} style={styles.logoGradient}>
              <Ionicons name="bag-outline" size={32} color={Colors.white} />
            </LinearGradient>
            <Text style={styles.title}>تسجيل كمشتري</Text>
            <Text style={styles.subtitle}>أنشئ حسابك وابدأ بالبحث عن خدماتك</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.sectionTitle}>المعلومات الأساسية</Text>

            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="الاسم الكامل"
                  placeholder="أدخل اسمك الكامل"
                  leftIcon="person-outline"
                  onChangeText={onChange}
                  value={value}
                  error={errors.name?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="البريد الإلكتروني"
                  placeholder="example@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon="mail-outline"
                  onChangeText={onChange}
                  value={value}
                  error={errors.email?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="رقم الهاتف"
                  placeholder="01xxxxxxxxx"
                  keyboardType="phone-pad"
                  leftIcon="call-outline"
                  onChangeText={onChange}
                  value={value}
                  error={errors.phone?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="كلمة المرور"
                  placeholder="8 أحرف على الأقل"
                  isPassword
                  leftIcon="lock-closed-outline"
                  onChangeText={onChange}
                  value={value}
                  error={errors.password?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="تأكيد كلمة المرور"
                  placeholder="أعد إدخال كلمة المرور"
                  isPassword
                  leftIcon="lock-closed-outline"
                  onChangeText={onChange}
                  value={value}
                  error={errors.confirmPassword?.message}
                />
              )}
            />

            <Text style={styles.sectionTitle}>معلومات إضافية (اختياري)</Text>

            <Controller
              control={control}
              name="country"
              render={({ field: { onChange, value } }) => (
                <Select
                  label="الدولة"
                  placeholder="اختر الدولة"
                  leftIcon="globe-outline"
                  value={value}
                  options={COUNTRIES}
                  onChange={(val) => {
                    onChange(val);
                    // Reset city when country changes
                    control._defaultValues.city = '';
                  }}
                />
              )}
            />
            <Controller
              control={control}
              name="city"
              render={({ field: { onChange, value } }) => {
                const selectedCountry = getValues('country');
                const cityOptions = selectedCountry ? CITIES[selectedCountry] || [] : [];
                return (
                  <Select
                    label="المدينة"
                    placeholder={selectedCountry ? 'اختر المدينة' : 'اختر الدولة أولاً'}
                    leftIcon="location-outline"
                    value={value}
                    options={cityOptions}
                    onChange={onChange}
                  />
                );
              }}
            />
            <Controller
              control={control}
              name="bio"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="نبذة عنك"
                  placeholder="اكتب نبذة مختصرة..."
                  leftIcon="information-circle-outline"
                  onChangeText={onChange}
                  value={value}
                  multiline
                  numberOfLines={3}
                />
              )}
            />

            <Button
              title="إنشاء الحساب"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              size="lg"
              style={styles.submitBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: Spacing.lg, paddingTop: 60 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  logoGradient: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  title: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.white, marginBottom: Spacing.xs },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center' },
  form: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  sectionTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary, marginBottom: Spacing.md, marginTop: Spacing.sm, textAlign: 'right' },
  submitBtn: { marginTop: Spacing.md, width: '100%' },
});
