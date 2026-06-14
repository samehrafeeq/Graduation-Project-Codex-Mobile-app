import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, BorderRadius } from '@/constants/colors';

interface SelectProps {
  label?: string;
  placeholder?: string;
  value?: string;
  options: string[];
  onChange: (val: string) => void;
  error?: string;
  leftIcon?: any;
}

export default function Select({
  label,
  placeholder = 'اختر...',
  value,
  options,
  onChange,
  error,
  leftIcon,
}: SelectProps) {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <TouchableOpacity
        style={[styles.inputBox, error && styles.inputError]}
        activeOpacity={0.8}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="chevron-down" size={20} color={Colors.textMuted} />
        
        <Text style={[styles.valueText, !value && styles.placeholderText]}>
          {value || placeholder}
        </Text>

        {leftIcon && (
          <Ionicons name={leftIcon} size={20} color={Colors.textMuted} style={styles.leftIcon} />
        )}
      </TouchableOpacity>
      
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{label || placeholder}</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={24} color={Colors.text} />
                  </TouchableOpacity>
                </View>
                
                <FlatList
                  data={options}
                  keyExtractor={(item) => item}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[styles.optionItem, value === item && styles.optionItemActive]}
                      onPress={() => {
                        onChange(item);
                        setModalVisible(false);
                      }}
                    >
                      {value === item && (
                        <Ionicons name="checkmark" size={20} color={Colors.primary} />
                      )}
                      <Text style={[styles.optionText, value === item && styles.optionTextActive]}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  )}
                  contentContainerStyle={styles.listContent}
                  showsVerticalScrollIndicator={false}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.md },
  label: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.textMuted, textAlign: 'right', marginBottom: Spacing.xs, marginLeft: 4 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 52,
  },
  inputError: { borderColor: Colors.error },
  valueText: { flex: 1, textAlign: 'right', fontSize: FontSize.md, color: Colors.text, paddingRight: Spacing.sm },
  placeholderText: { color: Colors.textMuted },
  leftIcon: { marginLeft: Spacing.sm },
  errorText: { color: Colors.error, fontSize: FontSize.xs, textAlign: 'right', marginTop: 4, marginLeft: 4 },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.backgroundCard, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, maxHeight: '60%', paddingBottom: 20 },
  modalHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.white },
  listContent: { padding: Spacing.md },
  optionItem: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', gap: Spacing.sm },
  optionItemActive: { backgroundColor: Colors.primaryGlow, borderRadius: BorderRadius.md, borderBottomWidth: 0 },
  optionText: { fontSize: FontSize.md, color: Colors.text, textAlign: 'right' },
  optionTextActive: { color: Colors.primary, fontWeight: '700' },
});
