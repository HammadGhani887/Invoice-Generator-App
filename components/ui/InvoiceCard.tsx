import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSettings } from '@/contexts/SettingsContext';
import { formatCurrency, formatDate, getInvoiceStatusColor } from '@/utils/calculations';
import type { Invoice } from '@/types/invoice';
import Card from './Card';
import { ChevronRight } from 'lucide-react-native';

interface InvoiceCardProps {
  invoice: Invoice;
  onPress: () => void;
}

export default function InvoiceCard({ invoice, onPress }: InvoiceCardProps) {
  const { isDark, settings } = useSettings();

  const statusColor = getInvoiceStatusColor(invoice.status, isDark);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={[styles.invoiceNumber, isDark && styles.textDark]}>
              {invoice.invoiceNumber}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {invoice.status.toUpperCase()}
              </Text>
            </View>
          </View>
          <ChevronRight size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
        </View>

        <Text style={[styles.clientName, isDark && styles.textDark]}>
          {invoice.client.name}
        </Text>
        <Text style={[styles.clientEmail, isDark && styles.textSecondaryDark]}>
          {invoice.client.email}
        </Text>

        <View style={styles.footer}>
          <View>
            <Text style={[styles.label, isDark && styles.textSecondaryDark]}>
              Due Date
            </Text>
            <Text style={[styles.date, isDark && styles.textDark]}>
              {formatDate(invoice.dueDate)}
            </Text>
          </View>
          <View style={styles.totalContainer}>
            <Text style={[styles.label, isDark && styles.textSecondaryDark]}>
              Total
            </Text>
            <Text style={[styles.total, isDark && styles.textDark]}>
              {formatCurrency(invoice.total, settings.currency)}
            </Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  invoiceNumber: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 0.5,
  },
  clientName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1f2937',
    marginBottom: 4,
  },
  clientEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  label: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
  },
  totalContainer: {
    alignItems: 'flex-end',
  },
  total: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#2563eb',
  },
  textDark: {
    color: '#f9fafb',
  },
  textSecondaryDark: {
    color: '#9ca3af',
  },
});
