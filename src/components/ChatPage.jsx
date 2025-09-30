import React, { useEffect, useRef, useState, memo } from 'react';
import { useChat } from '../contexts/ChatContext';
import { useAuth } from '../contexts/AuthContext';
import { FaPaperPlane } from 'react-icons/fa';

const ConversationList = memo(function ConversationList() {
  const { chats, selectChat, activeChat, fetchChats } = useChat(); // activeChat pode ser otimizado para activeChatId

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  return (
    <div className="w-full md:w-1/3 border-r border-neutral-DEFAULT/50 overflow-y-auto">
      <div className="p-4 border-b border-neutral-DEFAULT/50">
        <h2 className="text-xl font-bold text-neutral-dark">Conversas</h2>
      </div>
      <ul>
        {(chats || []).map((chat) => (
          <li key={chat.chat_id}>
            <button // Este botão pode ser um componente separado e memoizado (ConversationItem)
              onClick={() => selectChat({ id: chat.user_id, name: chat.name })}
              className={`w-full text-left p-4 hover:bg-neutral-light transition-colors ${activeChat?.otherUser.id === chat.user_id ? 'bg-primary/10' : ''}`}
            >
              <p className="font-semibold text-neutral-dark">{chat.name}</p>
              <p className="text-sm text-neutral-dark/60 truncate">{chat.last_message || 'Nenhuma mensagem ainda.'}</p>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
});

const ChatWindow = memo(function ChatWindow() {
  const { activeChat, messages, sendMessage } = useChat();
  const { currentUser } = useAuth();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null); // Para scroll automático

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!activeChat) {
    return (
      <div className="w-full md:w-2/3 flex items-center justify-center">
        <p className="text-neutral-dark/60">Selecione uma conversa para começar.</p>
      </div>
    );
  }

  const handleSend = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      sendMessage(newMessage);
      setNewMessage('');
    }
  };

  return (
    <div className="w-full md:w-2/3 flex flex-col">
      <div className="p-4 border-b border-neutral-DEFAULT/50">
        <h2 className="text-xl font-bold text-neutral-dark">{activeChat.otherUser.name}</h2>
      </div>
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex mb-4 ${msg.sender_id === currentUser.id ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.sender_id === currentUser.id ? 'bg-primary text-white' : 'bg-neutral-light text-neutral-dark'}`}>
              <p>{msg.content}</p>
              <p className={`text-xs mt-1 ${msg.sender_id === currentUser.id ? 'text-white/70' : 'text-neutral-dark/50'}`}>
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-neutral-DEFAULT/50">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Digite sua mensagem..."
            className="flex-grow p-3 border border-neutral-DEFAULT rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-shadow"
          />
          <button type="submit" className="bg-primary text-white p-3 rounded-lg hover:bg-primary-dark transition-colors">
            <FaPaperPlane />
          </button>
        </form>
      </div>
    </div>
  );
});

function ChatPage() {
  const { activeChat, setActiveChat } = useChat();

  useEffect(() => {
    // Limpa o chat ativo ao sair da página
    return () => {
      setActiveChat(null);
    };
  }, [setActiveChat]);

  return (
    <div className="max-w-6xl mx-auto mt-8">
      <div className="bg-white rounded-xl shadow-lg border border-neutral-DEFAULT/50 flex h-[calc(100vh-120px)]">
        <ConversationList />
        <ChatWindow />
      </div>
    </div>
  );
}

export default ChatPage;