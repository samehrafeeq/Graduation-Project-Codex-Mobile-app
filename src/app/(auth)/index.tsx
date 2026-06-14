import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '@/constants/colors';
import Button from '@/components/ui/Button';

const { width, height } = Dimensions.get('window');

const features = [
  { icon: 'briefcase-outline', text: 'آلاف الخدمات المتنوعة' },
  { icon: 'shield-checkmark-outline', text: 'بائعون موثقون وموثوقون' },
  { icon: 'chatbubbles-outline', text: 'تواصل مباشر وفوري' },
  { icon: 'wallet-outline', text: 'محفظة رقمية آمنة' },
];

export default function OnboardingScreen() {
  return (
    <LinearGradient
      colors={['#0F0F1A', '#1A1A2E', '#0F0F2E']}
      style={styles.container}
    >
      {/* Decorative circles */}
      <View style={styles.circle1} />
      <View style={styles.circle2} />

      {/* Logo */}
      <View style={styles.logoContainer}>
        <LinearGradient colors={Colors.gradientPrimary} style={styles.logoGradient}>
          <Ionicons name="briefcase" size={40} color={Colors.white} />
        </LinearGradient>
        <Text style={styles.appName}>خدماتي</Text>
        <Text style={styles.tagline}>منصتك لكل ما تحتاجه من خدمات</Text>
      </View>

      {/* Features */}
      <View style={styles.features}>
        {features.map((f, i) => (
          <View key={i} style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Ionicons name={f.icon as any} size={22} color={Colors.primary} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      {/* Buttons */}
      <View style={styles.buttons}>
        <Button
          title="ابدأ الآن – إنشاء حساب"
          onPress={() => router.push('/(auth)/register')}
          size="lg"
          style={styles.mainBtn}
        />
        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => router.push('/(auth)/login')}
          activeOpacity={0.8}
        >
          <Text style={styles.loginText}>
            لديك حساب بالفعل؟{' '}
            <Text style={styles.loginLink}>تسجيل الدخول</Text>
          </Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <Text style={styles.footer}>
        بالمتابعة أنت توافق على شروط الاستخدام وسياسة الخصوصية
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: 80,
    paddingBottom: 40,
  },
  circle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(108,99,255,0.08)',
    top: -80,
    right: -80,
  },
  circle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,101,132,0.06)',
    bottom: 100,
    left: -60,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logoGradient: {
    width: 88,
    height: 88,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  appName: {
    fontSize: FontSize.display,
    fontWeight: '900',
    color: Colors.white,
    marginBottom: Spacing.xs,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  features: {
    gap: Spacing.md,
    marginBottom: Spacing.xxl,
    flex: 1,
    justifyContent: 'center',
  },
  featureRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: FontSize.md,
    color: Colors.text,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  buttons: {
    gap: Spacing.md,
  },
  mainBtn: {
    width: '100%',
  },
  loginBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  loginText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  loginLink: {
    color: Colors.primary,
    fontWeight: '700',
  },
  footer: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
});
