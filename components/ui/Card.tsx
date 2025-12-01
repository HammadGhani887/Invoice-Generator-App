import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useSettings } from '@/contexts/SettingsContext';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function Card({ children, style }: CardProps) {
  const { isDark } = useSettings();

  return (
    <View style={[styles.card, isDark && styles.cardDark, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardDark: {
    backgroundColor: '#1f2937',
    shadowOpacity: 0.3,
  },
});
