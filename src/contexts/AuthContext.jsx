import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { useNotification } from './NotificationContext';
import { jwtDecode } from 'jwt-decode';

// Em desenvolvimento, usamos um caminho relativo para que o proxy do Vite funcione.
const API_URL = '/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const { mostrarNotificacao } = useNotification();
  const [currentUser, setCurrentUser] = useState(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        if (decodedToken.exp * 1000 < Date.now()) {
          // Token expirado
          localStorage.removeItem("token");
          return null;
        }
        return decodedToken;
      } catch (error) {
        console.error("Erro ao decodificar token do localStorage:", error);
        return null;
      }
    }
    return null;
  });

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    mostrarNotificacao('Você foi desconectado.');
  }, [mostrarNotificacao]);

  useEffect(() => {
    // Sincroniza o estado de login entre abas/janelas
    const handleStorageChange = (event) => {
      if (event.key === 'token') {
        const newToken = event.newValue;
        if (newToken) { // Login/update em outra aba
          try {
            const decodedUser = jwtDecode(newToken);
            if (decodedUser.exp * 1000 < Date.now()) {
              logout();
            } else {
              setCurrentUser(decodedUser);
            }
          } catch {
            logout();
          }
        } else {
          // Logout em outra aba
          setCurrentUser(null);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    }
  }, [logout]);

  const login = async (credentials) => {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Falha no login.');
      }

      localStorage.setItem('token', data.token);
      const decodedUser = jwtDecode(data.token);
      setCurrentUser(decodedUser);
      mostrarNotificacao(`Bem-vindo(a) de volta, ${decodedUser.name}!`);
      return true;
    } catch (error) {
      mostrarNotificacao(error.message);
      return false;
    }
  };

  const updateProfile = async (profileData) => {
    // TODO: Adicionar chamada à API para atualizar o perfil no backend.
    // Ex: await fetch(`${API_URL}/profile`, { method: 'PUT', ... });
    
    // Por enquanto, atualizamos o estado local para refletir a mudança na UI.
    setCurrentUser(prevUser => ({ ...prevUser, ...profileData }));
    mostrarNotificacao('Perfil atualizado com sucesso!');
    // Em um cenário real, você pode querer gerar um novo token com os dados atualizados.
  };

  const signUp = async (userInfo) => {
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userInfo),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.error || 'Falha no cadastro.');
      }

      // Após o cadastro, faz o login automaticamente
      // A correção aqui é garantir que o login termine antes de continuar.
      const loginSuccess = await login({ email: userInfo.email, password: userInfo.password });
      
      return true;
    } catch (error) {
      mostrarNotificacao(error.message);
      return false;
    }
  }

  return (
    <AuthContext.Provider value={{ currentUser, token: localStorage.getItem('token'), login, logout, signUp, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export { AuthContext, API_URL };