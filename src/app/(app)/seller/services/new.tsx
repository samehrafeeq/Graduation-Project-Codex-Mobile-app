import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { servicesApi, categoriesApi } from '@/lib/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';

const schema = z.object({
  title: z.string().min(5, 'العنوان يجب أن يكون 5 أحرف على الأقل'),
  description: z.string().min(20, 'الوصف يجب أن يكون 20 حرفاً على الأقل'),
  price: z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'أدخل سعراً صحيحاً'),
  deliveryDays: z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'أدخل مدة التسليم'),
  requirements: z.string().optional(),
  categoryId: z.string().min(1, 'اختر تصنيفاً'),
});

type FormData = z.infer<typeof schema>;

interface ServiceFormProps {
  isEdit?: boolean;
}

export default function ServiceFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;
  const [images, setImages] = useState<{ uri: string; name: string; type: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getActive(),
  });

  const { data: existingData, isLoading: loadingExisting } = useQuery({
    queryKey: ['service-edit', id],
    queryFn: () => servicesApi.getOne(Number(id)),
    enabled: isEdit,
  });

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const selectedCategoryId = watch('categoryId');

  useEffect(() => {
    if (existingData?.data && isEdit) {
      const s = existingData.data;
      setValue('title', s.title);
      setValue('description', s.description);
      setValue('price', String(s.price));
      setValue('deliveryDays', String(s.deliveryDays || ''));
      setValue('requirements', s.requirements || '');
      setValue('categoryId', String(s.categoryId));
    }
  }, [existingData]);

  const categories = categoriesData?.data || [];
  const selectedCategory = categories.find((c: any) => String(c.id) === selectedCategoryId);

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      const picked = result.assets.map((a) => ({
        uri: a.uri,
        name: a.fileName || `image_${Date.now()}.jpg`,
        type: a.mimeType || 'image/jpeg',
      }));
      setImages((prev) => [...prev, ...picked].slice(0, 5));
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('price', data.price);
      formData.append('deliveryDays', data.deliveryDays);
      if (data.requirements) formData.append('requirements', data.requirements);
      formData.append('categoryId', data.categoryId);
      images.forEach((img) => {
        formData.append('images', img as any);
      });

      if (isEdit) {
        await servicesApi.update(Number(id), formData);
        Alert.alert('تم', 'تم تحديث الخدمة بنجاح');
      } else {
        await servicesApi.create(formData);
        Alert.alert('تم', 'تم إرسال الخدمة للمراجعة');
      }
      router.back();
    } catch (err: any) {
      Alert.alert('خطأ', err?.response?.data?.message || 'فشل في حفظ الخدمة');
    } finally {
      setSubmitting(false);
    }
  };

  if (isEdit && loadingExisting) return <LoadingSpinner fullScreen />;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>{isEdit ? 'تعديل الخدمة' : 'إضافة خدمة جديدة'}</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          {/* Images */}
          <Text style={styles.sectionTitle}>صور الخدمة (حتى 5 صور)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imagesRow}>
            <TouchableOpacity style={styles.addImageBtn} onPress={pickImages}>
              <Ionicons name="add" size={32} color={Colors.textMuted} />
              <Text style={styles.addImageText}>إضافة صورة</Text>
            </TouchableOpacity>
            {images.map((img, i) => (
              <View key={i} style={styles.imageItem}>
                <Image source={{ uri: img.uri }} style={styles.image} />
                <TouchableOpacity style={styles.removeImageBtn} onPress={() => removeImage(i)}>
                  <Ionicons name="close-circle" size={20} color={Colors.error} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          {/* Category */}
          <Text style={styles.sectionTitle}>التصنيف</Text>
          <TouchableOpacity
            style={[styles.categorySelector, errors.categoryId && styles.selectorError]}
            onPress={() => setShowCategoryPicker(!showCategoryPicker)}
          >
            <Ionicons name={showCategoryPicker ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textMuted} />
            <Text style={[styles.selectorText, !selectedCategory && styles.selectorPlaceholder]}>
              {selectedCategory ? selectedCategory.name : 'اختر تصنيفاً...'}
            </Text>
          </TouchableOpacity>
          {errors.categoryId && <Text style={styles.fieldError}>{errors.categoryId.message}</Text>}

          {showCategoryPicker && (
            <View style={styles.categoryDropdown}>
              {categories.map((cat: any) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryOption, selectedCategoryId === String(cat.id) && styles.categoryOptionSelected]}
                  onPress={() => {
                    setValue('categoryId', String(cat.id));
                    setShowCategoryPicker(false);
                  }}
                >
                  {cat.icon && <Text>{cat.icon} </Text>}
                  <Text style={[styles.categoryOptionText, selectedCategoryId === String(cat.id) && styles.categoryOptionTextSelected]}>
                    {cat.name}
                  </Text>
                  {selectedCategoryId === String(cat.id) && (
                    <Ionicons name="checkmark" size={16} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Fields */}
          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, value } }) => (
              <Input label="عنوان الخدمة" placeholder="مثال: تصميم شعار احترافي" leftIcon="text-outline" onChangeText={onChange} value={value} error={errors.title?.message} />
            )}
          />
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <Input label="وصف الخدمة" placeholder="اشرح ما تقدمه بالتفصيل..." leftIcon="document-text-outline" onChangeText={onChange} value={value} error={errors.description?.message} multiline numberOfLines={4} />
            )}
          />
          <View style={styles.row}>
            <Controller
              control={control}
              name="price"
              render={({ field: { onChange, value } }) => (
                <Input label="السعر (EGP)" placeholder="0.00" keyboardType="numeric" leftIcon="cash-outline" onChangeText={onChange} value={value} error={errors.price?.message} containerStyle={{ flex: 1 }} />
              )}
            />
            <Controller
              control={control}
              name="deliveryDays"
              render={({ field: { onChange, value } }) => (
                <Input label="مدة التسليم (يوم)" placeholder="3" keyboardType="numeric" leftIcon="time-outline" onChangeText={onChange} value={value} error={errors.deliveryDays?.message} containerStyle={{ flex: 1 }} />
              )}
            />
          </View>
          <Controller
            control={control}
            name="requirements"
            render={({ field: { onChange, value } }) => (
              <Input label="متطلبات العمل (اختياري)" placeholder="ما تحتاجه من العميل..." leftIcon="list-outline" onChangeText={onChange} value={value} multiline numberOfLines={3} />
            )}
          />

          <Button
            title={isEdit ? 'حفظ التعديلات' : 'إرسال للمراجعة'}
            onPress={handleSubmit(onSubmit)}
            loading={submitting}
            size="lg"
            style={{ marginTop: Spacing.md }}
          />
        </View>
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
  form: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border },
  sectionTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary, textAlign: 'right', marginBottom: Spacing.md },
  imagesRow: { gap: Spacing.sm, paddingBottom: Spacing.md, marginBottom: Spacing.md },
  addImageBtn: { width: 100, height: 100, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 4 },
  addImageText: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center' },
  imageItem: { position: 'relative' },
  image: { width: 100, height: 100, borderRadius: BorderRadius.md, resizeMode: 'cover' },
  removeImageBtn: { position: 'absolute', top: -8, right: -8, backgroundColor: Colors.backgroundCard, borderRadius: 10 },
  categorySelector: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, padding: Spacing.md, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xs },
  selectorError: { borderColor: Colors.error },
  selectorText: { flex: 1, fontSize: FontSize.md, color: Colors.text, textAlign: 'right' },
  selectorPlaceholder: { color: Colors.textMuted },
  fieldError: { fontSize: FontSize.xs, color: Colors.error, textAlign: 'right', marginBottom: Spacing.md },
  categoryDropdown: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md, overflow: 'hidden' },
  categoryOption: { flexDirection: 'row-reverse', alignItems: 'center', padding: Spacing.md, gap: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  categoryOptionSelected: { backgroundColor: Colors.primaryGlow },
  categoryOptionText: { flex: 1, fontSize: FontSize.md, color: Colors.text, textAlign: 'right' },
  categoryOptionTextSelected: { color: Colors.primary, fontWeight: '700' },
  row: { flexDirection: 'row', gap: Spacing.md },
});
