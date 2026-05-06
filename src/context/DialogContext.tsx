import React, { createContext, useState, useCallback, ReactNode } from 'react';

export type DialogButton = {
  text: string;
  onPress?: () => void;
  style?: 'primary' | 'secondary' | 'destructive';
};

export interface DialogOptions {
  title: string;
  message: string;
  buttons?: DialogButton[];
}

interface DialogContextData {
  showDialog: (options: DialogOptions) => void;
  hideDialog: () => void;
  visible: boolean;
  options: DialogOptions | null;
}

export const DialogContext = createContext<DialogContextData>({} as DialogContextData);

export const DialogProvider = ({ children }: { children: ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState<DialogOptions | null>(null);

  const showDialog = useCallback((opts: DialogOptions) => {
    setOptions(opts);
    setVisible(true);
  }, []);

  const hideDialog = useCallback(() => {
    setVisible(false);
  }, []);

  return (
    <DialogContext.Provider value={{ showDialog, hideDialog, visible, options }}>
      {children}
    </DialogContext.Provider>
  );
};
