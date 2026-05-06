import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { COLORS, CATEGORY_PALETTE, useThemeColors } from './useThemeColors';

export interface Transaction {
  id: string;
  price: number;
  category: string;
  date: string; // ISO String
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export type ChartFilter = 'day' | 'month' | 'all';

const TRANSACTIONS_KEY = '@peny_transactions';
const CATEGORIES_KEY = '@peny_categories';

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Alimentação', color: CATEGORY_PALETTE[0] }, 
  { id: '2', name: 'Transporte', color: CATEGORY_PALETTE[1] }, 
  { id: '3', name: 'Lazer', color: CATEGORY_PALETTE[2] }, 
];

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storedTransactions = await AsyncStorage.getItem(TRANSACTIONS_KEY);
      const storedCategories = await AsyncStorage.getItem(CATEGORIES_KEY);

      if (storedTransactions) setTransactions(JSON.parse(storedTransactions));
      
      if (storedCategories) {
        setCategories(JSON.parse(storedCategories));
      } else {
        setCategories(DEFAULT_CATEGORIES);
        await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      }
    } catch (e) {
      console.error('Failed to load data', e);
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (price: number, categoryId: string) => {
    try {
      const newTransaction: Transaction = {
        id: Date.now().toString(),
        price,
        category: categoryId,
        date: new Date().toISOString(),
      };
      
      const newTransactions = [newTransaction, ...transactions];
      setTransactions(newTransactions);
      await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(newTransactions));
    } catch (e) {
      console.error('Failed to add transaction', e);
    }
  };

  const addCategory = async (name: string, customColor: string) => {
    try {
      const newCategory: Category = {
        id: Date.now().toString(),
        name,
        color: customColor,
      };
      
      const newCategories = [...categories, newCategory];
      setCategories(newCategories);
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(newCategories));
      return newCategory.id;
    } catch (e) {
      console.error('Failed to add category', e);
      return null;
    }
  };

  const removeCategory = async (categoryId: string) => {
    try {
      const newCategories = categories.filter(category => category.id !== categoryId);
      const newTransactions = transactions.filter(transaction => transaction.category !== categoryId);

      setCategories(newCategories);
      setTransactions(newTransactions);

      await Promise.all([
        AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(newCategories)),
        AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(newTransactions)),
      ]);

      return true;
    } catch (e) {
      console.error('Failed to remove category', e);
      return false;
    }
  };

  const removeTransaction = async (transactionId: string) => {
    try {
      const newTransactions = transactions.filter(transaction => transaction.id !== transactionId);

      setTransactions(newTransactions);
      await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(newTransactions));

      return true;
    } catch (e) {
      console.error('Failed to remove transaction', e);
      return false;
    }
  };

  const clearTransactions = async () => {
    try {
      setTransactions([]);
      await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([]));
      return true;
    } catch (e) {
      console.error('Failed to clear transactions', e);
      return false;
    }
  };

  const resetFinancialData = async () => {
    try {
      setTransactions([]);
      setCategories(DEFAULT_CATEGORIES);

      await Promise.all([
        AsyncStorage.removeItem(TRANSACTIONS_KEY),
        AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES)),
      ]);

      return true;
    } catch (e) {
      console.error('Failed to reset financial data', e);
      return false;
    }
  };

  // Helper function to get data formatted for Gifted Charts Donut
  const getChartData = useCallback((isDark: boolean, filter: ChartFilter = 'all') => {
    const now = new Date();
    const today = now.toDateString();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const filteredTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      if (filter === 'day') return d.toDateString() === today;
      if (filter === 'month') return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      return true;
    });

    const totals: Record<string, number> = {};
    
    filteredTransactions.forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.price;
    });

    const unsortedData = Object.entries(totals).map(([categoryId, value]) => {
      const category = categories.find(c => c.id === categoryId);
      return {
        value,
        color: category?.color || (isDark ? COLORS.chartOthers.dark : COLORS.chartOthers.light),
        text: category?.name || 'Desconhecido',
      };
    });

    // Sort by value descending
    unsortedData.sort((a, b) => b.value - a.value);

    // Only group into "Outros" if there are more than 6 categories
    if (unsortedData.length > 6) {
      const top6 = unsortedData.slice(0, 6);
      const others = unsortedData.slice(6);
      const othersValue = others.reduce((sum, item) => sum + item.value, 0);
      
      top6.push({
        value: othersValue,
        color: isDark ? COLORS.chartOthers.dark : COLORS.chartOthers.light,
        text: 'Outros',
      });
      return top6;
    }

    return unsortedData;
  }, [transactions, categories]);

  const getTotalExpenses = useCallback((filter: ChartFilter = 'all') => {
    const now = new Date();
    const today = now.toDateString();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return transactions.reduce((sum, t) => {
      const d = new Date(t.date);
      let match = true;
      if (filter === 'day') match = d.toDateString() === today;
      else if (filter === 'month') match = d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      
      return match ? sum + t.price : sum;
    }, 0);
  }, [transactions]);

  const getTrendData = useCallback((filter: ChartFilter = 'month') => {
    const now = new Date();
    const currentYear = now.getFullYear();
    
    if (filter === 'month') {
      const currentMonth = now.getMonth();
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
      const dailyTotals = Array.from({ length: daysInMonth }, (_, i) => ({
        value: 0,
        label: (i + 1).toString(),
      }));

      transactions.forEach(t => {
        const d = new Date(t.date);
        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
          const day = d.getDate();
          dailyTotals[day - 1].value += t.price;
        }
      });
      return dailyTotals;
    }

    if (filter === 'all') {
      const monthlyTotals = Array.from({ length: 12 }, (_, i) => {
        const date = new Date(currentYear, i, 1);
        return {
          value: 0,
          label: date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase().replace('.', ''),
        };
      });

      transactions.forEach(t => {
        const d = new Date(t.date);
        if (d.getFullYear() === currentYear) {
          const month = d.getMonth();
          monthlyTotals[month].value += t.price;
        }
      });
      return monthlyTotals;
    }

    // Default (day/week): Last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(now.getDate() - (6 - i));
      return {
        dateStr: d.toDateString(),
        label: d.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase().replace('.', ''),
        value: 0,
      };
    });

    transactions.forEach(t => {
      const d = new Date(t.date).toDateString();
      const dayIndex = last7Days.findIndex(item => item.dateStr === d);
      if (dayIndex !== -1) {
        last7Days[dayIndex].value += t.price;
      }
    });

    return last7Days.map(({ label, value }) => ({ label, value }));
  }, [transactions]);

  const generateMockData = async () => {
    try {
      // 1. Define Premium Mock Categories
      const mockCategories: Category[] = [
        { id: 'cat_1', name: 'Alimentação', color: '#FF6B6B' },
        { id: 'cat_2', name: 'Transporte', color: '#4DABF7' },
        { id: 'cat_3', name: 'Assinaturas', color: '#BE4BDB' },
        { id: 'cat_4', name: 'Saúde', color: '#51CF66' },
        { id: 'cat_5', name: 'Lazer', color: '#FAB005' },
        { id: 'cat_6', name: 'Compras', color: '#FF922B' },
        { id: 'cat_7', name: 'Moradia', color: '#22B8CF' },
        { id: 'cat_8', name: 'Investimentos', color: '#20C997' },
      ];

      // 2. Update state and storage for categories
      setCategories(mockCategories);
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(mockCategories));

      // 3. Generate 150 transactions over 12 months
      const mockTransactions: Transaction[] = [];
      const now = new Date();
      
      // Guaranteed transactions for TODAY
      for (let i = 0; i < 5; i++) {
        const randomPrice = Math.floor(Math.random() * 150) + 10;
        const randomCategory = mockCategories[Math.floor(Math.random() * mockCategories.length)].id;
        mockTransactions.push({
          id: `mock-today-${Date.now()}-${i}`,
          price: randomPrice,
          category: randomCategory,
          date: now.toISOString(),
        });
      }

      // Random history
      for (let i = 0; i < 145; i++) {
        const randomDaysAgo = Math.floor(Math.random() * 365) + 1; // At least 1 day ago
        const randomDate = new Date(now);
        randomDate.setDate(now.getDate() - randomDaysAgo);
        
        // Random price between 10 and 600
        const randomPrice = Math.floor(Math.random() * 590) + 10;
        const randomCategory = mockCategories[Math.floor(Math.random() * mockCategories.length)].id;
        
        mockTransactions.push({
          id: `mock-${Date.now()}-${i}`,
          price: randomPrice,
          category: randomCategory,
          date: randomDate.toISOString(),
        });
      }

      // Sort newest first
      mockTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      setTransactions(mockTransactions);
      await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(mockTransactions));
      return true;
    } catch (e) {
      console.error('Failed to generate mock data', e);
      return false;
    }
  };

  const exportTransactions = async (currencySymbol: string = 'R$') => {
    try {
      if (transactions.length === 0) {
        return { success: false, error: 'noTransactions' };
      }

      // 1. Create CSV header
      let csvContent = 'Date,Category,Amount\n';

      // 2. Add transaction rows
      transactions.forEach(t => {
        const date = new Date(t.date).toLocaleDateString('pt-BR');
        const category = categories.find(c => c.id === t.category)?.name || 'Outros';
        const amount = t.price.toFixed(2);
        
        // Handle commas or quotes if needed (simple implementation for now)
        csvContent += `${date},${category},${currencySymbol} ${amount}\n`;
      });

      // 3. Create a temporary file
      const fileName = `peny_export_${new Date().getTime()}.csv`;
      const fileUri = FileSystem.cacheDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // 4. Share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Exportar Gastos',
          UTI: 'public.comma-separated-values-text',
        });
        return { success: true };
      } else {
        return { success: false, error: 'sharingNotAvailable' };
      }
    } catch (e) {
      console.error('Failed to export transactions', e);
      return { success: false, error: 'exportError' };
    }
  };

  return {
    transactions,
    categories,
    loading,
    addTransaction,
    addCategory,
    removeCategory,
    removeTransaction,
    clearTransactions,
    resetFinancialData,
    getChartData,
    getTotalExpenses,
    getTrendData,
    generateMockData,
    exportTransactions,
  };
}
