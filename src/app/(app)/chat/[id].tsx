import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { chatApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { getSocket, joinConversation, leaveConversation, sendSocketMessage, emitTyping } from '@/lib/socket';
import Avatar from '@/components/ui/Avatar';
import { Colors, FontSize, Spacing, BorderRadius } from '@/constants/colors';
import { timeAgo } from '@/lib/utils';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherUser, setOtherUser] = useState<any>(null);
  const flatListRef = useRef<FlatList>(null);
  const typingTimeout = useRef<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['messages', id],
    queryFn: async () => {
      const res = await chatApi.getMessages(Number(id));
      chatApi.markAsRead(Number(id)).catch(() => {});
      return res;
    },
  });

  useEffect(() => {
    if (data?.data) {
      const msgs = data.data.messages || [];
      setMessages(msgs);
      const other = data.data.buyer?.id === user?.id ? data.data.seller : data.data.buyer;
      setOtherUser(other);
    }
  }, [data]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    joinConversation(Number(id));

    socket.on('new_message', (msg: any) => {
      if (msg.conversationId === Number(id)) {
        setMessages((prev) => [...prev, msg]);
        chatApi.markAsRead(Number(id)).catch(() => {});
        flatListRef.current?.scrollToEnd({ animated: true });
      }
    });

    socket.on('user_typing', (data: any) => {
      if (data.conversationId === Number(id) && data.userId !== user?.id) {
        setIsTyping(true);
        clearTimeout(typingTimeout.current);
        typingTimeout.current = setTimeout(() => setIsTyping(false), 3000);
      }
    });

    return () => {
      leaveConversation(Number(id));
      socket.off('new_message');
      socket.off('user_typing');
    };
  }, [id]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendSocketMessage(Number(id), inputText.trim());
    // Optimistic update
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        content: inputText.trim(),
        senderId: user?.id,
        createdAt: new Date().toISOString(),
        isOptimistic: true,
      },
    ]);
    setInputText('');
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  const handleTyping = (text: string) => {
    setInputText(text);
    emitTyping(Number(id));
  };

  const isMine = (msg: any) => msg.senderId === user?.id || msg.sender?.id === user?.id;

  const renderMessage = ({ item }: { item: any }) => {
    const mine = isMine(item);
    return (
      <View style={[styles.msgWrapper, mine ? styles.msgRight : styles.msgLeft]}>
        {!mine && (
          <Avatar uri={otherUser?.avatar} name={otherUser?.name} size={28} />
        )}
        <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther]}>
          <Text style={[styles.bubbleText, mine && styles.bubbleTextMine]}>
            {item.content}
          </Text>
          <Text style={[styles.bubbleTime, mine && styles.bubbleTimeMine]}>
            {timeAgo(item.createdAt)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        {otherUser && (
          <View style={styles.headerUser}>
            <Avatar uri={otherUser.avatar} name={otherUser.name} size={40} online={otherUser.isOnline} />
            <View>
              <Text style={styles.headerName}>{otherUser.name}</Text>
              <Text style={styles.headerStatus}>
                {isTyping ? '🖊 يكتب...' : otherUser.isOnline ? 'متصل الآن' : 'غير متصل'}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Messages */}
      {isLoading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMessage}
          contentContainerStyle={styles.msgList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Text style={styles.emptyChatText}>ابدأ المحادثة الآن 👋</Text>
            </View>
          }
        />
      )}

      {/* Typing indicator */}
      {isTyping && (
        <View style={styles.typingBar}>
          <Text style={styles.typingText}>{otherUser?.name} يكتب...</Text>
        </View>
      )}

      {/* Input */}
      <View style={styles.inputBar}>
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Ionicons name="send" size={22} color={Colors.white} />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="اكتب رسالة..."
          placeholderTextColor={Colors.textMuted}
          value={inputText}
          onChangeText={handleTyping}
          multiline
          textAlign="right"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.backgroundSecondary,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingTop: 52,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { padding: Spacing.xs },
  headerUser: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  headerName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right' },
  headerStatus: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'right' },
  loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  msgList: { padding: Spacing.md, gap: Spacing.sm },
  msgWrapper: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.xs, marginBottom: Spacing.xs },
  msgRight: { justifyContent: 'flex-end' },
  msgLeft: { justifyContent: 'flex-start', flexDirection: 'row-reverse' },
  bubble: {
    maxWidth: '75%',
    padding: Spacing.sm + 2,
    borderRadius: BorderRadius.lg,
  },
  bubbleMine: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { fontSize: FontSize.md, color: Colors.text, textAlign: 'right' },
  bubbleTextMine: { color: Colors.white },
  bubbleTime: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'left', marginTop: 4 },
  bubbleTimeMine: { color: 'rgba(255,255,255,0.7)' },
  typingBar: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.xs },
  typingText: { fontSize: FontSize.xs, color: Colors.textMuted, fontStyle: 'italic' },
  emptyChat: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
  emptyChatText: { fontSize: FontSize.md, color: Colors.textMuted, textAlign: 'center' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    padding: Spacing.md,
    paddingBottom: Platform.OS === 'ios' ? 28 : Spacing.md,
    backgroundColor: Colors.backgroundCard,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    fontSize: FontSize.md,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    backgroundColor: Colors.primary,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
