import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSettings } from '@/contexts/SettingsContext';
import { useFilteredInvoices } from '@/contexts/InvoiceContext';
import InvoiceCard from '@/components/ui/InvoiceCard';
import Button from '@/components/ui/Button';
import { Search, Plus, Filter, FileText } from 'lucide-react-native';
import type { InvoiceStatus } from '@/types/invoice';

export default function InvoicesListScreen() {
  const router = useRouter();
  const { isDark } = useSettings();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const invoices = useFilteredInvoices(search, statusFilter);

  const filters: { label: string; value: InvoiceStatus | 'all' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Draft', value: 'draft' },
    { label: 'Pending', value: 'pending' },
    { label: 'Paid', value: 'paid' },
    { label: 'Overdue', value: 'overdue' },
  ];

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Stack.Screen
        options={{
          title: 'Invoices',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push('/invoices/create' as any)}
              style={styles.headerButton}
            >
              <Plus size={24} color="#2563eb" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.searchSection}>
        <View style={[styles.searchContainer, isDark && styles.searchContainerDark]}>
          <Search size={20} color={isDark ? '#9ca3af' : '#6b7280'} />
          <TextInput
            style={[styles.searchInput, isDark && styles.searchInputDark]}
            placeholder="Search invoices..."
            placeholderTextColor={isDark ? '#9ca3af' : '#6b7280'}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity
          style={[styles.filterButton, isDark && styles.filterButtonDark]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter size={20} color={isDark ? '#f9fafb' : '#1f2937'} />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              style={[
                styles.filterChip,
                statusFilter === filter.value && styles.filterChipActive,
                isDark && styles.filterChipDark,
                statusFilter === filter.value && styles.filterChipActiveDark,
              ]}
              onPress={() => setStatusFilter(filter.value)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  statusFilter === filter.value && styles.filterChipTextActive,
                  isDark && styles.filterChipTextDark,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {invoices.length === 0 ? (
          <View style={styles.emptyState}>
            <FileText size={64} color={isDark ? '#4b5563' : '#d1d5db'} />
            <Text style={[styles.emptyTitle, isDark && styles.textDark]}>
              {search || statusFilter !== 'all'
                ? 'No invoices found'
                : 'No invoices yet'}
            </Text>
            <Text style={[styles.emptySubtitle, isDark && styles.textSecondaryDark]}>
              {search || statusFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Create your first invoice to get started'}
            </Text>
            {!search && statusFilter === 'all' && (
              <Button
                title="Create Invoice"
                onPress={() => router.push('/invoices/create' as any)}
                style={styles.createButton}
              />
            )}
          </View>
        ) : (
          <>
            <Text style={[styles.resultCount, isDark && styles.textSecondaryDark]}>
              {invoices.length} {invoices.length === 1 ? 'invoice' : 'invoices'} found
            </Text>
            {invoices.map((invoice) => (
              <InvoiceCard
                key={invoice.id}
                invoice={invoice}
                onPress={() => router.push(`/invoices/${invoice.id}` as any)}
              />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  containerDark: {
    backgroundColor: '#111827',
  },
  searchSection: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  searchContainerDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1f2937',
  },
  searchInputDark: {
    color: '#f9fafb',
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  filtersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  filterChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterChipActiveDark: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  filterChipTextDark: {
    color: '#9ca3af',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  headerButton: {
    marginRight: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  resultCount: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  createButton: {
    minWidth: 200,
  },
  textDark: {
    color: '#f9fafb',
  },
  textSecondaryDark: {
    color: '#9ca3af',
  },
});
