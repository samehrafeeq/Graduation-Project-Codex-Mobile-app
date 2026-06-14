import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { formatDate } from '@/lib/utils';

interface MenuItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sublabel?: string;
  onPress: () => void;
  color?: string;
  badge?: string;
}

function MenuItem({ icon, label, sublabel, onPress, color, badge }: MenuItemProps) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.menuLeft}>
        <Ionicons name="chevron-back" size={18} color={Colors.textMuted} />
        <View>
          <Text style={[styles.menuLabel, color && { color }]}>{label}</Text>
          {sublabel && <Text style={styles.menuSublabel}>{sublabel}</Text>}
        </View>
        {badge && (
          <Badge label={badge} variant="warning" size="sm" />
        )}
      </View>
      <View style={[styles.menuIcon, color && { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon} size={20} color={color || Colors.primary} />
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('تسجيل الخروج', 'هل أنت متأكد من تسجيل الخروج؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'تسجيل الخروج',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)');
        },
      },
    ]);
  };

  const kycStatus = user?.kyc?.status;
  const kycBadge =
    kycStatus === 'pending'
      ? 'قيد المراجعة'
      : kycStatus === 'rejected'
      ? 'مرفوض'
      : undefined;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.profileHeader}>
        <View style={styles.avatarSection}>
          <Avatar uri={user?.avatar} name={user?.name} size={88} />
          <TouchableOpacity
            style={styles.editAvatarBtn}
            onPress={() => router.push('/(app)/edit-profile')}
          >
            <Ionicons name="camera" size={16} color={Colors.white} />
          </TouchableOpacity>
        </View>
        <Text style={styles.profileName}>{user?.name}</Text>
        <Text style={styles.profileEmail}>{user?.email}</Text>
        <View style={styles.profileBadges}>
          <Badge
            label={user?.role === 'seller' ? 'بائع' : 'مشتري'}
            variant={user?.role === 'seller' ? 'success' : 'primary'}
          />
          <Badge
            label={user?.isPhoneVerified ? 'موثق' : 'غير موثق'}
            variant={user?.isPhoneVerified ? 'success' : 'warning'}
          />
          {user?.status && (
            <Badge
              label={user.status === 'active' ? 'نشط' : user.status}
              variant={user.status === 'active' ? 'success' : 'error'}
            />
          )}
        </View>
        <Text style={styles.joinDate}>عضو منذ {formatDate(user?.createdAt || '')}</Text>
      </LinearGradient>

      <View style={styles.sections}>
        {/* Account section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الحساب</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="person-outline"
              label="تعديل الملف الشخصي"
              sublabel="الاسم، الصورة، البيو..."
              onPress={() => router.push('/(app)/edit-profile')}
            />
            <MenuItem
              icon="wallet-outline"
              label="المحفظة الرقمية"
              sublabel="الرصيد والمعاملات"
              onPress={() => router.push('/(app)/wallet')}
            />
            <MenuItem
              icon="notifications-outline"
              label="الإشعارات"
              onPress={() => router.push('/(app)/notifications')}
            />
          </View>
        </View>

        {/* Seller only */}
        {user?.role === 'seller' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>إدارة البيع</Text>
            <View style={styles.menuCard}>
              <MenuItem
                icon="briefcase-outline"
                label="خدماتي"
                sublabel="إدارة وإضافة الخدمات"
                onPress={() => router.push('/(app)/seller/services')}
              />
              <MenuItem
                icon="bar-chart-outline"
                label="الإحصائيات"
                sublabel="تقارير المبيعات والأرباح"
                onPress={() => router.push('/(app)/seller/stats')}
              />
              <MenuItem
                icon="shield-checkmark-outline"
                label="توثيق الحساب (KYC)"
                sublabel={kycBadge ? `الحالة: ${kycBadge}` : 'بيانات الهوية'}
                badge={kycBadge}
                onPress={() => router.push('/(app)/seller/verification')}
              />
            </View>
          </View>
        )}

        {/* Buyer only */}
        {user?.role === 'buyer' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>نشاطي</Text>
            <View style={styles.menuCard}>
              <MenuItem
                icon="heart-outline"
                label="المفضلة"
                onPress={() => router.push('/(app)/favorites')}
              />
              <MenuItem
                icon="add-circle-outline"
                label="طلبات الخدمات المفقودة"
                sublabel="اطلب خدمة غير موجودة"
                onPress={() => router.push('/(app)/missing-services/index')}
              />
            </View>
          </View>
        )}

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الدعم</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="chatbubble-ellipses-outline"
              label="تذاكر الدعم الفني"
              onPress={() => router.push('/(app)/support')}
            />
            <MenuItem
              icon="sparkles-outline"
              label="الدعم بالذكاء الاصطناعي"
              onPress={() => router.push('/(app)/ai-chat')}
            />
            <MenuItem
              icon="cube-outline"
              label="الخدمات المفقودة"
              sublabel="تصفح كل الطلبات"
              onPress={() => router.push('/(app)/missing-services/index')}
            />
          </View>
        </View>

        {/* Logout */}
        <View style={[styles.section, { marginBottom: Spacing.xxl }]}>
          <View style={styles.menuCard}>
            <MenuItem
              icon="log-out-outline"
              label="تسجيل الخروج"
              onPress={handleLogout}
              color={Colors.error}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  profileHeader: {
    alignItems: 'center',
    paddingTop: 64,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  avatarSection: { position: 'relative', marginBottom: Spacing.md },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
  },
  profileName: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.white, marginBottom: 4 },
  profileEmail: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.sm },
  profileBadges: { flexDirection: 'row', gap: Spacing.xs, flexWrap: 'wrap', justifyContent: 'center', marginBottom: Spacing.sm },
  joinDate: { fontSize: FontSize.xs, color: Colors.textMuted },
  sections: { padding: Spacing.lg },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textMuted, textAlign: 'right', marginBottom: Spacing.sm, textTransform: 'uppercase', letterSpacing: 1 },
  menuCard: { backgroundColor: Colors.backgroundCard, borderRadius: BorderRadius.xl, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  menuItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuLeft: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md, flex: 1 },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, textAlign: 'right' },
  menuSublabel: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'right', marginTop: 2 },
});
