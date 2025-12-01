import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSettings } from '@/contexts/SettingsContext';
import { useInvoiceStatistics, useInvoices } from '@/contexts/InvoiceContext';
import { formatCurrency } from '@/utils/calculations';
import StatCard from '@/components/ui/StatCard';
import InvoiceCard from '@/components/ui/InvoiceCard';
import Button from '@/components/ui/Button';
import {
  FileText,
  DollarSign,
  Clock,
  AlertCircle,
  Plus,
  TrendingUp,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function DashboardScreen() {
  const router = useRouter();
  const { isDark, settings } = useSettings();
  const stats = useInvoiceStatistics();
  const { invoices } = useInvoices();

  const recentInvoices = invoices
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={isDark ? ['#1e3a8a', '#1f2937'] : ['#3b82f6', '#2563eb']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Welcome back!</Text>
              <Text style={styles.companyName}>{settings.companyName}</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/invoices/create' as any)}
              style={styles.headerButton}
              activeOpacity={0.8}
            >
              <Plus size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.mainStats}>
            <View style={styles.mainStatItem}>
              <Text style={styles.mainStatLabel}>Total Revenue</Text>
              <Text style={styles.mainStatValue}>
                {formatCurrency(stats.totalRevenue, settings.currency)}
              </Text>
            </View>
            <View style={styles.mainStatDivider} />
            <View style={styles.mainStatItem}>
              <Text style={styles.mainStatLabel}>Pending</Text>
              <Text style={styles.mainStatValue}>
                {formatCurrency(stats.pendingRevenue, settings.currency)}
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Overview
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.statsGrid}
          >
            <StatCard
              title="Total Invoices"
              value={stats.totalInvoices}
              icon={<FileText size={24} color="#2563eb" />}
              color="#2563eb"
            />
            <StatCard
              title="Paid"
              value={stats.paidInvoices}
              icon={<DollarSign size={24} color="#10b981" />}
              color="#10b981"
              subtitle={formatCurrency(stats.totalRevenue, settings.currency)}
            />
            <StatCard
              title="Pending"
              value={stats.pendingInvoices}
              icon={<Clock size={24} color="#f59e0b" />}
              color="#f59e0b"
              subtitle={formatCurrency(stats.pendingRevenue, settings.currency)}
            />
            <StatCard
              title="Overdue"
              value={stats.overdueInvoices}
              icon={<AlertCircle size={24} color="#ef4444" />}
              color="#ef4444"
              subtitle={formatCurrency(stats.overdueRevenue, settings.currency)}
            />
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
              Recent Invoices
            </Text>
            <TouchableOpacity onPress={() => router.push('/invoices' as any)}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {recentInvoices.length === 0 ? (
            <View style={styles.emptyState}>
              <TrendingUp size={64} color={isDark ? '#4b5563' : '#d1d5db'} />
              <Text style={[styles.emptyTitle, isDark && styles.textDark]}>
                No invoices yet
              </Text>
              <Text style={[styles.emptySubtitle, isDark && styles.textSecondaryDark]}>
                Create your first invoice to get started
              </Text>
              <Button
                title="Create Invoice"
                onPress={() => router.push('/invoices/create' as any)}
                style={styles.createButton}
              />
            </View>
          ) : (
            recentInvoices.map((invoice) => (
              <InvoiceCard
                key={invoice.id}
                invoice={invoice}
                onPress={() => router.push(`/invoices/${invoice.id}` as any)}
              />
            ))
          )}
        </View>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  greeting: {
    fontSize: 16,
    color: '#dbeafe',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#fff',
  },
  headerButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 20,
  },
  mainStatItem: {
    flex: 1,
  },
  mainStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 20,
  },
  mainStatLabel: {
    fontSize: 13,
    color: '#dbeafe',
    marginBottom: 6,
    fontWeight: '500' as const,
  },
  mainStatValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#fff',
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
  },
  seeAllText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#2563eb',
  },
  statsGrid: {
    gap: 12,
    paddingRight: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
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
