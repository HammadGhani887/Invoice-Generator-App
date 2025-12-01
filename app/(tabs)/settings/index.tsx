import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Stack } from 'expo-router';
import { useSettings } from '@/contexts/SettingsContext';
import { useInvoices } from '@/contexts/InvoiceContext';
import { SAMPLE_INVOICES } from '@/constants/sampleData';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Sun, Moon, Smartphone, Building2, DollarSign } from 'lucide-react-native';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR', 'INR', 'JPY', 'CNY', 'AUD', 'CAD'];

export default function SettingsScreen() {
  const { settings, updateSettings, themePreference, updateTheme, isDark } = useSettings();
  const { invoices, addInvoice } = useInvoices();

  const [formData, setFormData] = React.useState({
    companyName: settings.companyName,
    companyEmail: settings.companyEmail,
    companyPhone: settings.companyPhone,
    companyAddress: settings.companyAddress,
    currency: settings.currency,
    taxLabel: settings.taxLabel,
  });

  const handleSave = () => {
    updateSettings(formData);
    Alert.alert('Success', 'Settings saved successfully');
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset to default settings?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            const defaults = {
              companyName: 'Your Company',
              companyEmail: 'hello@company.com',
              companyPhone: '+1 (555) 000-0000',
              companyAddress: '123 Business St, Suite 100\nCity, State 12345',
              currency: 'USD',
              taxLabel: 'Tax',
            };
            setFormData(defaults);
            updateSettings(defaults);
          },
        },
      ]
    );
  };

  const handleLoadSampleData = () => {
    if (invoices.length > 0) {
      Alert.alert(
        'Load Sample Data',
        'This will add 5 sample invoices. Your existing invoices will not be affected.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Add Samples',
            onPress: () => {
              SAMPLE_INVOICES.forEach((invoice) => {
                addInvoice(invoice);
              });
              Alert.alert('Success', 'Sample invoices added successfully!');
            },
          },
        ]
      );
    } else {
      SAMPLE_INVOICES.forEach((invoice) => {
        addInvoice(invoice);
      });
      Alert.alert('Success', 'Sample invoices added successfully!');
    }
  };

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Stack.Screen
        options={{
          title: 'Settings',
        }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Building2 size={24} color={isDark ? '#3b82f6' : '#2563eb'} />
            <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
              Company Information
            </Text>
          </View>
          <Input
            label="Company Name"
            value={formData.companyName}
            onChangeText={(text) => setFormData({ ...formData, companyName: text })}
            placeholder="Enter company name"
            containerStyle={styles.inputContainer}
          />
          <Input
            label="Company Email"
            value={formData.companyEmail}
            onChangeText={(text) => setFormData({ ...formData, companyEmail: text })}
            placeholder="company@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            containerStyle={styles.inputContainer}
          />
          <Input
            label="Company Phone"
            value={formData.companyPhone}
            onChangeText={(text) => setFormData({ ...formData, companyPhone: text })}
            placeholder="+1 (555) 000-0000"
            keyboardType="phone-pad"
            containerStyle={styles.inputContainer}
          />
          <Input
            label="Company Address"
            value={formData.companyAddress}
            onChangeText={(text) => setFormData({ ...formData, companyAddress: text })}
            placeholder="123 Business St"
            multiline
            numberOfLines={3}
            containerStyle={styles.inputContainer}
          />
        </Card>

        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <DollarSign size={24} color={isDark ? '#3b82f6' : '#2563eb'} />
            <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
              Invoice Settings
            </Text>
          </View>
          <Text style={[styles.label, isDark && styles.labelDark]}>Currency</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.currencyContainer}
          >
            {CURRENCIES.map((currency) => (
              <TouchableOpacity
                key={currency}
                style={[
                  styles.currencyChip,
                  formData.currency === currency && styles.currencyChipActive,
                  isDark && styles.currencyChipDark,
                  formData.currency === currency && styles.currencyChipActiveDark,
                ]}
                onPress={() => setFormData({ ...formData, currency })}
              >
                <Text
                  style={[
                    styles.currencyText,
                    formData.currency === currency && styles.currencyTextActive,
                    isDark && styles.currencyTextDark,
                  ]}
                >
                  {currency}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Input
            label="Tax Label"
            value={formData.taxLabel}
            onChangeText={(text) => setFormData({ ...formData, taxLabel: text })}
            placeholder="Tax, VAT, GST, etc."
            containerStyle={styles.inputContainer}
          />
        </Card>

        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Sun size={24} color={isDark ? '#3b82f6' : '#2563eb'} />
            <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
              Appearance
            </Text>
          </View>
          <Text style={[styles.label, isDark && styles.labelDark]}>Theme</Text>
          <View style={styles.themeOptions}>
            <TouchableOpacity
              style={[
                styles.themeOption,
                themePreference === 'light' && styles.themeOptionActive,
                isDark && styles.themeOptionDark,
              ]}
              onPress={() => updateTheme('light')}
            >
              <Sun size={24} color={themePreference === 'light' ? '#2563eb' : '#6b7280'} />
              <Text
                style={[
                  styles.themeText,
                  themePreference === 'light' && styles.themeTextActive,
                  isDark && styles.themeTextDark,
                ]}
              >
                Light
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.themeOption,
                themePreference === 'dark' && styles.themeOptionActive,
                isDark && styles.themeOptionDark,
              ]}
              onPress={() => updateTheme('dark')}
            >
              <Moon size={24} color={themePreference === 'dark' ? '#2563eb' : '#6b7280'} />
              <Text
                style={[
                  styles.themeText,
                  themePreference === 'dark' && styles.themeTextActive,
                  isDark && styles.themeTextDark,
                ]}
              >
                Dark
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.themeOption,
                themePreference === 'system' && styles.themeOptionActive,
                isDark && styles.themeOptionDark,
              ]}
              onPress={() => updateTheme('system')}
            >
              <Smartphone size={24} color={themePreference === 'system' ? '#2563eb' : '#6b7280'} />
              <Text
                style={[
                  styles.themeText,
                  themePreference === 'system' && styles.themeTextActive,
                  isDark && styles.themeTextDark,
                ]}
              >
                System
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Data
          </Text>
          <View style={styles.dataRow}>
            <Text style={[styles.dataLabel, isDark && styles.textSecondaryDark]}>
              Total Invoices
            </Text>
            <Text style={[styles.dataValue, isDark && styles.textDark]}>
              {invoices.length}
            </Text>
          </View>
          {invoices.length === 0 && (
            <Button
              title="Load Sample Data"
              onPress={handleLoadSampleData}
              variant="secondary"
              style={styles.sampleButton}
            />
          )}
        </Card>

        <View style={styles.actions}>
          <Button title="Save Changes" onPress={handleSave} style={styles.saveButton} />
          <Button
            title="Reset to Defaults"
            onPress={handleReset}
            variant="outline"
            style={styles.resetButton}
          />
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
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 12,
  },
  labelDark: {
    color: '#d1d5db',
  },
  currencyContainer: {
    gap: 8,
    marginBottom: 20,
  },
  currencyChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  currencyChipDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  currencyChipActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  currencyChipActiveDark: {
    backgroundColor: '#1e3a8a',
    borderColor: '#3b82f6',
  },
  currencyText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  currencyTextDark: {
    color: '#9ca3af',
  },
  currencyTextActive: {
    color: '#2563eb',
  },
  themeOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  themeOptionDark: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  themeOptionActive: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  themeText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6b7280',
    marginTop: 8,
  },
  themeTextDark: {
    color: '#9ca3af',
  },
  themeTextActive: {
    color: '#2563eb',
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  dataLabel: {
    fontSize: 15,
    color: '#6b7280',
  },
  dataValue: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#111827',
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  saveButton: {
    width: '100%',
  },
  resetButton: {
    width: '100%',
  },
  sampleButton: {
    marginTop: 12,
  },
  textDark: {
    color: '#f9fafb',
  },
  textSecondaryDark: {
    color: '#9ca3af',
  },
});
