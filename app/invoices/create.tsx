import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSettings } from '@/contexts/SettingsContext';
import { useInvoices } from '@/contexts/InvoiceContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Plus, Trash2, X } from 'lucide-react-native';
import type { InvoiceItem, Client, InvoiceStatus } from '@/types/invoice';
import {
  calculateItemTotal,
  recalculateInvoice,
  formatCurrency,
} from '@/utils/calculations';

export default function CreateInvoiceScreen() {
  const router = useRouter();
  const { isDark, settings } = useSettings();
  const { addInvoice, isSaving } = useInvoices();

  const [client, setClient] = useState<Client>({
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: '1',
      name: '',
      description: '',
      quantity: 1,
      price: 0,
      total: 0,
    },
  ]);

  const [taxPercentage, setTaxPercentage] = useState(0);
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('draft');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  const calculations = recalculateInvoice(items, taxPercentage, discountPercentage);

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      name: '',
      description: '',
      quantity: 1,
      price: 0,
      total: 0,
    };
    setItems([...items, newItem]);
  };

  const removeItem = (id: string) => {
    if (items.length === 1) {
      Alert.alert('Error', 'Invoice must have at least one item');
      return;
    }
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          if (field === 'quantity' || field === 'price') {
            updated.total = calculateItemTotal(updated.quantity, updated.price);
          }
          return updated;
        }
        return item;
      })
    );
  };

  const validateForm = (): boolean => {
    if (!client.name.trim()) {
      Alert.alert('Error', 'Client name is required');
      return false;
    }
    if (!client.email.trim()) {
      Alert.alert('Error', 'Client email is required');
      return false;
    }
    if (!client.phone.trim()) {
      Alert.alert('Error', 'Client phone is required');
      return false;
    }
    if (items.some((item) => !item.name.trim())) {
      Alert.alert('Error', 'All items must have a name');
      return false;
    }
    if (items.some((item) => item.quantity <= 0)) {
      Alert.alert('Error', 'All items must have a quantity greater than 0');
      return false;
    }
    if (items.some((item) => item.price < 0)) {
      Alert.alert('Error', 'Item prices must be 0 or greater');
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const invoice = addInvoice({
      client,
      items,
      subtotal: calculations.subtotal,
      taxPercentage,
      taxAmount: calculations.taxAmount,
      discountPercentage,
      discountAmount: calculations.discountAmount,
      total: calculations.total,
      notes,
      status,
      invoiceDate,
      dueDate,
    });

    Alert.alert('Success', 'Invoice created successfully', [
      {
        text: 'View Invoice',
        onPress: () => router.replace(`/invoices/${invoice.id}` as any),
      },
      {
        text: 'Create Another',
        style: 'cancel',
      },
    ]);
  };

  const statuses: { label: string; value: InvoiceStatus }[] = [
    { label: 'Draft', value: 'draft' },
    { label: 'Pending', value: 'pending' },
    { label: 'Paid', value: 'paid' },
  ];

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <X size={24} color={isDark ? '#f9fafb' : '#111827'} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Client Information
          </Text>
          <Input
            label="Client Name *"
            value={client.name}
            onChangeText={(text) => setClient({ ...client, name: text })}
            placeholder="John Doe"
            containerStyle={styles.inputContainer}
          />
          <Input
            label="Client Email *"
            value={client.email}
            onChangeText={(text) => setClient({ ...client, email: text })}
            placeholder="john@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            containerStyle={styles.inputContainer}
          />
          <Input
            label="Client Phone *"
            value={client.phone}
            onChangeText={(text) => setClient({ ...client, phone: text })}
            placeholder="+1 (555) 000-0000"
            keyboardType="phone-pad"
            containerStyle={styles.inputContainer}
          />
          <Input
            label="Client Address"
            value={client.address}
            onChangeText={(text) => setClient({ ...client, address: text })}
            placeholder="123 Main St"
            multiline
            numberOfLines={2}
            containerStyle={styles.inputContainer}
          />
        </Card>

        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Invoice Details
          </Text>
          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Invoice Date *"
                value={invoiceDate}
                onChangeText={setInvoiceDate}
                placeholder="YYYY-MM-DD"
                containerStyle={styles.inputContainer}
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Due Date *"
                value={dueDate}
                onChangeText={setDueDate}
                placeholder="YYYY-MM-DD"
                containerStyle={styles.inputContainer}
              />
            </View>
          </View>
          <Text style={[styles.label, isDark && styles.labelDark]}>Status</Text>
          <View style={styles.statusContainer}>
            {statuses.map((s) => (
              <TouchableOpacity
                key={s.value}
                style={[
                  styles.statusChip,
                  status === s.value && styles.statusChipActive,
                  isDark && styles.statusChipDark,
                ]}
                onPress={() => setStatus(s.value)}
              >
                <Text
                  style={[
                    styles.statusText,
                    status === s.value && styles.statusTextActive,
                    isDark && styles.statusTextDark,
                  ]}
                >
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, isDark && styles.textDark]}>Items</Text>
            <TouchableOpacity onPress={addItem} style={styles.addButton}>
              <Plus size={20} color="#2563eb" />
              <Text style={styles.addButtonText}>Add Item</Text>
            </TouchableOpacity>
          </View>

          {items.map((item, index) => (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={[styles.itemTitle, isDark && styles.textDark]}>
                  Item {index + 1}
                </Text>
                {items.length > 1 && (
                  <TouchableOpacity onPress={() => removeItem(item.id)}>
                    <Trash2 size={20} color="#ef4444" />
                  </TouchableOpacity>
                )}
              </View>

              <Input
                label="Item Name *"
                value={item.name}
                onChangeText={(text) => updateItem(item.id, 'name', text)}
                placeholder="Product or Service"
                containerStyle={styles.inputContainer}
              />
              <Input
                label="Description"
                value={item.description}
                onChangeText={(text) => updateItem(item.id, 'description', text)}
                placeholder="Optional description"
                multiline
                numberOfLines={2}
                containerStyle={styles.inputContainer}
              />
              <View style={styles.row}>
                <View style={styles.third}>
                  <Input
                    label="Quantity *"
                    value={item.quantity.toString()}
                    onChangeText={(text) =>
                      updateItem(item.id, 'quantity', parseInt(text) || 0)
                    }
                    keyboardType="numeric"
                    containerStyle={styles.inputContainer}
                  />
                </View>
                <View style={styles.third}>
                  <Input
                    label="Price *"
                    value={item.price.toString()}
                    onChangeText={(text) =>
                      updateItem(item.id, 'price', parseFloat(text) || 0)
                    }
                    keyboardType="decimal-pad"
                    containerStyle={styles.inputContainer}
                  />
                </View>
                <View style={styles.third}>
                  <Text style={[styles.label, isDark && styles.labelDark]}>Total</Text>
                  <View style={styles.totalContainer}>
                    <Text style={[styles.totalText, isDark && styles.textDark]}>
                      {formatCurrency(item.total, settings.currency)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </Card>

        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Calculations
          </Text>
          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Tax %"
                value={taxPercentage.toString()}
                onChangeText={(text) => setTaxPercentage(parseFloat(text) || 0)}
                keyboardType="decimal-pad"
                containerStyle={styles.inputContainer}
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Discount %"
                value={discountPercentage.toString()}
                onChangeText={(text) => setDiscountPercentage(parseFloat(text) || 0)}
                keyboardType="decimal-pad"
                containerStyle={styles.inputContainer}
              />
            </View>
          </View>

          <View style={styles.totalsCard}>
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, isDark && styles.textSecondaryDark]}>
                Subtotal
              </Text>
              <Text style={[styles.totalValue, isDark && styles.textDark]}>
                {formatCurrency(calculations.subtotal, settings.currency)}
              </Text>
            </View>
            {taxPercentage > 0 && (
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, isDark && styles.textSecondaryDark]}>
                  Tax ({taxPercentage}%)
                </Text>
                <Text style={[styles.totalValue, isDark && styles.textDark]}>
                  {formatCurrency(calculations.taxAmount, settings.currency)}
                </Text>
              </View>
            )}
            {discountPercentage > 0 && (
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, isDark && styles.textSecondaryDark]}>
                  Discount ({discountPercentage}%)
                </Text>
                <Text style={[styles.totalValue, isDark && styles.textDark]}>
                  -{formatCurrency(calculations.discountAmount, settings.currency)}
                </Text>
              </View>
            )}
            <View style={[styles.totalRow, styles.finalTotal]}>
              <Text style={styles.finalLabel}>Total</Text>
              <Text style={styles.finalValue}>
                {formatCurrency(calculations.total, settings.currency)}
              </Text>
            </View>
          </View>
        </Card>

        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>Notes</Text>
          <Input
            value={notes}
            onChangeText={setNotes}
            placeholder="Additional notes or payment terms..."
            multiline
            numberOfLines={4}
          />
        </Card>

        <Button
          title="Create Invoice"
          onPress={handleSave}
          loading={isSaving}
          style={styles.saveButton}
        />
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
    paddingBottom: Platform.OS === 'ios' ? 120 : 100,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  third: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 8,
  },
  labelDark: {
    color: '#d1d5db',
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  statusChip: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  statusChipDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  statusChipActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  statusTextDark: {
    color: '#9ca3af',
  },
  statusTextActive: {
    color: '#2563eb',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#2563eb',
  },
  itemCard: {
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    marginBottom: 16,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
  },
  totalContainer: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 12,
    justifyContent: 'center',
  },
  totalText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#2563eb',
    textAlign: 'center',
  },
  totalsCard: {
    marginTop: 8,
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
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#2563eb',
  },
  saveButton: {
    marginBottom: 16,
  },
  textDark: {
    color: '#f9fafb',
  },
  textSecondaryDark: {
    color: '#9ca3af',
  },
});
