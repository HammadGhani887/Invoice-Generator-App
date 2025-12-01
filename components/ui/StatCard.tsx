import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSettings } from '@/contexts/SettingsContext';
import Card from './Card';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}

export default function StatCard({ title, value, icon, color, subtitle }: StatCardProps) {
  const { isDark } = useSettings();

  return (
    <Card style={styles.card}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        {icon}
      </View>
      <Text style={[styles.title, isDark && styles.titleDark]}>{title}</Text>
      <Text style={[styles.value, isDark && styles.valueDark]}>{value}</Text>
      {subtitle && (
        <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
          {subtitle}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 160,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 6,
    fontWeight: '500' as const,
  },
  titleDark: {
    color: '#9ca3af',
  },
  value: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 4,
  },
  valueDark: {
    color: '#f9fafb',
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
  },
  subtitleDark: {
    color: '#9ca3af',
  },
});
