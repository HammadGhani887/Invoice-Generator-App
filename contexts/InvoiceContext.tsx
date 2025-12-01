import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState, useEffect, useMemo } from 'react';
import type { Invoice, InvoiceStatistics, InvoiceStatus } from '@/types/invoice';
import { calculateInvoiceNumber } from '@/utils/calculations';

const INVOICES_STORAGE_KEY = '@invoices';

async function loadInvoices(): Promise<Invoice[]> {
  try {
    const stored = await AsyncStorage.getItem(INVOICES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading invoices:', error);
    return [];
  }
}

async function saveInvoices(invoices: Invoice[]): Promise<Invoice[]> {
  try {
    await AsyncStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(invoices));
    return invoices;
  } catch (error) {
    console.error('Error saving invoices:', error);
    throw error;
  }
}

export const [InvoiceProvider, useInvoices] = createContextHook(() => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const invoicesQuery = useQuery({
    queryKey: ['invoices'],
    queryFn: loadInvoices,
  });

  const saveMutation = useMutation({
    mutationFn: saveInvoices,
    onSuccess: (data) => {
      setInvoices(data);
    },
  });

  useEffect(() => {
    if (invoicesQuery.data) {
      setInvoices(invoicesQuery.data);
    }
  }, [invoicesQuery.data]);

  const addInvoice = (invoice: Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newInvoice: Invoice = {
      ...invoice,
      id: `inv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      invoiceNumber: calculateInvoiceNumber(invoices.length + 1),
      createdAt: now,
      updatedAt: now,
    };
    const updated = [...invoices, newInvoice];
    setInvoices(updated);
    saveMutation.mutate(updated);
    return newInvoice;
  };

  const updateInvoice = (id: string, updates: Partial<Invoice>) => {
    const updated = invoices.map((inv) =>
      inv.id === id ? { ...inv, ...updates, updatedAt: new Date().toISOString() } : inv
    );
    setInvoices(updated);
    saveMutation.mutate(updated);
  };

  const deleteInvoice = (id: string) => {
    const updated = invoices.filter((inv) => inv.id !== id);
    setInvoices(updated);
    saveMutation.mutate(updated);
  };

  const duplicateInvoice = (id: string) => {
    const invoice = invoices.find((inv) => inv.id === id);
    if (!invoice) return;

    const now = new Date().toISOString();
    const duplicated: Invoice = {
      ...invoice,
      id: `inv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      invoiceNumber: calculateInvoiceNumber(invoices.length + 1),
      status: 'draft',
      invoiceDate: now,
      createdAt: now,
      updatedAt: now,
    };
    const updated = [...invoices, duplicated];
    setInvoices(updated);
    saveMutation.mutate(updated);
    return duplicated;
  };

  const getInvoiceById = (id: string) => {
    return invoices.find((inv) => inv.id === id);
  };

  return {
    invoices,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    duplicateInvoice,
    getInvoiceById,
    isLoading: invoicesQuery.isLoading,
    isSaving: saveMutation.isPending,
  };
});

export function useInvoiceStatistics(): InvoiceStatistics {
  const { invoices } = useInvoices();

  return useMemo(() => {
    const stats: InvoiceStatistics = {
      totalInvoices: invoices.length,
      paidInvoices: 0,
      pendingInvoices: 0,
      overdueInvoices: 0,
      draftInvoices: 0,
      totalRevenue: 0,
      pendingRevenue: 0,
      overdueRevenue: 0,
    };

    const now = new Date();

    invoices.forEach((invoice) => {
      if (invoice.status === 'paid') {
        stats.paidInvoices++;
        stats.totalRevenue += invoice.total;
      } else if (invoice.status === 'pending') {
        const dueDate = new Date(invoice.dueDate);
        if (dueDate < now) {
          stats.overdueInvoices++;
          stats.overdueRevenue += invoice.total;
        } else {
          stats.pendingInvoices++;
          stats.pendingRevenue += invoice.total;
        }
      } else if (invoice.status === 'overdue') {
        stats.overdueInvoices++;
        stats.overdueRevenue += invoice.total;
      } else if (invoice.status === 'draft') {
        stats.draftInvoices++;
      }
    });

    return stats;
  }, [invoices]);
}

export function useFilteredInvoices(
  search: string,
  statusFilter: InvoiceStatus | 'all'
) {
  const { invoices } = useInvoices();

  return useMemo(() => {
    let filtered = [...invoices];

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (inv) =>
          inv.invoiceNumber.toLowerCase().includes(searchLower) ||
          inv.client.name.toLowerCase().includes(searchLower) ||
          inv.client.email.toLowerCase().includes(searchLower)
      );
    }

    if (statusFilter !== 'all') {
      if (statusFilter === 'overdue') {
        const now = new Date();
        filtered = filtered.filter(
          (inv) =>
            inv.status === 'overdue' ||
            (inv.status === 'pending' && new Date(inv.dueDate) < now)
        );
      } else {
        filtered = filtered.filter((inv) => inv.status === statusFilter);
      }
    }

    return filtered.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [invoices, search, statusFilter]);
}
