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
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi } from '@/lib/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Colors, FontSize, Spacing, BorderRadius } from '@/constants/colors';

const schema = z
  .object({
    name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
    email: z.string().email('بريد إلكتروني غير صالح'),
    phone: z.string().min(10, 'رقم الهاتف غير صالح'),
    password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'كلمتا المرور غير متطابقتين',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

interface KycFiles {
  idDocument?: { uri: string; name: string; type: string };
  selfie?: { uri: string; name: string; type: string };
}

export default function RegisterSellerScreen() {
  const [loading, setLoading] = useState(false);
  const [kycFiles, setKycFiles] = useState<KycFiles>({});
  const [step, setStep] = useState<'info' | 'kyc'>('info');
  const [userId, setUserId] = useState<number | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const pickImage = async (key: keyof KycFiles) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setKycFiles((prev) => ({
        ...prev,
        [key]: {
          uri: asset.uri,
          name: asset.fileName || `${key}.jpg`,
          type: asset.mimeType || 'image/jpeg',
        },
      }));
    }
  };

  const onSubmitInfo = async (data: FormData) => {
    setLoading(true);
    try {
      const res = await authApi.registerSeller({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
      });
      setUserId(res.data.userId);
      setStep('kyc');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'حدث خطأ أثناء إنشاء الحساب';
      Alert.alert('خطأ', Array.isArray(msg) ? msg.join('\n') : msg);
    } finally {
      setLoading(false);
    }
  };

  const onSubmitKyc = async () => {
    if (!kycFiles.idDocument || !kycFiles.selfie) {
      Alert.alert('خطأ', 'يرجى رفع جميع المستندات المطلوبة');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('idDocument', kycFiles.idDocument as any);
      formData.append('selfie', kycFiles.selfie as any);
      await authApi.submitSellerKyc(userId!, formData);
      router.push({
        pathname: '/(auth)/verify-otp',
        params: { userId: userId!, role: 'seller' },
      });
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'حدث خطأ أثناء رفع المستندات';
      Alert.alert('خطأ', Array.isArray(msg) ? msg.join('\n') : msg);
    } finally {
      setLoading(false);
    }
  };

  const KycUploadBtn = ({
    label,
    keyName,
    icon,
  }: {
    label: string;
    keyName: keyof KycFiles;
    icon: any;
  }) => (
    <TouchableOpacity
      style={[styles.uploadBtn, kycFiles[keyName] && styles.uploadBtnDone]}
      onPress={() => pickImage(keyName)}
      activeOpacity={0.8}
    >
      {kycFiles[keyName] ? (
        <Image source={{ uri: kycFiles[keyName]!.uri }} style={styles.uploadPreview} />
      ) : (
        <>
          <Ionicons name={icon} size={32} color={Colors.textMuted} />
          <Text style={styles.uploadText}>{label}</Text>
          <Text style={styles.uploadSubText}>اضغط لاختيار صورة</Text>
        </>
      )}
      {kycFiles[keyName] && (
        <View style={styles.uploadDoneOverlay}>
          <Ionicons name="checkmark-circle" size={32} color={Colors.success} />
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={styles.gradient}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => (step === 'kyc' ? setStep('info') : router.back())}
          >
            <Ionicons name="arrow-forward" size={24} color={Colors.text} />
          </TouchableOpacity>

          <View style={styles.header}>
            <LinearGradient
              colors={['rgba(67,233,123,0.3)', 'rgba(67,233,123,0.1)']}
              style={styles.logoGradient}
            >
              <Ionicons name="storefront-outline" size={32} color={Colors.success} />
            </LinearGradient>
            <Text style={styles.title}>تسجيل كبائع</Text>
            <Text style={styles.subtitle}>
              {step === 'info' ? 'أدخل بياناتك الشخصية' : 'رفع وثائق التحقق من الهوية'}
            </Text>

            {/* Step indicator */}
            <View style={styles.steps}>
              <View style={[styles.step, step === 'info' && styles.stepActive]}>
                <Text style={[styles.stepText, step === 'info' && styles.stepTextActive]}>
                  1. البيانات
                </Text>
              </View>
              <View style={styles.stepLine} />
              <View style={[styles.step, step === 'kyc' && styles.stepActive]}>
                <Text style={[styles.stepText, step === 'kyc' && styles.stepTextActive]}>
                  2. التحقق
                </Text>
              </View>
            </View>
          </View>

          {step === 'info' ? (
            <View style={styles.form}>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, value } }) => (
                  <Input label="الاسم الكامل" placeholder="أدخل اسمك" leftIcon="person-outline" onChangeText={onChange} value={value} error={errors.name?.message} />
                )}
              />
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <Input label="البريد الإلكتروني" placeholder="example@email.com" keyboardType="email-address" autoCapitalize="none" leftIcon="mail-outline" onChangeText={onChange} value={value} error={errors.email?.message} />
                )}
              />
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, value } }) => (
                  <Input label="رقم الهاتف" placeholder="01xxxxxxxxx" keyboardType="phone-pad" leftIcon="call-outline" onChangeText={onChange} value={value} error={errors.phone?.message} />
                )}
              />
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <Input label="كلمة المرور" placeholder="8 أحرف على الأقل" isPassword leftIcon="lock-closed-outline" onChangeText={onChange} value={value} error={errors.password?.message} />
                )}
              />
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, value } }) => (
                  <Input label="تأكيد كلمة المرور" placeholder="أعد إدخال كلمة المرور" isPassword leftIcon="lock-closed-outline" onChangeText={onChange} value={value} error={errors.confirmPassword?.message} />
                )}
              />

              <Button
                title="التالي – رفع الوثائق"
                onPress={handleSubmit(onSubmitInfo)}
                loading={loading}
                size="lg"
                style={styles.submitBtn}
              />
            </View>
          ) : (
            <View style={styles.form}>
              <Text style={styles.kycNote}>
                لتفعيل حسابك كبائع، نحتاج للتحقق من هويتك. يرجى رفع الوثائق التالية:
              </Text>
              <KycUploadBtn label="صورة بطاقة الهوية" keyName="idDocument" icon="card-outline" />
              <KycUploadBtn label="صورة سيلفي مع الهوية" keyName="selfie" icon="camera-outline" />

              <Button
                title="رفع الوثائق وإنشاء الحساب"
                onPress={onSubmitKyc}
                loading={loading}
                size="lg"
                style={styles.submitBtn}
              />
            </View>
          )}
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
  steps: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md, gap: Spacing.sm },
  step: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full, backgroundColor: Colors.surface },
  stepActive: { backgroundColor: Colors.primaryGlow },
  stepText: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: '600' },
  stepTextActive: { color: Colors.primary },
  stepLine: { height: 1, width: 40, backgroundColor: Colors.border },
  form: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  submitBtn: { marginTop: Spacing.md, width: '100%' },
  kycNote: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right', marginBottom: Spacing.lg, lineHeight: 22 },
  uploadBtn: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: Spacing.lg, marginBottom: Spacing.md, minHeight: 120 },
  uploadBtnDone: { borderColor: Colors.success, borderStyle: 'solid' },
  uploadPreview: { width: '100%', height: 120, borderRadius: BorderRadius.sm, resizeMode: 'cover' },
  uploadText: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: '600', marginTop: Spacing.sm, textAlign: 'center' },
  uploadSubText: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4, textAlign: 'center' },
  uploadDoneOverlay: { position: 'absolute', top: Spacing.sm, right: Spacing.sm, backgroundColor: Colors.backgroundCard, borderRadius: 16 },
});
