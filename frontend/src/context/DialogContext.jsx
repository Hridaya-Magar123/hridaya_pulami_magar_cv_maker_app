import React, { createContext, useContext, useState, useCallback } from 'react';

const DialogContext = createContext();

export function useDialog() {
  return useContext(DialogContext);
}

export function DialogProvider({ children }) {
  const [dialog, setDialog] = useState(null);

  const showAlert = useCallback((message, title = 'Notification') => {
    return new Promise((resolve) => {
      setDialog({
        type: 'alert',
        title,
        message,
        onClose: () => {
          setDialog(null);
          resolve();
        }
      });
    });
  }, []);

  const showConfirm = useCallback((message, title = 'Confirm Action') => {
    return new Promise((resolve) => {
      setDialog({
        type: 'confirm',
        title,
        message,
        onConfirm: () => {
          setDialog(null);
          resolve(true);
        },
        onCancel: () => {
          setDialog(null);
          resolve(false);
        }
      });
    });
  }, []);

  return (
    <DialogContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 transform transition-all scale-100">
            <h3 className="text-xl font-bold text-gray-800 mb-2">{dialog.title}</h3>
            <p className="text-gray-600 mb-6 whitespace-pre-wrap">{dialog.message}</p>
            
            <div className="flex justify-end space-x-3 mt-4">
              {dialog.type === 'confirm' && (
                <button
                  onClick={dialog.onCancel}
                  className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition font-medium"
                >
                  Cancel
                </button>
              )}
              <button
                onClick={dialog.type === 'confirm' ? dialog.onConfirm : dialog.onClose}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow font-medium"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
}
