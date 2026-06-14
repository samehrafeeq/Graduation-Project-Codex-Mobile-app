import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { chatApi } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import Avatar from '@/components/ui/Avatar';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Colors, FontSize, Spacing, BorderRadius, Shadow } from '@/constants/colors';
import { timeAgo, truncate } from '@/lib/utils';

export default function ChatListScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => chatApi.getConversations(),
    refetchInterval: 10000,
  });

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleNewMessage = () => {
      refetch();
    };

    socket.on('new_message', handleNewMessage);
    return () => {
      socket.off('new_message', handleNewMessage);
    };
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const conversations = data?.data || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>المحادثات</Text>
      </View>

      {isLoading ? (
        <LoadingSpinner text="جاري التحميل..." />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          renderItem={({ item }) => {
            const other = item.buyer || item.seller;
            const lastMsg = item.lastMessage;
            return (
              <TouchableOpacity
                style={[styles.item, Shadow.sm]}
                onPress={() => router.push(`/(app)/chat/${item.id}`)}
                activeOpacity={0.85}
              >
                <Avatar uri={other?.avatar} name={other?.name} size={52} online={other?.isOnline} />
                <View style={styles.itemContent}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemName} numberOfLines={1}>{other?.name}</Text>
                    {lastMsg && (
                      <Text style={styles.itemTime}>{timeAgo(lastMsg.createdAt)}</Text>
                    )}
                  </View>
                  <View style={styles.itemFooter}>
                    <Text style={styles.itemMsg} numberOfLines={1}>
                      {lastMsg ? truncate(lastMsg.content, 45) : 'لا توجد رسائل بعد'}
                    </Text>
                    {item.unreadCount > 0 && (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadText}>{item.unreadCount}</Text>
                      </View>
                    )}
                  </View>
                  {item.service && (
                    <Text style={styles.serviceName} numberOfLines={1}>
                      🔗 {item.service.title}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon="chatbubbles-outline"
              title="لا توجد محادثات"
              description="ابدأ محادثة مع أحد البائعين من صفحة الخدمة"
            />
          }
          ListFooterComponent={<View style={{ height: 100 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.backgroundSecondary,
    paddingTop: 56,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { fontSize: FontSize.xxl, fontWeight: '900', color: Colors.white },
  list: { padding: Spacing.lg, gap: Spacing.sm },
  item: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.backgroundCard,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  itemContent: { flex: 1 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  itemName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, flex: 1, textAlign: 'right' },
  itemTime: { fontSize: FontSize.xs, color: Colors.textMuted },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemMsg: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1, textAlign: 'right' },
  unreadBadge: {
    backgroundColor: Colors.primary,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadText: { fontSize: 11, color: Colors.white, fontWeight: '700' },
  serviceName: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'right', marginTop: 4 },
});
