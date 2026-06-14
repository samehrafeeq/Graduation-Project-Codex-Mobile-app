import React, { useState, useRef } from 'react';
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
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { aiSupportApi } from '@/lib/api';
import { Colors, FontSize, Spacing, BorderRadius } from '@/constants/colors';
import { timeAgo } from '@/lib/utils';

type Role = 'user' | 'assistant';

interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: string;
}

const WELCOME_MSG: Message = {
  id: 'welcome',
  role: 'assistant',
  content: 'مرحباً! أنا مساعدك الذكي في منصة خدماتي 🤖\n\nيمكنني مساعدتك في:\n• الإجابة على أسئلتك حول الخدمات\n• حل المشكلات التقنية\n• الإرشاد في استخدام المنصة\n\nكيف يمكنني مساعدتك اليوم؟',
  createdAt: new Date().toISOString(),
};

export default function AIChatScreen() {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MSG]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMsg: Message = {
      id: String(Date.now()),
      role: 'user',
      content: inputText.trim(),
      createdAt: new Date().toISOString(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputText('');
    setIsLoading(true);

    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const history = newMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await aiSupportApi.chat({ message: userMsg.content, history });

      const aiMsg: Message = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: res.data.reply || res.data.message || 'عذراً، لم أتمكن من الرد. حاول مرة أخرى.',
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch {
      const errMsg: Message = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: 'عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.',
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.msgWrapper, isUser ? styles.msgRight : styles.msgLeft]}>
        {!isUser && (
          <View style={styles.aiAvatar}>
            <Text style={styles.aiAvatarText}>🤖</Text>
          </View>
        )}
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI]}>
          <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>
            {item.content}
          </Text>
          <Text style={[styles.bubbleTime, isUser && styles.bubbleTimeUser]}>
            {timeAgo(item.createdAt)}
          </Text>
        </View>
      </View>
    );
  };

  const quickQuestions = [
    'كيف أطلب خدمة؟',
    'كيف أشحن محفظتي؟',
    'كيف أصبح بائعاً؟',
    'كيف أتواصل مع البائع؟',
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <LinearGradient colors={['#1A1A2E', '#0F0F1A']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-forward" size={22} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.aiHeaderAvatar}>
            <Text style={{ fontSize: 22 }}>🤖</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>الدعم الذكي</Text>
            <Text style={styles.headerSubtitle}>متاح 24/7</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.msgList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
      />

      {/* Loading indicator */}
      {isLoading && (
        <View style={styles.loadingRow}>
          <View style={styles.aiAvatar}>
            <Text>🤖</Text>
          </View>
          <View style={[styles.bubble, styles.bubbleAI, styles.loadingBubble]}>
            <ActivityIndicator size="small" color={Colors.primary} />
          </View>
        </View>
      )}

      {/* Quick questions (only if chat is at welcome) */}
      {messages.length === 1 && (
        <View style={styles.quickQuestions}>
          {quickQuestions.map((q, i) => (
            <TouchableOpacity
              key={i}
              style={styles.quickBtn}
              onPress={() => {
                setInputText(q);
              }}
            >
              <Text style={styles.quickBtnText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Input */}
      <View style={styles.inputBar}>
        <TouchableOpacity
          style={[styles.sendBtn, (!inputText.trim() || isLoading) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim() || isLoading}
        >
          <Ionicons name="send" size={22} color={Colors.white} />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="اكتب سؤالك هنا..."
          placeholderTextColor={Colors.textMuted}
          value={inputText}
          onChangeText={setInputText}
          multiline
          textAlign="right"
          onSubmitEditing={handleSend}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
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
  headerInfo: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  aiHeaderAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primaryGlow, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.white, textAlign: 'right' },
  headerSubtitle: { fontSize: FontSize.xs, color: Colors.success, textAlign: 'right' },
  msgList: { padding: Spacing.md, gap: Spacing.sm },
  msgWrapper: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.xs, marginBottom: Spacing.xs },
  msgRight: { justifyContent: 'flex-end' },
  msgLeft: { justifyContent: 'flex-start', flexDirection: 'row-reverse' },
  aiAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.primaryGlow, alignItems: 'center', justifyContent: 'center' },
  aiAvatarText: { fontSize: 16 },
  bubble: { maxWidth: '80%', padding: Spacing.sm + 2, borderRadius: BorderRadius.lg },
  bubbleUser: { backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  bubbleAI: { backgroundColor: Colors.surface, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'right', lineHeight: 22 },
  bubbleTextUser: { color: Colors.white },
  bubbleTime: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'left', marginTop: 4 },
  bubbleTimeUser: { color: 'rgba(255,255,255,0.6)' },
  loadingRow: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: Spacing.xs, padding: Spacing.sm, paddingHorizontal: Spacing.md },
  loadingBubble: { paddingHorizontal: Spacing.lg },
  quickQuestions: { padding: Spacing.md, gap: Spacing.xs },
  quickBtn: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  quickBtnText: { fontSize: FontSize.sm, color: Colors.primary, textAlign: 'right', fontWeight: '600' },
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
  sendBtn: { width: 44, height: 44, backgroundColor: Colors.primary, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { backgroundColor: Colors.surface },
});
