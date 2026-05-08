import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { DialogProvider, DialogContext } from '../DialogContext';

describe('DialogContext', () => {
  it('updates state when showDialog is called', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <DialogProvider>{children}</DialogProvider>
    );

    const { result } = renderHook(() => React.useContext(DialogContext), { wrapper });

    expect(result.current.visible).toBe(false);

    await act(async () => {
      result.current.showDialog({ title: 'Test', message: 'Hello' });
    });

    expect(result.current.visible).toBe(true);
    expect(result.current.options?.title).toBe('Test');
  });

  it('hides dialog when hideDialog is called', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <DialogProvider>{children}</DialogProvider>
    );

    const { result } = renderHook(() => React.useContext(DialogContext), { wrapper });

    await act(async () => {
      result.current.showDialog({ title: 'Test', message: 'Hello' });
    });

    expect(result.current.visible).toBe(true);

    await act(async () => {
      result.current.hideDialog();
    });

    expect(result.current.visible).toBe(false);
  });
});
