import React, { useState, useEffect } from 'react';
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
import * as ImagePicker from 'expo-image-picker';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { usersApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { COUNTRIES, CITIES } from '@/constants/locations';

const schema = z.object({
  name: z.string().min(3, 'الاسم يجب أن يكون 3 أحرف على الأقل'),
  phone: z.string().min(10, 'أدخل رقم هاتف صحيح').optional().or(z.literal('')),
  country: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  bio: z.string().optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema>;

export default function EditProfileScreen() {
  const { user, refreshProfile } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (user) {
      setValue('name', user.name || '');
      setValue('phone', user.phone || '');
      setValue('country', user.country || '');
      setValue('city', user.city || '');
      setValue('bio', user.bio || '');
    }
  }, [user]);

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setAvatarUri(asset.uri);
      
      // Upload immediately
      try {
        const formData = new FormData();
        formData.append('avatar', {
          uri: asset.uri,
          name: asset.fileName || 'avatar.jpg',
          type: asset.mimeType || 'image/jpeg',
        } as any);
        await usersApi.uploadAvatar(formData);
        await refreshProfile();
        Alert.alert('تم', 'تم تحديث الصورة الشخصية');
      } catch (err) {
        Alert.alert('خطأ', 'فشل في رفع الصورة');
      }
    }
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      await usersApi.updateProfile(data);
      await refreshProfile();
      Alert.alert('تم', 'تم حفظ التعديلات بنجاح');
      router.back();
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في تحديث الملف الشخصي');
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
        <Text style={styles.title}>تعديل الملف الشخصي</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <Avatar uri={avatarUri || user?.avatar} name={user?.name} size={100} style={{borderWidth: 4, borderColor: Colors.background}} />
            <TouchableOpacity style={styles.editAvatarBtn} onPress={pickAvatar}>
              <Ionicons name="camera" size={20} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </View>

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
            name="phone"
            render={({ field: { onChange, value } }) => (
              <Input label="رقم الهاتف" placeholder="01xxxxxxxxx" keyboardType="phone-pad" leftIcon="call-outline" onChangeText={onChange} value={value} error={errors.phone?.message} />
            )}
          />
          <View style={{ gap: Spacing.md, marginBottom: Spacing.md }}>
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
                    setValue('city', '');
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
          </View>
          <Controller
            control={control}
            name="bio"
            render={({ field: { onChange, value } }) => (
              <Input label="نبذة عنك" placeholder="اكتب نبذة مختصرة عنك وعن مهاراتك..." multiline numberOfLines={4} onChangeText={onChange} value={value} error={errors.bio?.message} />
            )}
          />

          <Button title="حفظ التعديلات" onPress={handleSubmit(onSubmit)} loading={submitting} size="lg" style={{ marginTop: Spacing.md }} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'right' },
  content: { padding: Spacing.lg },
  avatarSection: { alignItems: 'center', marginTop: -50, marginBottom: Spacing.xl },
  avatarWrapper: { position: 'relative', ...Shadow.md },
  editAvatarBtn: { position: 'absolute', bottom: 0, left: 0, backgroundColor: Colors.primary, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: Colors.background },
  form: { backgroundColor: Colors.backgroundCard, padding: Spacing.lg, borderRadius: BorderRadius.xl, borderWidth: 1, borderColor: Colors.border },
  row: { flexDirection: 'row', gap: Spacing.md },
});
