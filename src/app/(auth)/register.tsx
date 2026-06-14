import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';

export default function RegisterScreen() {
  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={styles.gradient}>
      <View style={styles.container}>
        {/* Back */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={24} color={Colors.text} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <LinearGradient colors={Colors.gradientPrimary} style={styles.logoGradient}>
            <Ionicons name="person-add" size={32} color={Colors.white} />
          </LinearGradient>
          <Text style={styles.title}>إنشاء حساب جديد</Text>
          <Text style={styles.subtitle}>اختر نوع الحساب الذي يناسبك</Text>
        </View>

        {/* Options */}
        <View style={styles.options}>
          <TouchableOpacity
            style={[styles.option, Shadow.lg]}
            onPress={() => router.push('/(auth)/register-buyer')}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={['rgba(108,99,255,0.15)', 'rgba(108,99,255,0.05)']}
              style={styles.optionGradient}
            >
              <View style={styles.optionIcon}>
                <Ionicons name="bag-outline" size={36} color={Colors.primary} />
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>مشتري</Text>
                <Text style={styles.optionDesc}>أبحث عن خدمات وأطلبها من البائعين</Text>
                <View style={styles.optionBullets}>
                  <Text style={styles.bullet}>✓ تصفح آلاف الخدمات</Text>
                  <Text style={styles.bullet}>✓ طلب وتتبع الخدمات</Text>
                  <Text style={styles.bullet}>✓ تقييم ومراجعة</Text>
                </View>
              </View>
              <Ionicons name="chevron-back" size={22} color={Colors.primary} />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.option, Shadow.lg]}
            onPress={() => router.push('/(auth)/register-seller')}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={['rgba(67,233,123,0.12)', 'rgba(67,233,123,0.04)']}
              style={styles.optionGradient}
            >
              <View style={[styles.optionIcon, { backgroundColor: 'rgba(67,233,123,0.15)' }]}>
                <Ionicons name="storefront-outline" size={36} color={Colors.success} />
              </View>
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: Colors.success }]}>بائع</Text>
                <Text style={styles.optionDesc}>أقدم خدماتي وأكسب أرباحاً</Text>
                <View style={styles.optionBullets}>
                  <Text style={styles.bullet}>✓ نشر وإدارة خدماتي</Text>
                  <Text style={styles.bullet}>✓ محفظة رقمية وأرباح</Text>
                  <Text style={styles.bullet}>✓ إحصائيات المبيعات</Text>
                </View>
              </View>
              <Ionicons name="chevron-back" size={22} color={Colors.success} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Login link */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>لديك حساب بالفعل؟ </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.footerLink}>تسجيل الدخول</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: {
    flex: 1,
    padding: Spacing.lg,
    paddingTop: 60,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logoGradient: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '900',
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  options: {
    flex: 1,
    gap: Spacing.md,
    justifyContent: 'center',
  },
  option: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionGradient: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  optionIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionContent: {
    flex: 1,
    alignItems: 'flex-end',
  },
  optionTitle: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  optionDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textAlign: 'right',
  },
  optionBullets: {
    gap: 4,
  },
  bullet: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    textAlign: 'right',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  footerText: { color: Colors.textSecondary, fontSize: FontSize.md },
  footerLink: { color: Colors.primary, fontWeight: '700', fontSize: FontSize.md },
});
