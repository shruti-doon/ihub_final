import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather } from '@expo/vector-icons';
import { useChatStore } from '../../store/chatStore';

export default function ChatbotScreen() {
  const { activeSession, startSession, sendMessage, isTyping, error } = useChatStore();
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (!activeSession) startSession();
  }, [activeSession]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input.trim());
    setInput('');
  };

  const SUGGESTED = [
    "What does a lump feel like?",
    "When should I get a mammogram?",
    "BRCA gene risks?",
    "Lifestyle risk factors?"
  ];

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={styles.aiAvatar}>
            <Feather name="cpu" size={20} color={Colors.white} />
          </View>
          <View>
            <Text style={styles.title}>BreastCare AI</Text>
            <View style={styles.statusRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.subtitle}>Online — powered by RAG</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity>
          <Feather name="info" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={activeSession?.messages ? [...activeSession.messages].reverse() : []}
        inverted
        keyExtractor={item => item.id}
        contentContainerStyle={styles.chatScroll}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isUser = item.role === 'user';
          return (
            <View style={[styles.bubbleWrapper, isUser ? styles.bubbleUserWrapper : styles.bubbleAiWrapper]}>
              {!isUser && (
                <View style={styles.smallAiAvatar}>
                  <Feather name="cpu" size={14} color={Colors.white} />
                </View>
              )}
              <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAi]}>
                <Text style={[styles.messageText, isUser ? styles.messageTextUser : styles.messageTextAi]}>
                  {item.content}
                </Text>
                {item.sources && item.sources.length > 0 && (
                  <View style={styles.sourcesRow}>
                    {item.sources.map((src, idx) => (
                      <View key={idx} style={styles.sourceChip}>
                        <Feather name="file-text" size={10} color={Colors.textSecondary} />
                        <Text style={styles.sourceText}>{src.name.slice(0, 20)}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          );
        }}
        ListHeaderComponent={
          isTyping ? (
            <View style={[styles.bubbleWrapper, styles.bubbleAiWrapper]}>
              <View style={styles.smallAiAvatar}>
                <Feather name="cpu" size={14} color={Colors.white} />
              </View>
              <View style={[styles.bubble, styles.bubbleAi, { paddingHorizontal: 20 }]}>
                <ActivityIndicator size="small" color={Colors.primary} />
              </View>
            </View>
          ) : null
        }
      />

      <View style={styles.inputSection}>
        {(!activeSession?.messages.length) && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestedScroll}>
            {SUGGESTED.map((s, i) => (
              <TouchableOpacity key={i} style={styles.suggestedChip} onPress={() => { setInput(s); }}>
                <Text style={styles.suggestedText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
        {error && <Text style={styles.errorText}>{error}</Text>}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.textInput}
            placeholder="Ask anything about breast health..."
            placeholderTextColor={Colors.textHint}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
          />
          <TouchableOpacity 
            style={[styles.sendBtn, !input.trim() && { backgroundColor: Colors.primaryLight }]}
            onPress={handleSend}
            disabled={!input.trim() || isTyping}
          >
            <Feather name="send" size={18} color={Colors.white} style={{ marginLeft: -2 }} />
          </TouchableOpacity>
        </View>
        <Text style={styles.disclaimer}>⚠️ Not medical advice. Always consult a doctor.</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 60, paddingHorizontal: Spacing.xl, paddingBottom: 16, backgroundColor: Colors.surface, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...Shadow.card, zIndex: 10 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  aiAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FontFamily.displayMedium, fontSize: 18, color: Colors.textPrimary },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  subtitle: { fontFamily: FontFamily.body, color: Colors.textSecondary, fontSize: 12 },
  
  chatScroll: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg, gap: 16 },
  bubbleWrapper: { flexDirection: 'row', marginBottom: 16, maxWidth: '85%' },
  bubbleUserWrapper: { alignSelf: 'flex-end', justifyContent: 'flex-end' },
  bubbleAiWrapper: { alignSelf: 'flex-start' },
  smallAiAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primaryDark, alignItems: 'center', justifyContent: 'center', marginRight: 8, marginTop: 4 },
  bubble: { padding: 14, borderRadius: 20, ...Shadow.card, shadowOpacity: 0.05 },
  bubbleUser: { backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  bubbleAi: { backgroundColor: Colors.surface, borderBottomLeftRadius: 4 },
  messageText: { fontFamily: FontFamily.body, fontSize: 15, lineHeight: 22 },
  messageTextUser: { color: Colors.white },
  messageTextAi: { color: Colors.textPrimary },
  
  sourcesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: Colors.surfaceAlt },
  sourceChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceAlt, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, gap: 4 },
  sourceText: { fontFamily: FontFamily.bodyMedium, fontSize: 10, color: Colors.textSecondary },

  inputSection: { padding: Spacing.xl, backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.surfaceAlt },
  suggestedScroll: { marginBottom: 12 },
  suggestedChip: { backgroundColor: Colors.surfaceAlt, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, borderWidth: 1, borderColor: Colors.accent },
  suggestedText: { fontFamily: FontFamily.bodyMedium, fontSize: 13, color: Colors.secondary },
  errorText: { fontFamily: FontFamily.body, color: Colors.danger, fontSize: 12, marginBottom: 8, textAlign: 'center' },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  textInput: { flex: 1, backgroundColor: Colors.surfaceAlt, minHeight: 48, maxHeight: 120, borderRadius: 24, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, fontFamily: FontFamily.body, fontSize: 15, color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.accent },
  sendBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', ...Shadow.button },
  disclaimer: { textAlign: 'center', fontFamily: FontFamily.body, fontSize: 11, color: Colors.textHint, marginTop: 12 },
});
