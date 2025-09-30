import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../src/contexts/AuthContext';
import { useNotification } from '../src/contexts/NotificationContext';

const ChatContext = createContext();

const API_URL = '/api';

export function ChatProvider({ children }) {
  const { token, currentUser } = useAuth();
  const { mostrarNotificacao } = useNotification();
  const [socket, setSocket] = useState(null);
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);

  // Conectar e desconectar o socket
  useEffect(() => {
    if (token) {
      const newSocket = io('http://localhost:3001', {
        auth: { token }
      });

      newSocket.on('connect', () => {
        console.log('Socket.IO Connected!');
      });

      newSocket.on('disconnect', () => {
        console.log('Socket.IO Disconnected!');
      });

      newSocket.on('receive_message', (message) => {
        // Adiciona a mensagem apenas se estivermos no chat correto
        setActiveChat(prev => {
          if (prev && prev.chatId === message.chat_id) {
            setMessages(prevMessages => [...prevMessages, message]);
          } else {
            // Opcional: mostrar uma notificação para nova mensagem em outro chat
            mostrarNotificacao(`Nova mensagem de ${message.sender_name}`);
          }
          // Atualiza a lista de chats para mostrar a última mensagem
          fetchChats();
          return prev;
        });
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [token, mostrarNotificacao]);

  const fetchChats = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/chats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setChats(data);
      }
    } catch (error) {
      console.error("Failed to fetch chats", error);
    }
  }, [token]);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  const selectChat = useCallback(async (otherUser) => {
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/chats/${otherUser.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setActiveChat({
          chatId: data.chatId,
          otherUser: { id: otherUser.id, name: otherUser.name }
        });
        setMessages(data.messages);
        if (socket) {
          socket.emit('join_room', data.chatId);
        }
      }
    } catch (error) {
      console.error("Failed to select chat", error);
      mostrarNotificacao('Erro ao abrir o chat.');
    }
  }, [token, socket, mostrarNotificacao]);

  const sendMessage = (content) => {
    if (socket && activeChat) {
      socket.emit('send_message', { chatId: activeChat.chatId, content });
    }
  };

  const value = {
    chats,
    activeChat,
    messages,
    selectChat,
    sendMessage,
    fetchChats,
    setActiveChat,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  return useContext(ChatContext);
}