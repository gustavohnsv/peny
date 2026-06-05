import { renderHook, act } from '@testing-library/react-native';
import { useTransactions } from '../useTransactions';
import AsyncStorage from '@react-native-async-storage/async-storage';


jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('expo-file-system/legacy', () => ({
  writeAsStringAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  documentDirectory: 'test-dir/',
  EncodingType: { UTF8: 'utf8' },
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  shareAsync: jest.fn(),
}));

jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('useTransactions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
  });

  it('loads default categories when no data is stored', async () => {
    const { result } = renderHook(() => useTransactions());

    await act(async () => {
    });

    expect(result.current.categories.length).toBeGreaterThan(0);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@peny_categories',
      expect.stringContaining('Alimentação')
    );
  });

  it('adds a transaction correctly', async () => {
    const { result } = renderHook(() => useTransactions());

    await act(async () => {
      await result.current.addTransaction(100, 'cat_1');
    });

    expect(result.current.transactions.length).toBe(1);
    expect(result.current.transactions[0].price).toBe(100);
    expect(result.current.transactions[0].category).toBe('cat_1');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@peny_transactions',
      expect.any(String)
    );
  });

  it('adds a transaction with a payment method correctly', async () => {
    const { result } = renderHook(() => useTransactions());

    await act(async () => {
      await result.current.addTransaction(100, 'cat_1', 'pix');
    });

    expect(result.current.transactions.length).toBe(1);
    expect(result.current.transactions[0].price).toBe(100);
    expect(result.current.transactions[0].category).toBe('cat_1');
    expect(result.current.transactions[0].paymentMethod).toBe('pix');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@peny_transactions',
      expect.any(String)
    );
  });

  it('adds a credit transaction with installments correctly', async () => {
    const { result } = renderHook(() => useTransactions());

    await act(async () => {
      await result.current.addTransaction(150, 'cat_1', 'credit', 3);
    });

    expect(result.current.transactions.length).toBe(3);
    expect(result.current.transactions[0].price).toBe(50);
    expect(result.current.transactions[0].category).toBe('cat_1');
    expect(result.current.transactions[0].paymentMethod).toBe('credit');
    expect(result.current.transactions[0].installments).toBe(3);
    expect(result.current.transactions[0].installmentIndex).toBe(1);

    expect(result.current.transactions[1].price).toBe(50);
    expect(result.current.transactions[1].installmentIndex).toBe(2);

    expect(result.current.transactions[2].price).toBe(50);
    expect(result.current.transactions[2].installmentIndex).toBe(3);
  });

  it('sets installments to undefined for non-credit transactions even if passed', async () => {
    const { result } = renderHook(() => useTransactions());

    await act(async () => {
      await result.current.addTransaction(100, 'cat_1', 'pix', 3);
    });

    expect(result.current.transactions.length).toBe(1);
    expect(result.current.transactions[0].paymentMethod).toBe('pix');
    expect(result.current.transactions[0].installments).toBeUndefined();
  });

  it('removes a transaction correctly', async () => {
    const mockTx = [{ id: 'tx_1', price: 50, category: 'cat_1', date: new Date().toISOString() }];
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
      if (key === '@peny_transactions') return Promise.resolve(JSON.stringify(mockTx));
      return Promise.resolve(null);
    });

    const { result } = renderHook(() => useTransactions());

    await act(async () => {
    });

    expect(result.current.transactions.length).toBe(1);

    await act(async () => {
      await result.current.removeTransaction('tx_1');
    });

    expect(result.current.transactions.length).toBe(0);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@peny_transactions', '[]');
  });

  it('calculates total expenses correctly', async () => {
    const mockTx = [
      { id: '1', price: 100, category: 'cat_1', date: new Date().toISOString() },
      { id: '2', price: 200, category: 'cat_2', date: new Date().toISOString() },
    ];
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
      if (key === '@peny_transactions') return Promise.resolve(JSON.stringify(mockTx));
      return Promise.resolve(null);
    });

    const { result } = renderHook(() => useTransactions());

    await act(async () => {
    });

    expect(result.current.getTotalExpenses('all')).toBe(300);
  });

  it('clears all transactions', async () => {
    const { result } = renderHook(() => useTransactions());

    await act(async () => {
      await result.current.addTransaction(100, 'cat_1');
    });

    await act(async () => {
      await result.current.clearTransactions();
    });

    expect(result.current.transactions.length).toBe(0);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@peny_transactions', '[]');
  });

  it('resets financial data correctly', async () => {
    const { result } = renderHook(() => useTransactions());
    
    await act(async () => {
      await result.current.resetFinancialData();
    });

    expect(result.current.transactions.length).toBe(0);
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@peny_transactions');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@peny_categories', expect.any(String));
  });

  describe('getChartData', () => {
    it('groups transactions by category', async () => {
      const mockTx = [
        { id: '1', price: 100, category: 'cat_1', date: new Date().toISOString() },
        { id: '2', price: 50, category: 'cat_1', date: new Date().toISOString() },
        { id: '3', price: 200, category: 'cat_2', date: new Date().toISOString() },
      ];
      const mockCats = [
        { id: 'cat_1', name: 'Food', color: '#FF0000' },
        { id: 'cat_2', name: 'Transport', color: '#00FF00' },
      ];
      (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
        if (key === '@peny_transactions') return Promise.resolve(JSON.stringify(mockTx));
        if (key === '@peny_categories') return Promise.resolve(JSON.stringify(mockCats));
        return Promise.resolve(null);
      });

      const { result } = renderHook(() => useTransactions());
      await act(async () => {});

      const chartData = result.current.getChartData(false, 'all');
      
      expect(chartData).toHaveLength(2);
      expect(chartData.find(c => c.id === 'cat_1')?.value).toBe(150);
      expect(chartData.find(c => c.id === 'cat_2')?.value).toBe(200);
    });
  });

  describe('Mock Data', () => {
    it('generates mock data and stores it', async () => {
      const { result } = renderHook(() => useTransactions());
      
      await act(async () => {
        await result.current.generateMockData();
      });

      expect(result.current.transactions.length).toBeGreaterThan(0);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('@peny_transactions', expect.any(String));
    });
  });

  describe('CSV Export/Import', () => {
    it('exports transactions to CSV correctly', async () => {
      const FileSystem = require('expo-file-system/legacy');
      const Sharing = require('expo-sharing');
      
      const mockTx = [{ id: '1', price: 100, category: 'cat_1', date: '2023-01-01T12:00:00Z', paymentMethod: 'pix' }];
      const mockCats = [{ id: 'cat_1', name: 'cat_1', color: '#000' }];
      (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
        if (key === '@peny_transactions') return Promise.resolve(JSON.stringify(mockTx));
        if (key === '@peny_categories') return Promise.resolve(JSON.stringify(mockCats));
        return Promise.resolve(null);
      });

      const { result } = renderHook(() => useTransactions());
      await act(async () => {});

      const exportResult = await result.current.exportTransactions();
      
      expect(exportResult.success).toBe(true);
      expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(
        expect.stringContaining('.csv'),
        expect.stringContaining('2023-01-01T12:00:00Z,cat_1,100.00,pix'),
        expect.anything()
      );
      expect(Sharing.shareAsync).toHaveBeenCalled();
    });

    it('returns error when no transactions to export', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue('[]');
      const { result } = renderHook(() => useTransactions());
      await act(async () => {});

      const exportResult = await result.current.exportTransactions();
      expect(exportResult.success).toBe(false);
      expect(exportResult.error).toBe('noTransactions');
    });

    it('returns error when sharing is not available', async () => {
      const Sharing = require('expo-sharing');
      (Sharing.isAvailableAsync as jest.Mock).mockResolvedValue(false);
      
      const mockTx = [{ id: '1', price: 100, category: 'cat_1', date: '2023-01-01T12:00:00Z' }];
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockTx));

      const { result } = renderHook(() => useTransactions());
      await act(async () => {});

      const exportResult = await result.current.exportTransactions();
      expect(exportResult.success).toBe(false);
      expect(exportResult.error).toBe('sharingNotAvailable');
    });

    it('handles canceled import', async () => {
      const DocumentPicker = require('expo-document-picker');
      (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValue({ canceled: true });

      const { result } = renderHook(() => useTransactions());
      await act(async () => {});

      const importResult = await result.current.importTransactions();
      expect(importResult.success).toBe(false);
      expect(importResult.error).toBe('canceled');
    });

    it('handles invalid CSV format', async () => {
      const DocumentPicker = require('expo-document-picker');
      const FileSystem = require('expo-file-system/legacy');

      (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'test-uri' }]
      });
      (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue('Invalid,Header\nData');

      const { result } = renderHook(() => useTransactions());
      await act(async () => {});

      const importResult = await result.current.importTransactions();
      expect(importResult.success).toBe(false);
      expect(importResult.error).toBe('invalidFormat');
    });

    it('imports transactions from CSV correctly', async () => {
      const DocumentPicker = require('expo-document-picker');
      const FileSystem = require('expo-file-system/legacy');

      const csvContent = 'Date,Category,Amount\n2023-01-01T12:00:00Z,Food,100.00';
      (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'test-uri' }]
      });
      (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(csvContent);

      const { result } = renderHook(() => useTransactions());
      await act(async () => {});

      await act(async () => {
        await result.current.importTransactions();
      });

      expect(result.current.transactions[0].price).toBe(100);
      expect(result.current.transactions[0].category).toContain('cat_import');
    });

    it('imports transactions from CSV with payment method correctly', async () => {
      const DocumentPicker = require('expo-document-picker');
      const FileSystem = require('expo-file-system/legacy');

      const csvContent = 'Date,Category,Amount,PaymentMethod\n2023-01-01T12:00:00Z,Food,100.00,pix';
      (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'test-uri' }]
      });
      (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(csvContent);

      const { result } = renderHook(() => useTransactions());
      await act(async () => {});

      await act(async () => {
        await result.current.importTransactions();
      });

      expect(result.current.transactions[0].price).toBe(100);
      expect(result.current.transactions[0].paymentMethod).toBe('pix');
    });

    it('imports with slash date format', async () => {
      const DocumentPicker = require('expo-document-picker');
      const FileSystem = require('expo-file-system/legacy');
      
      const csv = 'Date,Category,Amount\n01/01/2023,Food,50.00';
      (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValue({ canceled: false, assets: [{ uri: 'u' }] });
      (FileSystem.readAsStringAsync as jest.Mock).mockResolvedValue(csv);

      const { result } = renderHook(() => useTransactions());
      await act(async () => {});
      await act(async () => { await result.current.importTransactions(); });

      expect(result.current.transactions[0].date).toContain('2023-01-01');
    });
  });
});
