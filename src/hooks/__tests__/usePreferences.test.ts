import { renderHook, act } from '@testing-library/react-native';
import { usePreferences } from '../usePreferences';
import AsyncStorage from '@react-native-async-storage/async-storage';


jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('usePreferences', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads default preferences when nothing is stored', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    
    const { result } = renderHook(() => usePreferences());

    await act(async () => {
    });

    expect(result.current.preferences.language).toBe('pt');
    expect(result.current.preferences.currency).toBe('BRL');
    expect(result.current.preferences.theme).toBe('system');
  });

  it('updates language correctly', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    const { result } = renderHook(() => usePreferences());

    await act(async () => {
      await result.current.setLanguage('en');
    });

    expect(result.current.preferences.language).toBe('en');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@peny_preferences',
      expect.stringContaining('"language":"en"')
    );
  });

  it('resets preferences correctly', async () => {
    const { result } = renderHook(() => usePreferences());

    await act(async () => {
      await result.current.setLanguage('en');
    });

    await act(async () => {
      await result.current.resetPreferences();
    });

    expect(result.current.preferences.language).toBe('pt');
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@peny_preferences');
  });
});
