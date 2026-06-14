import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { usersApi, servicesApi } from '@/lib/api';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ServiceCard from '@/components/ServiceCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  
  const { data: profileData, isLoading: loadingProfile } = useQuery({
    queryKey: ['user-profile', id],
    queryFn: () => usersApi.getPublicProfile(Number(id)),
  });

  const { data: servicesData, isLoading: loadingServices } = useQuery({
    queryKey: ['user-services', id],
    queryFn: () => servicesApi.getSellerPublic(Number(id)),
  });

  const profile = profileData?.data;
  const services = servicesData?.data || [];
  const isMe = currentUser?.id === Number(id);

  if (loadingProfile) return <LoadingSpinner fullScreen />;
  if (!profile) return (
    <View style={styles.container}>
      <Text style={{color: Colors.white, textAlign: 'center', marginTop: 100}}>المستخدم غير موجود</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-forward" size={22} color={Colors.white} />
          </TouchableOpacity>
        </LinearGradient>

        <View style={styles.profileSection}>
          <View style={styles.avatarWrapper}>
            <Avatar uri={profile.avatar} name={profile.name} size={100} style={{borderWidth: 4, borderColor: Colors.background}} />
          </View>
          <Text style={styles.name}>{profile.name}</Text>
          <Badge
            label={profile.role === 'seller' ? 'بائع' : 'مشتري'}
            variant={profile.role === 'seller' ? 'primary' : 'secondary'}
            style={{marginTop: Spacing.sm}}
          />
          
          <View style={styles.statsRow}>
            {profile.role === 'seller' && (
              <>
                <View style={styles.statItem}>
                  <Ionicons name="star" size={16} color={Colors.warning} />
                  <Text style={styles.statVal}>{profile.rating || 'جديد'}</Text>
                </View>
                <View style={styles.statDivider} />
              </>
            )}
            <View style={styles.statItem}>
              <Ionicons name="calendar-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.statVal}>انضم في {formatDate(profile.createdAt)}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="location-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.statVal}>{profile.country || 'دولي'}</Text>
            </View>
          </View>

          {profile.bio && (
            <Text style={styles.bio}>{profile.bio}</Text>
          )}

          {!isMe && (
            <View style={styles.actionsRow}>
              <Button
                title="مراسلة"
                icon={<Ionicons name="chatbubble-outline" size={18} color={Colors.white} />}
                onPress={() => router.push('/(app)/(tabs)/chat')}
                style={{flex: 1}}
              />
            </View>
          )}
        </View>

        {profile.role === 'seller' && (
          <View style={styles.servicesSection}>
            <Text style={styles.sectionTitle}>خدمات البائع</Text>
            {loadingServices ? (
              <LoadingSpinner />
            ) : services.length === 0 ? (
              <EmptyState icon="briefcase-outline" title="لا توجد خدمات" description="هذا البائع لم يضف أي خدمات بعد" />
            ) : (
              <View style={styles.servicesGrid}>
                {services.map((s: any) => (
                  <ServiceCard key={s.id} service={s} />
                ))}
              </View>
            )}
          </View>
        )}
        <View style={{height: 40}} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 56, paddingHorizontal: Spacing.lg, paddingBottom: 60, alignItems: 'flex-end' },
  backBtn: { padding: 4 },
  profileSection: { backgroundColor: Colors.background, marginTop: -40, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: Spacing.lg, alignItems: 'center', paddingBottom: Spacing.lg },
  avatarWrapper: { marginTop: -50, marginBottom: Spacing.md, ...Shadow.lg },
  name: { fontSize: FontSize.xl, fontWeight: '900', color: Colors.white, textAlign: 'center' },
  statsRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md, marginTop: Spacing.md, backgroundColor: Colors.surface, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full },
  statItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4 },
  statVal: { fontSize: FontSize.sm, color: Colors.textSecondary },
  statDivider: { width: 1, height: 16, backgroundColor: Colors.border },
  bio: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.lg, lineHeight: 24, paddingHorizontal: Spacing.md },
  actionsRow: { flexDirection: 'row', width: '100%', gap: Spacing.md, marginTop: Spacing.xl },
  servicesSection: { padding: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '800', color: Colors.white, textAlign: 'right', marginBottom: Spacing.md },
  servicesGrid: { gap: Spacing.md },
});
