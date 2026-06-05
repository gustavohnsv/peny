import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { useTranslation } from 'react-i18next';
import { COLORS, CATEGORY_PALETTE } from './useThemeColors';

export interface Transaction {
  id: string;
  price: number;
  category: string;
  date: string;
  paymentMethod?: 'credit' | 'debit' | 'pix';
  installments?: number;
  installmentIndex?: number;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon?: string;
}

export type ChartFilter = 'day' | 'month' | 'all';

const TRANSACTIONS_KEY = '@peny_transactions';
const CATEGORIES_KEY = '@peny_categories';

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Alimentação', color: CATEGORY_PALETTE[0], icon: 'utensils' }, 
  { id: '2', name: 'Transporte', color: CATEGORY_PALETTE[1], icon: 'bus' }, 
  { id: '3', name: 'Lazer', color: CATEGORY_PALETTE[2], icon: 'gamepad' }, 
];

export function useTransactions() {
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const expandedTransactions = useMemo(() => {
    const expanded: Transaction[] = [];
    transactions.forEach(t => {
      const inst = t.installments || 1;
      if (t.paymentMethod === 'credit' && inst > 1) {
        const splitPrice = t.price / inst;
        const baseDate = new Date(t.date);
        for (let i = 0; i < inst; i++) {
          const instDate = new Date(baseDate);
          instDate.setMonth(baseDate.getMonth() + i);
          expanded.push({
            ...t,
            id: `${t.id}-inst-${i}`,
            price: splitPrice,
            date: instDate.toISOString(),
            installmentIndex: i + 1,
          });
        }
      } else {
        expanded.push(t);
      }
    });
    return expanded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storedT = await AsyncStorage.getItem(TRANSACTIONS_KEY);
      const storedC = await AsyncStorage.getItem(CATEGORIES_KEY);
      if (storedT) setTransactions(JSON.parse(storedT));
      if (storedC) {
        setCategories(JSON.parse(storedC));
      } else {
        setCategories(DEFAULT_CATEGORIES);
        AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = useCallback(async (price: number, categoryId: string, paymentMethod?: 'credit' | 'debit' | 'pix', installments?: number) => {
    const newTx: Transaction = {
      id: Date.now().toString(),
      price,
      category: categoryId,
      date: new Date().toISOString(),
      paymentMethod,
      installments: paymentMethod === 'credit' ? installments : undefined,
    };
    setTransactions(prev => {
      const next = [newTx, ...prev];
      AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const removeTransaction = useCallback(async (id: string) => {
    const baseId = id.split('-inst-')[0];
    setTransactions(prev => {
      const next = prev.filter(t => t.id !== baseId);
      AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(next));
      return next;
    });
    return true;
  }, []);

  const addCategory = useCallback(async (name: string, color: string, icon?: string) => {
    const newCat: Category = { id: Date.now().toString(), name, color, icon };
    setCategories(prev => {
      const next = [...prev, newCat];
      AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(next));
      return next;
    });
    return newCat.id;
  }, []);

  const updateCategory = useCallback(async (id: string, name: string, color: string, icon?: string) => {
    setCategories(prev => {
      const next = prev.map(c => c.id === id ? { ...c, name, color, icon } : c);
      AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(next));
      return next;
    });
    return true;
  }, []);

  const removeCategory = useCallback(async (id: string) => {
    setCategories(prev => {
      const next = prev.filter(c => c.id !== id);
      AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(next));
      return next;
    });
    setTransactions(prev => {
      const next = prev.filter(t => t.category !== id);
      AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(next));
      return next;
    });
    return true;
  }, []);

  const clearTransactions = useCallback(async () => {
    setTransactions([]);
    AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([]));
    return true;
  }, []);

  const resetFinancialData = useCallback(async () => {
    setTransactions([]);
    setCategories(DEFAULT_CATEGORIES);
    AsyncStorage.removeItem(TRANSACTIONS_KEY);
    AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
    return true;
  }, []);

  const getChartData = useCallback((isDark: boolean, filter: ChartFilter = 'all') => {
    const now = new Date();
    const today = now.toDateString();
    const m = now.getMonth();
    const y = now.getFullYear();

    const filtered = expandedTransactions.filter(t => {
      const d = new Date(t.date);
      if (filter === 'day') return d.toDateString() === today;
      if (filter === 'month') return d.getMonth() === m && d.getFullYear() === y;
      return true;
    });

    const totals: Record<string, number> = {};
    filtered.forEach(t => { totals[t.category] = (totals[t.category] || 0) + t.price; });

    const data = Object.entries(totals).map(([id, value]) => {
      const cat = categories.find(c => c.id === id);
      return {
        id, value,
        color: cat?.color || (isDark ? COLORS.chartOthers.dark : COLORS.chartOthers.light),
        text: cat?.name || 'Outros',
      };
    }).sort((a, b) => b.value - a.value);

    if (data.length > 6) {
      const top = data.slice(0, 6);
      const othersVal = data.slice(6).reduce((s, v) => s + v.value, 0);
      top.push({ id: 'others', value: othersVal, color: isDark ? COLORS.chartOthers.dark : COLORS.chartOthers.light, text: 'Outros' });
      return top;
    }
    return data;
  }, [expandedTransactions, categories]);

  const getTotalExpenses = useCallback((filter: ChartFilter = 'all') => {
    const now = new Date();
    const today = now.toDateString();
    const m = now.getMonth();
    const y = now.getFullYear();
    return expandedTransactions.reduce((s, t) => {
      const d = new Date(t.date);
      const match = filter === 'day' ? d.toDateString() === today : filter === 'month' ? d.getMonth() === m && d.getFullYear() === y : true;
      return match ? s + t.price : s;
    }, 0);
  }, [expandedTransactions]);

  const getTrendData = useCallback((filter: ChartFilter = 'month') => {
    const now = new Date();
    const y = now.getFullYear();
    if (filter === 'month') {
      const m = now.getMonth();
      const days = new Date(y, m + 1, 0).getDate();
      const res = Array.from({ length: days }, (_, i) => ({ value: 0, label: (i + 1).toString() }));
      expandedTransactions.forEach(t => {
        const d = new Date(t.date);
        if (d.getMonth() === m && d.getFullYear() === y) res[d.getDate() - 1].value += t.price;
      });
      return res;
    }
    if (filter === 'all') {
      const res = Array.from({ length: 12 }, (_, i) => ({ value: 0, label: new Date(y, i, 1).toLocaleDateString(undefined, { month: 'short' }).toUpperCase() }));
      expandedTransactions.forEach(t => {
        const d = new Date(t.date);
        if (d.getFullYear() === y) res[d.getMonth()].value += t.price;
      });
      return res;
    }
    const res = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(now.getDate() - (6 - i));
      return { dateStr: d.toDateString(), label: d.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase(), value: 0 };
    });
    expandedTransactions.forEach(t => {
      const d = new Date(t.date).toDateString();
      const idx = res.findIndex(item => item.dateStr === d);
      if (idx !== -1) res[idx].value += t.price;
    });
    return res.map(({ label, value }) => ({ label, value }));
  }, [expandedTransactions]);

  const generateMockData = async () => {
    const mockCats = [
      { id: 'cat_1', name: 'Alimentação', color: '#FF6B6B', icon: 'utensils' },
      { id: 'cat_2', name: 'Transporte', color: '#4DABF7', icon: 'bus' },
      { id: 'cat_3', name: 'Assinaturas', color: '#BE4BDB', icon: 'tv' },
      { id: 'cat_4', name: 'Saúde', color: '#51CF66', icon: 'kit-medical' },
      { id: 'cat_5', name: 'Lazer', color: '#FAB005', icon: 'gamepad' },
    ];
    const mockTx: Transaction[] = [];
    const now = new Date();
    const methods: ('credit' | 'debit' | 'pix')[] = ['credit', 'debit', 'pix'];
    for (let i = 0; i < 60; i++) {
      const d = new Date(now); d.setDate(now.getDate() - Math.floor(Math.random() * 30));
      mockTx.push({
        id: `m-${i}-${Date.now()}`,
        price: Math.floor(Math.random() * 200) + 10,
        category: mockCats[Math.floor(Math.random() * mockCats.length)].id,
        date: d.toISOString(),
        paymentMethod: methods[Math.floor(Math.random() * methods.length)],
      });
    }
    mockTx.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setCategories(mockCats); setTransactions(mockTx);
    AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(mockCats));
    AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(mockTx));
    return true;
  };

  const exportTransactions = async (symbol: string = 'R$') => {
    if (expandedTransactions.length === 0) return { success: false, error: 'noTransactions' };
    let csv = 'Date,Category,Amount,PaymentMethod\n';
    expandedTransactions.forEach(tx => {
      const cat = categories.find(c => c.id === tx.category)?.name || t('others');
      csv += `${tx.date},${cat},${tx.price.toFixed(2)},${tx.paymentMethod || ''}\n`;
    });

    try {
      const fileName = `peny_gastos_${Date.now()}.csv`;
      const fileUri = (FileSystem.documentDirectory || FileSystem.cacheDirectory) + fileName;
      await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: t('exportData'),
          UTI: 'public.comma-separated-values-text',
        });
        return { success: true };
      }
      return { success: false, error: 'sharingNotAvailable' };
    } catch (e: any) {
      return { success: false, error: 'saveError', detail: e?.message || String(e) };
    }
  };

  const importTransactions = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ 
        type: ['text/csv', 'text/comma-separated-values', 'application/csv', 'text/plain', '*/*'],
        copyToCacheDirectory: true
      });
      if (result.canceled) return { success: false, error: 'canceled' };

      const fileUri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(fileUri);
      const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      
      if (lines.length < 2) return { success: false, error: 'noValidData' };

      const header = lines[0].split(',').map(h => h.trim());
      if (
        (header.length !== 3 && header.length !== 4) ||
        header[0] !== 'Date' ||
        header[1] !== 'Category' ||
        header[2] !== 'Amount'
      ) {
        return { success: false, error: 'invalidFormat' };
      }

      const newTransactions: Transaction[] = [];
      const updatedCategories = [...categories];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        const parts = line.split(',');
        if (parts.length !== 3 && parts.length !== 4) continue;

        const [dateStr, catName, amountStr, rawMethod] = parts;

        let date = new Date(dateStr);
        if (isNaN(date.getTime())) {
          const dParts = dateStr.split('/');
          if (dParts.length === 3) {
            const [day, month, year] = dParts.map(Number);
            date = new Date(year, month - 1, day);
          }
        }

        if (isNaN(date.getTime())) continue;
        
        let cat = updatedCategories.find(c => c.name.toLowerCase() === catName.toLowerCase());
        if (!cat) {
          cat = {
            id: `cat_import_${Date.now()}_${i}`,
            name: catName,
            color: CATEGORY_PALETTE[updatedCategories.length % CATEGORY_PALETTE.length]
          };
          updatedCategories.push(cat);
        }

        const price = parseFloat(amountStr.replace(/[^\d.]/g, '')) || 0;
        if (price <= 0) continue;

        const paymentMethod = (rawMethod === 'credit' || rawMethod === 'debit' || rawMethod === 'pix') ? rawMethod : undefined;

        newTransactions.push({
          id: `tx_import_${Date.now()}_${i}`,
          price,
          category: cat.id,
          date: date.toISOString(),
          paymentMethod
        });
      }

      if (newTransactions.length > 0) {
        const finalTransactions = [...transactions, ...newTransactions].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        
        setCategories(updatedCategories);
        setTransactions(finalTransactions);
        
        AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(updatedCategories));
        AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(finalTransactions));
        
        return { success: true, count: newTransactions.length };
      }
      
      return { success: false, error: 'noValidData' };
    } catch (err) {
      return { success: false, error: 'unknown' };
    }
  };

  return {
    transactions: expandedTransactions, categories, loading, addTransaction, removeTransaction, addCategory,
    removeCategory, updateCategory, clearTransactions, resetFinancialData, getChartData, getTotalExpenses, 
    getTrendData, generateMockData, exportTransactions, importTransactions
  };
}
