import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import type { Invoice, BusinessSettings } from '@/types/invoice';
import { generateInvoiceHTML } from './calculations';

export async function generatePDF(
  invoice: Invoice,
  settings: BusinessSettings
): Promise<string> {
  try {
    const html = generateInvoiceHTML(invoice, settings);
    const result = await Print.printToFileAsync({ html });
    
    if (!result || !result.uri) {
      throw new Error('Failed to generate PDF: No URI returned');
    }
    
    return result.uri;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}

export async function sharePDF(uri: string, invoiceNumber: string): Promise<void> {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    
    if (isAvailable) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `Share Invoice ${invoiceNumber}`,
        UTI: 'com.adobe.pdf',
      });
    } else {
      console.log('Sharing is not available on this platform');
      if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.href = uri;
        link.download = `${invoiceNumber}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  } catch (error) {
    console.error('Error sharing PDF:', error);
    throw error;
  }
}

export async function printPDF(
  invoice: Invoice,
  settings: BusinessSettings
): Promise<void> {
  try {
    const html = generateInvoiceHTML(invoice, settings);
    await Print.printAsync({ html });
  } catch (error) {
    console.error('Error printing PDF:', error);
    throw error;
  }
}
