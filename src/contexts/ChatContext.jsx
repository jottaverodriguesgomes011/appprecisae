import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { io } from 'socket.io-client';
import { useNotification } from './NotificationContext';

export const ChatContext = createContext();

export const API_URL = import.meta.env.VITE_API_URL || '';

export function ChatProvider({ children }) {
  const { mostrarNotificacao } = useNotification();
  const { currentUser, token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeChat, setActiveChat] = useState(null); // { type: 'user' | 'group', id: 'userId' | 'groupId', name: 'Chat Name' }
  const [chats, setChats] = useState([]);

  useEffect(() => {
    if (currentUser && token) {
      // Omitir a URL faz com que o socket se conecte ao mesmo host que serve o frontend.
      // O proxy do Vite cuidará do redirecionamento em desenvolvimento.
      const newSocket = io({ auth: { token }
      });
      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('Socket.IO Connected!');
      });

      newSocket.on('disconnect', () => {
        console.log('Socket.IO Disconnected!');
      });

      newSocket.on('receive_message', (message) => {
        setActiveChat(prev => {
          if (prev && prev.chatId === message.chat_id) {
            setMessages(prevMessages => [...prevMessages, message]);
          } else {
            mostrarNotificacao(`Nova mensagem de ${message.sender_name}`);
          }
          fetchChats();
          return prev;
        });
      });

      newSocket.on('message_deleted', ({ messageId, chatId }) => {
        if (activeChat?.chatId === chatId) {
          setMessages(prevMessages => prevMessages.filter(msg => msg.id !== messageId));
        }
      });
      return () => {
        newSocket.disconnect();
      };
    } // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, currentUser]); // `fetchChats` e `mostrarNotificacao` são estáveis devido ao useCallback, mas não são dependências diretas aqui.

  const fetchChats = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch(`/api/chats`, {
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

  const selectChat = useCallback(async (otherUser) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/chats/${otherUser.id}`, {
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
      console.error("Falha ao selecionar o chat:", error);
      mostrarNotificacao('Erro ao abrir o chat.');
    }
  }, [token, socket, mostrarNotificacao]); // mostrarNotificacao é estável

  const sendMessage = (content) => {
    if (socket && activeChat) {
      socket.emit('send_message', { chatId: activeChat.chatId, content });
    }
  };

  const deleteMessage = (messageId) => {
    if (socket && activeChat) {
      socket.emit('delete_message', { chatId: activeChat.chatId, messageId });
    }
  };

  const value = {
    chats,
    activeChat,
    messages,
    selectChat,
    sendMessage,
    deleteMessage,
    fetchChats,
    setActiveChat,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  return useContext(ChatContext);
}