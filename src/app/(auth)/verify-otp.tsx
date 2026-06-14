import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { authApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/ui/Button';
import { Colors, FontSize, Spacing, BorderRadius } from '@/constants/colors';

export default function VerifyOtpScreen() {
  const { userId, role } = useLocalSearchParams<{ userId: string; role: string }>();
  const { setAuth } = useAuth();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(60);
  const refs = Array.from({ length: 6 }, () => useRef<TextInput>(null));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (text: string, index: number) => {
    const newCode = [...code];
    newCode[index] = text.slice(-1);
    setCode(newCode);
    if (text && index < 5) {
      refs[index + 1].current?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      refs[index - 1].current?.focus();
    }
  };

  const onVerify = async () => {
    const fullCode = code.join('');
    if (fullCode.length < 6) {
      Alert.alert('خطأ', 'يرجى إدخال الكود كاملاً');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.verifyOtp({
        userId: parseInt(userId!),
        code: fullCode,
      });
      if (res.data.token) {
        await setAuth(res.data.token, res.data.user);
        router.replace('/(app)/(tabs)/home');
      } else {
        // OTP verified but need to login
        router.replace('/(auth)/login');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'كود غير صالح';
      Alert.alert('خطأ', Array.isArray(msg) ? msg.join('\n') : msg);
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (timer > 0) return;
    setResending(true);
    try {
      await authApi.resendOtp(parseInt(userId!));
      setTimer(60);
      Alert.alert('تم', 'تم إرسال كود جديد');
    } catch {
      Alert.alert('خطأ', 'فشل في إعادة الإرسال');
    } finally {
      setResending(false);
    }
  };

  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={styles.gradient}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={24} color={Colors.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <LinearGradient colors={Colors.gradientPrimary} style={styles.logoGradient}>
            <Ionicons name="shield-checkmark-outline" size={32} color={Colors.white} />
          </LinearGradient>
          <Text style={styles.title}>التحقق من الهاتف</Text>
          <Text style={styles.subtitle}>
            تم إرسال كود التحقق المكون من 6 أرقام إلى هاتفك
          </Text>
        </View>

        {/* OTP Input */}
        <View style={styles.otpContainer}>
          {code.map((digit, i) => (
            <TextInput
              key={i}
              ref={refs[i]}
              style={[styles.otpInput, digit ? styles.otpInputFilled : null]}
              value={digit}
              onChangeText={(t) => handleChange(t, i)}
              onKeyPress={(e) => handleKeyPress(e, i)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        <Button
          title="تحقق"
          onPress={onVerify}
          loading={loading}
          size="lg"
          style={styles.btn}
        />

        <TouchableOpacity style={styles.resend} onPress={onResend} disabled={timer > 0}>
          <Text style={[styles.resendText, timer > 0 && styles.resendDisabled]}>
            {timer > 0
              ? `إعادة الإرسال بعد ${timer} ثانية`
              : 'إعادة إرسال الكود'}
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, padding: Spacing.lg, paddingTop: 60 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg },
  header: { alignItems: 'center', marginBottom: Spacing.xxl },
  logoGradient: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  title: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.white, marginBottom: Spacing.xs },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  otpContainer: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm, marginBottom: Spacing.xl },
  otpInput: {
    width: 48,
    height: 60,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: Colors.border,
    textAlign: 'center',
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: Colors.white,
  },
  otpInputFilled: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },
  btn: { width: '100%', marginBottom: Spacing.lg },
  resend: { alignItems: 'center' },
  resendText: { fontSize: FontSize.md, color: Colors.primary, fontWeight: '600' },
  resendDisabled: { color: Colors.textMuted },
});
