import React, { createContext, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext'; // Supondo que você tenha um AuthContext

const ConversasContext = createContext();

export function ConversasProvider({ children }) {
  const [conversas, setConversas] = useState({}); // Armazenará as conversas
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  /**
   * Inicia uma nova conversa ou navega para uma existente.
   * No mundo real, isso faria uma chamada para sua API.
   * @param {string} otherUserId - O ID do outro usuário na conversa.
   */
  const iniciarConversa = (otherUserId) => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    // Gera um ID único para a conversa, garantindo que seja sempre o mesmo
    // para o mesmo par de usuários, não importa quem comece.
    const conversationId = [currentUser.id, otherUserId].sort().join('_');

    // Navega o usuário para a tela da conversa
    navigate(`/conversas/${conversationId}`);

    // Aqui você poderia adicionar a lógica para criar a conversa no backend se ela não existir
  };

  const value = { iniciarConversa, conversas };

  return <ConversasContext.Provider value={value}>{children}</ConversasContext.Provider>;
}

export function useConversas() {
  return useContext(ConversasContext);
}