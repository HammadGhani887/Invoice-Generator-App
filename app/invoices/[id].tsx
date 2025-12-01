import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSettings } from '@/contexts/SettingsContext';
import { useInvoices } from '@/contexts/InvoiceContext';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Share2 } from 'lucide-react-native';
import { formatCurrency, formatDate, getInvoiceStatusColor } from '@/utils/calculations';
import { generatePDF, sharePDF, printPDF } from '@/utils/pdf';

export default function InvoiceDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { isDark, settings } = useSettings();
  const { getInvoiceById, deleteInvoice, duplicateInvoice, updateInvoice } = useInvoices();

  const [isGenerating, setIsGenerating] = useState(false);

  const invoice = getInvoiceById(id as string);

  if (!invoice) {
    return (
      <View style={[styles.container, isDark && styles.containerDark]}>
        <Stack.Screen options={{ title: 'Invoice Not Found' }} />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, isDark && styles.textDark]}>
            Invoice not found
          </Text>
          <Button title="Go Back" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  const statusColor = getInvoiceStatusColor(invoice.status, isDark);

  const handleShare = async () => {
    try {
      setIsGenerating(true);
      const uri = await generatePDF(invoice, settings);
      if (!uri) {
        throw new Error('PDF generation returned no URI');
      }
      await sharePDF(uri, invoice.invoiceNumber);
      Alert.alert('Success', 'PDF shared successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate or share PDF';
      Alert.alert('Error', errorMessage);
      console.error('Share error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = async () => {
    try {
      setIsGenerating(true);
      await printPDF(invoice, settings);
    } catch (error) {
      Alert.alert('Error', 'Failed to print invoice');
      console.error('Print error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    try {
      setIsGenerating(true);
      const uri = await generatePDF(invoice, settings);
      if (!uri) {
        throw new Error('PDF generation returned no URI');
      }
      Alert.alert('Success', 'PDF generated successfully', [
        { text: 'Share', onPress: () => sharePDF(uri, invoice.invoiceNumber) },
        { text: 'OK' },
      ]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate PDF';
      Alert.alert('Error', errorMessage);
      console.error('Download error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDuplicate = () => {
    const duplicated = duplicateInvoice(invoice.id);
    if (duplicated) {
      Alert.alert('Success', 'Invoice duplicated successfully', [
        {
          text: 'View',
          onPress: () => router.replace(`/invoices/${duplicated.id}` as any),
        },
        { text: 'OK' },
      ]);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Invoice',
      'Are you sure you want to delete this invoice? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteInvoice(invoice.id);
            router.back();
          },
        },
      ]
    );
  };

  const handleStatusChange = (newStatus: typeof invoice.status) => {
    updateInvoice(invoice.id, { status: newStatus });
  };

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Stack.Screen
        options={{
          title: invoice.invoiceNumber,
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={handleShare}
                style={styles.headerButton}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <ActivityIndicator size="small" color="#2563eb" />
                ) : (
                  <Share2 size={22} color="#2563eb" />
                )}
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View>
              <Text style={[styles.invoiceNumber, isDark && styles.textDark]}>
                {invoice.invoiceNumber}
              </Text>
              <Text style={[styles.statusLabel, isDark && styles.textSecondaryDark]}>
                Status
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {invoice.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.statusActions}>
            <TouchableOpacity
              style={[
                styles.statusButton,
                invoice.status === 'draft' && styles.statusButtonActive,
                isDark && styles.statusButtonDark,
              ]}
              onPress={() => handleStatusChange('draft')}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  invoice.status === 'draft' && styles.statusButtonTextActive,
                ]}
              >
                Draft
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.statusButton,
                invoice.status === 'pending' && styles.statusButtonActive,
                isDark && styles.statusButtonDark,
              ]}
              onPress={() => handleStatusChange('pending')}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  invoice.status === 'pending' && styles.statusButtonTextActive,
                ]}
              >
                Pending
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.statusButton,
                invoice.status === 'paid' && styles.statusButtonActive,
                isDark && styles.statusButtonDark,
              ]}
              onPress={() => handleStatusChange('paid')}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  invoice.status === 'paid' && styles.statusButtonTextActive,
                ]}
              >
                Paid
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Client Information
          </Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isDark && styles.textSecondaryDark]}>
              Name
            </Text>
            <Text style={[styles.infoValue, isDark && styles.textDark]}>
              {invoice.client.name}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isDark && styles.textSecondaryDark]}>
              Email
            </Text>
            <Text style={[styles.infoValue, isDark && styles.textDark]}>
              {invoice.client.email}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isDark && styles.textSecondaryDark]}>
              Phone
            </Text>
            <Text style={[styles.infoValue, isDark && styles.textDark]}>
              {invoice.client.phone}
            </Text>
          </View>
          {invoice.client.address && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, isDark && styles.textSecondaryDark]}>
                Address
              </Text>
              <Text style={[styles.infoValue, isDark && styles.textDark]}>
                {invoice.client.address}
              </Text>
            </View>
          )}
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Invoice Details
          </Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isDark && styles.textSecondaryDark]}>
              Invoice Date
            </Text>
            <Text style={[styles.infoValue, isDark && styles.textDark]}>
              {formatDate(invoice.invoiceDate)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isDark && styles.textSecondaryDark]}>
              Due Date
            </Text>
            <Text style={[styles.infoValue, isDark && styles.textDark]}>
              {formatDate(invoice.dueDate)}
            </Text>
          </View>
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>Items</Text>
          {invoice.items.map((item, index) => (
            <View key={item.id} style={styles.itemContainer}>
              <View style={styles.itemHeader}>
                <Text style={[styles.itemName, isDark && styles.textDark]}>
                  {item.name}
                </Text>
                <Text style={[styles.itemTotal, isDark && styles.textDark]}>
                  {formatCurrency(item.total, settings.currency)}
                </Text>
              </View>
              {item.description && (
                <Text style={[styles.itemDescription, isDark && styles.textSecondaryDark]}>
                  {item.description}
                </Text>
              )}
              <View style={styles.itemDetails}>
                <Text style={[styles.itemDetail, isDark && styles.textSecondaryDark]}>
                  Qty: {item.quantity}
                </Text>
                <Text style={[styles.itemDetail, isDark && styles.textSecondaryDark]}>
                  Price: {formatCurrency(item.price, settings.currency)}
                </Text>
              </View>
              {index < invoice.items.length - 1 && <View style={styles.itemDivider} />}
            </View>
          ))}
        </Card>

        <Card>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, isDark && styles.textSecondaryDark]}>
              Subtotal
            </Text>
            <Text style={[styles.totalValue, isDark && styles.textDark]}>
              {formatCurrency(invoice.subtotal, settings.currency)}
            </Text>
          </View>
          {invoice.taxPercentage > 0 && (
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, isDark && styles.textSecondaryDark]}>
                Tax ({invoice.taxPercentage}%)
              </Text>
              <Text style={[styles.totalValue, isDark && styles.textDark]}>
                {formatCurrency(invoice.taxAmount, settings.currency)}
              </Text>
            </View>
          )}
          {invoice.discountPercentage > 0 && (
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, isDark && styles.textSecondaryDark]}>
                Discount ({invoice.discountPercentage}%)
              </Text>
              <Text style={[styles.totalValue, isDark && styles.textDark]}>
                -{formatCurrency(invoice.discountAmount, settings.currency)}
              </Text>
            </View>
          )}
          <View style={[styles.totalRow, styles.finalTotal]}>
            <Text style={[styles.finalLabel, isDark && styles.textDark]}>Total</Text>
            <Text style={styles.finalValue}>
              {formatCurrency(invoice.total, settings.currency)}
            </Text>
          </View>
        </Card>

        {invoice.notes && (
          <Card>
            <Text style={[styles.sectionTitle, isDark && styles.textDark]}>Notes</Text>
            <Text style={[styles.notes, isDark && styles.textDark]}>
              {invoice.notes}
            </Text>
          </Card>
        )}

        <View style={styles.actions}>
          <View style={styles.actionRow}>
            <Button
              title="Download PDF"
              onPress={handleDownload}
              variant="primary"
              style={styles.actionButton}
              loading={isGenerating}
            />
            <Button
              title="Print"
              onPress={handlePrint}
              variant="secondary"
              style={styles.actionButton}
              loading={isGenerating}
            />
          </View>
          <View style={styles.actionRow}>
            <Button
              title="Duplicate"
              onPress={handleDuplicate}
              variant="outline"
              style={styles.actionButton}
            />
            <Button
              title="Delete"
              onPress={handleDelete}
              variant="danger"
              style={styles.actionButton}
            />
          </View>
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
    padding: 16,
    paddingBottom: 100,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
    marginRight: 8,
  },
  headerButton: {
    padding: 4,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 20,
  },
  statusCard: {
    marginBottom: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  invoiceNumber: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 6,
  },
  statusLabel: {
    fontSize: 13,
    color: '#6b7280',
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 0.5,
  },
  statusActions: {
    flexDirection: 'row',
    gap: 12,
  },
  statusButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  statusButtonDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  statusButtonActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  statusButtonTextActive: {
    color: '#2563eb',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoLabel: {
    fontSize: 15,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
    flex: 1,
    textAlign: 'right',
  },
  itemContainer: {
    marginBottom: 16,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    flex: 1,
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#2563eb',
  },
  itemDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  itemDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  itemDetail: {
    fontSize: 13,
    color: '#6b7280',
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginTop: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  totalLabel: {
    fontSize: 15,
    color: '#6b7280',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#111827',
  },
  finalTotal: {
    borderTopWidth: 2,
    borderTopColor: '#e5e7eb',
    paddingTop: 16,
    marginTop: 8,
  },
  finalLabel: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  finalValue: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: '#2563eb',
  },
  notes: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
  },
  actions: {
    marginTop: 16,
    gap: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  textDark: {
    color: '#f9fafb',
  },
  textSecondaryDark: {
    color: '#9ca3af',
  },
});
