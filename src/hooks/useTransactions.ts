import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
  const getChartData = (isDark: boolean) => {
    const totals: Record<string, number> = {};
    
    transactions.forEach(t => {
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

    // If more than 4, group into "Outros"
    if (unsortedData.length > 4) {
      const top4 = unsortedData.slice(0, 4);
      const others = unsortedData.slice(4);
      const othersValue = others.reduce((sum, item) => sum + item.value, 0);
      
      top4.push({
        value: othersValue,
        color: isDark ? COLORS.chartOthers.dark : COLORS.chartOthers.light,
        text: 'Outros',
      });
      return top4;
    }

    return unsortedData;
  };

  const getTotalExpenses = () => {
    return transactions.reduce((sum, t) => sum + t.price, 0);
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
  };
}
