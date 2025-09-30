import React, { createContext, useState, useContext, useCallback } from 'react';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notificacaoMsg, setNotificacaoMsg] = useState("");

  const mostrarNotificacao = useCallback((msg) => {
    setNotificacaoMsg(msg);
    setTimeout(() => setNotificacaoMsg(""), 3000);
  }, []);

  return (
    <NotificationContext.Provider value={{ notificacaoMsg, mostrarNotificacao }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext);
}
