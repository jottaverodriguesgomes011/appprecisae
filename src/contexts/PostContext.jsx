import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { useNotification } from './NotificationContext';
import { useAuth } from './AuthContext';

const PostContext = createContext();

export function PostProvider({ children }) {
  const { mostrarNotificacao } = useNotification();
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_URL = '/api';

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      // Envia o token na requisição para que o backend saiba se o usuário curtiu os posts
      const response = await fetch(`${API_URL}/posts`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      const data = await response.json();
      if (response.ok) {
        setPosts(data);
      } else {
        throw new Error(data.error || "Falha ao buscar posts.");
      }
    } catch (error) {
      console.error("Falha ao buscar posts:", error);
      mostrarNotificacao(error.message);
    } finally {
      setLoading(false);
    }
  }, [mostrarNotificacao, token]);

  useEffect(() => {
    // Busca os posts quando o componente é montado ou o token muda
    fetchPosts();
  }, [fetchPosts]);

  const criarPost = async (novoPost) => {
    try {
      const response = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(novoPost),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha ao criar post.");
      
      await fetchPosts(); // Recarrega todos os posts para incluir o novo
      mostrarNotificacao("Post criado com sucesso!");
      return true;
    } catch (error) {
      mostrarNotificacao(error.message);
      return false;
    }
  };

  const deletePost = async (postId) => {
    try {
      const response = await fetch(`${API_URL}/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Falha ao apagar o post.');

      setPosts(prevPosts => prevPosts.filter(p => p.id !== postId));
      mostrarNotificacao("Post apagado com sucesso!");
      return true;
    } catch (error) {
      mostrarNotificacao(error.message);
      return false;
    }
  };

  const toggleLike = async (postId) => {
    try {
      const response = await fetch(`${API_URL}/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha ao curtir post.");

      // Atualiza o estado localmente para uma resposta visual instantânea
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                has_liked: data.liked,
                like_count: data.liked ? parseInt(post.like_count) + 1 : parseInt(post.like_count) - 1,
              }
            : post
        )
      );
    } catch (error) {
      mostrarNotificacao(error.message);
    }
  };

  const fetchComentarios = async (postId) => {
    try {
      const response = await fetch(`${API_URL}/posts/${postId}/comments`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha ao buscar comentários.");
      return data;
    } catch (error) {
      mostrarNotificacao(error.message);
      return [];
    }
  };

  const criarComentario = async (postId, content) => {
    try {
      const response = await fetch(`${API_URL}/posts/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha ao criar comentário.");
      
      mostrarNotificacao("Comentário adicionado!");
      return true;
    } catch (error) {
      mostrarNotificacao(error.message);
      return false;
    }
  };

  const deleteComment = async (postId, commentId) => {
    try {
      const response = await fetch(`${API_URL}/posts/${postId}/comments/${commentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Falha ao apagar o comentário.');
      
      mostrarNotificacao("Comentário apagado!");
      return true;
    } catch (error) {
      mostrarNotificacao(error.message);
      return false;
    }
  };

  const value = { 
    posts, setPosts, loading, criarPost, fetchPosts, deletePost, toggleLike, fetchComentarios, criarComentario, deleteComment
  };

  return <PostContext.Provider value={value}>{children}</PostContext.Provider>;
}

export function usePost() {
  return useContext(PostContext);
}
