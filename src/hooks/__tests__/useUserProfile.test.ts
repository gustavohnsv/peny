import { renderHook, act } from '@testing-library/react-native';
import { useUserProfile } from '../useUserProfile';
import AsyncStorage from '@react-native-async-storage/async-storage';


jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('useUserProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads profile from storage', async () => {
    const mockProfile = { name: 'Test User', username: 'testuser', joinedAt: '2023-01-01T00:00:00.000Z' };
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockProfile));

    const { result } = renderHook(() => useUserProfile());

    await act(async () => {
    });

    expect(result.current.profile?.name).toBe('Test User');
  });

  it('saves profile correctly', async () => {
    const { result } = renderHook(() => useUserProfile());

    await act(async () => {
    });

    await act(async () => {
      await result.current.saveProfile({ name: 'New Name', username: 'newuser' });
    });

    expect(result.current.profile?.name).toBe('New Name');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@peny_user_profile',
      expect.stringContaining('"name":"New Name"')
    );
  });
});
