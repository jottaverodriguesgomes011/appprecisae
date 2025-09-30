import React, { useState, useEffect } from 'react';
import { usePost } from '../contexts/PostContext';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import { useNotification } from '../contexts/NotificationContext';
import { FaSpinner, FaHeart, FaRegHeart, FaRegCommentDots, FaPlus, FaShare, FaTrash, FaPaperPlane, FaInfoCircle } from 'react-icons/fa';
import Modal from './Modal';

// Componente para criar um novo post
function CreatePostForm({ onPostCreated }) {
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const { criarPost } = usePost();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      return;
    }
    setIsSubmitting(true);
    const success = await criarPost({ content, image_url: imageUrl });
    if (success) {
      setContent('');
      setImageUrl('');
      onPostCreated(); // Notifica o componente pai para fechar o modal
    }
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit}>
        <textarea
          className="w-full p-2 border border-neutral-dark/20 rounded-md focus:ring-2 focus:ring-primary focus:border-primary transition"
          rows="3"
          placeholder="No que você está pensando?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        ></textarea>
        <input
          type="text"
          className="w-full p-2 mt-2 border border-neutral-dark/20 rounded-md focus:ring-2 focus:ring-primary focus:border-primary transition"
          placeholder="URL da imagem (opcional)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
        <div className="flex justify-end mt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-primary/50 disabled:cursor-not-allowed flex items-center"
          >
            {isSubmitting && <FaSpinner className="animate-spin mr-2" />}
            {isSubmitting ? 'Publicando...' : 'Publicar'}
          </button>
        </div>
    </form>
  );
}

// Componente para a seção de comentários
function CommentSection({ post, currentPosts }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fetchComentarios, criarComentario, deleteComment, posts, setPosts } = usePost();
  const { currentUser } = useAuth();
  const { mostrarNotificacao } = useNotification();

  const loadComments = async () => {
    setIsLoading(true);
    // Se for um post de exemplo, não busca na API
    if (String(post.id).startsWith('ex')) {
      setComments(post.comments || []);
      setIsLoading(false);
      return;
    }

    // Busca comentários da API para posts reais
    const fetchedComments = await fetchComentarios(post.id);
    setComments(fetchedComments);
    setIsLoading(false);
  };

  useEffect(() => {
    loadComments();
  }, [post.id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    // Se for um post de exemplo, simula a adição de comentário
    if (String(post.id).startsWith('ex')) {
      const newCommentObj = {
        id: `ex-comment-${Date.now()}`,
        author_name: currentUser?.name || 'Usuário',
        content: newComment,
      };
      const updatedPost = { ...post, comments: [...(post.comments || []), newCommentObj] };
      setPosts(currentPosts.map(p => p.id === post.id ? updatedPost : p));
      setComments(updatedPost.comments);
      mostrarNotificacao('Comentário adicionado com sucesso.', 'success');
      return;
    }

    // Adiciona comentário para posts reais via API

    setIsSubmitting(true);
    const success = await criarComentario(post.id, newComment);
    if (success) {
      setNewComment('');
      await loadComments(); // Recarrega os comentários
    }
    setIsSubmitting(false);
  };

  const handleCommentDelete = async (commentId) => {
    if (!window.confirm('Você tem certeza que deseja apagar este comentário? Esta ação não pode ser desfeita.')) return;

    // Simula exclusão para posts de exemplo
    if (String(post.id).startsWith('ex')) {
      const updatedPost = { ...post, comments: post.comments.filter(c => c.id !== commentId) };
      setPosts(currentPosts.map(p => p.id === post.id ? updatedPost : p));
      setComments(updatedPost.comments);
      mostrarNotificacao('Comentário apagado com sucesso.', 'success');
      return;
    }

    // Exclui comentário real via API
    const success = await deleteComment(post.id, commentId);
    if (success) {
      await loadComments(); // Recarrega os comentários
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-neutral-dark/10">
      {isLoading ? (
        <p className="text-sm text-neutral-dark/60">Carregando comentários...</p>
      ) : (
        comments.map(comment => (
          <div key={comment.id} className="text-sm mb-2">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-semibold text-neutral-dark">{comment.author_name}</span>
                <span className="text-neutral-dark/80 ml-2">{comment.content}</span>
              </div>
              {(currentUser?.id === comment.user_id || currentUser?.id === post.user_id) && (
                <button onClick={() => handleCommentDelete(comment.id)} className="text-neutral-dark/40 hover:text-red-500 transition-colors ml-2">
                  <FaTrash size={12} />
                </button>
              )}
            </div>
          </div>
        ))
      )}
      {currentUser && (
        <form onSubmit={handleCommentSubmit} className="mt-4 flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Adicione um comentário..."
            className="flex-grow p-2 text-sm border border-neutral-dark/20 rounded-md focus:ring-2 focus:ring-primary focus:border-primary transition"
            disabled={isSubmitting}
          />
          <button type="submit" disabled={isSubmitting} className="bg-primary/80 hover:bg-primary text-white font-bold px-3 rounded-md transition-colors text-sm disabled:bg-primary/40">
            {isSubmitting ? '...' : 'Enviar'}
          </button>
        </form>
      )}
    </div>
  );
}

// Dados de exemplo para demonstração
const examplePosts = [
  {
    id: 'ex1',
    author_name: 'Ana Coder',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 horas atrás
    content: 'Olá, comunidade! Sou desenvolvedora Full-Stack com 5 anos de experiência em React, Node.js e PostgreSQL. Estou em busca de novas oportunidades remotas. Adoraria me conectar e discutir como posso agregar valor à sua equipe! #dev #react #nodejs #oportunidade',
    image_url: 'https://images.unsplash.com/photo-1522252234503-e356532cafd5?q=80&w=1925&auto=format&fit=crop',
    like_count: 15,
    user_id: 'ex-user-1',
    comments: [
      { id: 'ex-comment-1', author_name: 'Empresa X', content: 'Seu perfil parece ótimo! Dê uma olhada em nossas vagas.' },
      { id: 'ex-comment-2', author_name: 'Carla', content: 'Boa sorte na busca! 🍀' },
    ],
    has_liked: false,
  },
  {
    id: 'ex2',
    author_name: 'InovaTech Solutions',
    created_at: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(), // 22 horas atrás
    content: 'Na InovaTech, acreditamos que a inovação vem da colaboração. Estamos orgulhosos de anunciar o lançamento do nosso novo produto, o "ConectaPro"! E para continuar crescendo, estamos contratando! Confira nossas vagas na aba "Vagas". #inovação #tecnologia #vagas #hiring',
    image_url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=1932&auto=format&fit=crop',
    like_count: 42,
    user_id: 'ex-user-2',
    comments: [],
    has_liked: true,
  },
  {
    id: 'ex3',
    author_name: 'Carlos Designer',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 dias atrás
    content: 'Apaixonado por criar experiências de usuário intuitivas e bonitas. Aqui está um vislumbre do meu último projeto de UI/UX para um aplicativo de e-commerce. Feedback é sempre bem-vindo! Confira meu portfólio no meu perfil. #uiux #design #portfolio',
    image_url: 'https://images.unsplash.com/photo-1611262588024-d12430b98920?q=80&w=1974&auto=format&fit=crop',
    like_count: 88,
    user_id: 'ex-user-1',
    comments: [
      { id: 'ex-comment-3', author_name: 'Mariana UX', content: 'Adorei as cores! Parabéns!' },
    ],
    has_liked: false,
  },
];

// Componente para exibir um único post
function PostCard({ post, currentPosts }) {
  const { toggleLike, deletePost, setPosts } = usePost();
  const { currentUser } = useAuth();
  const { mostrarNotificacao } = useNotification();
  const navigate = useNavigate();
  const { selectChat } = useChat();

  const handleLikeClick = () => {
    if (!currentUser) {
      mostrarNotificacao("Você precisa estar logado para curtir uma publicação.", 'info');
      return;
    }
    // Para posts de exemplo, apenas simula a ação no front-end
    if (String(post.id).startsWith('ex')) {
      setPosts(
        currentPosts.map(p =>
          p.id === post.id
            ? {
                ...p,
                has_liked: !p.has_liked,
                like_count: p.has_liked ? p.like_count - 1 : p.like_count + 1,
              }
            : p
        )
      );
      return;
    }
    toggleLike(post.id);
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Você tem certeza que deseja apagar esta publicação? Esta ação não pode ser desfeita.')) return;

    // Simula exclusão para posts de exemplo
    if (String(post.id).startsWith('ex')) {
      setPosts(currentPosts.filter(p => p.id !== post.id));
      mostrarNotificacao('Publicação de exemplo apagada!', 'success');
      return;
    }

    // Exclui post real via API
    await deletePost(post.id);
  };

  const [showComments, setShowComments] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <div className="flex justify-between items-start">
        <div className="flex items-center mb-4 flex-grow" >
          <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg mr-3">
            {post.author_name ? post.author_name.charAt(0).toUpperCase() : '?'}
          </div>
          <div>
            <Link
              to={`/perfil/${post.user_id}`}
              className="font-semibold text-neutral-dark hover:underline"
              onClick={(e) => {
                if (String(post.id).startsWith('ex')) e.preventDefault();
              }}
            >
              {post.author_name}
            </Link>
            <p className="text-sm text-neutral-dark/60">
              {new Date(post.created_at).toLocaleString()}
            </p>
          </div>
        </div>
        {currentUser?.id === post.user_id && (
          <button onClick={handleDeletePost} className="text-neutral-dark/40 hover:text-red-500 transition-colors ml-2">
            <FaTrash />
          </button>
        )}
        {currentUser && currentUser.id !== post.user_id && (
            <button 
              onClick={() => selectChat({ id: post.user_id, name: post.author_name })}
              className="text-primary hover:text-primary-dark transition-colors ml-2" title={`Iniciar conversa com ${post.author_name}`}>
              <FaPaperPlane />
            </button>
        )}
      </div>
      <p className="text-neutral-dark mb-4">{post.content}</p>
      {post.image_url && (
        <img src={post.image_url} alt="Post" className="rounded-lg w-full object-cover mb-4" />
      )}
      <div className="flex items-center gap-6 text-neutral-dark/80">
        <button onClick={handleLikeClick} className="flex items-center gap-2 hover:text-red-500 transition-colors">
          {post.has_liked ? (
            <FaHeart className="text-red-500" />
          ) : (
            <FaRegHeart />
          )}
          <span>{post.like_count}</span>
        </button>
        <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-2 hover:text-primary transition-colors">
          <FaRegCommentDots />
          <span>Comentários</span>
        </button>
        <button 
          onClick={() => {
            const postUrl = `${window.location.origin}/posts#${post.id}`;
            navigator.clipboard.writeText(postUrl)
              .then(() => mostrarNotificacao('Link da publicação copiado!', 'success'))
              .catch(() => mostrarNotificacao('Não foi possível copiar o link.', 'error'));
          }} 
          className="flex items-center gap-2 hover:text-primary transition-colors"
          title="Copiar link do post"
        >
          <FaShare />
          <span>Compartilhar</span>
        </button>
      </div>
      {showComments && <CommentSection post={post} currentPosts={currentPosts} />}
    </div>
  );
}

// Página principal do feed de posts
const PostFeedPage = () => {
  const { posts, setPosts, loading } = usePost();
  const { currentUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <FaSpinner className="animate-spin text-primary text-4xl" />
      </div>
    );
  }

  const postsParaExibir = posts.length > 0 ? posts : examplePosts;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-neutral-dark">Feed de Posts</h2>
        {currentUser && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center gap-2"
          >
            <FaPlus /> Publicar
          </button>
        )}
      </div>
      
      {postsParaExibir.map(post => <PostCard key={post.id} post={post} currentPosts={postsParaExibir} />)}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Criar nova publicação"
      >
        <CreatePostForm onPostCreated={() => {
          setIsModalOpen(false);
        }} />
      </Modal>
    </div>
  );
};

export default PostFeedPage;