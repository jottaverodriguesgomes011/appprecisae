const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

// Carrega as variáveis de ambiente do arquivo .env
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3001;
const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET;

// Importa o middleware de autenticação
const authenticateToken = require('./authMiddleware');

// Configuração da conexão com o banco de dados
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Configuração do Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*", // Em produção, restrinja para o seu domínio frontend
    methods: ["GET", "POST"]
  }
});

// Middlewares do Express
app.use(cors());
app.use(express.json());

// Middleware de autenticação para Socket.IO
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error: Token not provided'));
  }
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
    socket.user = user;
    next();
  });
});

io.on('connection', (socket) => {
  console.log(`Usuário conectado: ${socket.user.name} (ID: ${socket.id})`);

  // Entrar em uma sala de chat específica
  socket.on('join_room', (chatId) => {
    socket.join(chatId);
    console.log(`Usuário ${socket.user.name} entrou na sala ${chatId}`);
  });

  // Receber e retransmitir mensagens
  socket.on('send_message', async ({ chatId, content }) => {
    try {
      const newMessage = await pool.query(
        'INSERT INTO messages (chat_id, sender_id, content) VALUES ($1, $2, $3) RETURNING *',
        [chatId, socket.user.id, content]
      );
      const messageData = { ...newMessage.rows[0], sender_name: socket.user.name };

      // Envia a mensagem para todos na sala, incluindo o remetente
      io.to(chatId).emit('receive_message', messageData);
    } catch (error) {
      console.error('Erro ao salvar ou transmitir mensagem:', error);
      socket.emit('message_error', { error: 'Falha ao enviar mensagem.' });
    }
  });

  socket.on('disconnect', () => {
    console.log(`Usuário desconectado: ${socket.user.name}`);
  });
});

// --- Rotas da API ---

// Rota de Registro
app.post('/api/register', async (req, res) => {
  const { email, password, name, role } = req.body;

  if (!email || !password || !name || !role) {
    return res.status(400).json({ error: 'Por favor, preencha todos os campos obrigatórios.' });
  }

  if (role !== 'person' && role !== 'company') {
    return res.status(400).json({ error: 'O tipo de usuário deve ser "person" ou "company".' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    
    const newUser = await pool.query(
      'INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, name, role, created_at',
      [email, passwordHash, name, role]
    );

    res.status(201).json(newUser.rows[0]);
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === '23505') { // Código de erro para violação de chave única no PostgreSQL
        return res.status(409).json({ error: 'Este e-mail já está em uso.' });
    }
    res.status(500).json({ error: 'Erro interno do servidor.' });
  }
});

// Rota de Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Por favor, preencha e-mail e senha.' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ 
        message: "Login realizado com sucesso!",
        token,
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Erro interno do servidor.' });
  }
});

// --- Rotas de Vagas ---

// GET /vagas - Listar todas as vagas
app.get('/api/vagas', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM vagas ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching vagas:', error);
    res.status(500).json({ error: 'Erro ao buscar vagas.' });
  }
});

// POST /vagas - Criar uma nova vaga (rota protegida)
app.post('/api/vagas', authenticateToken, async (req, res) => {
  const { titulo, descricao, localizacao, salario, beneficios, cargo, horario, country, state, city } = req.body;
  const creatorId = req.user.id; // ID do usuário vem do token JWT verificado pelo middleware

  if (!titulo || !descricao || !localizacao) {
    return res.status(400).json({ error: 'Título, descrição e localização são obrigatórios.' });
  }

  try {
    const newVaga = await pool.query(
      `INSERT INTO vagas (creator_id, titulo, descricao, localizacao, salario, beneficios, cargo, horario, country, state, city)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [creatorId, titulo, descricao, localizacao, salario, beneficios, cargo, horario, country, state, city]
    );
    res.status(201).json(newVaga.rows[0]);
  } catch (error) {
    console.error('Error creating vaga:', error);
    res.status(500).json({ error: 'Erro ao criar vaga.' });
  }
});

// --- Rotas de Posts ---

// GET /api/posts - Listar todos os posts
app.get('/api/posts', async (req, res) => {
  // Tenta obter o ID do usuário a partir do token, se houver
  let userId = null;
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded.id;
    } catch (err) {
      // Token inválido ou expirado, o usuário será tratado como não logado
    }
  }

  try {
    // Query atualizada para incluir contagem de likes e se o usuário atual curtiu
    const result = await pool.query(
      `SELECT 
         p.*, 
         u.name as author_name,
         (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) as like_count,
         (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) as comment_count,
         CASE WHEN $1::integer IS NOT NULL THEN EXISTS (
           SELECT 1 FROM post_likes pl WHERE pl.post_id = p.id AND pl.user_id = $1
         ) ELSE false END as has_liked
       FROM posts p 
       JOIN users u ON p.user_id = u.id 
       ORDER BY p.created_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Erro ao buscar posts.' });
  }
});

// POST /api/posts - Criar um novo post (rota protegida)
app.post('/api/posts', authenticateToken, async (req, res) => {
  const { content, image_url } = req.body;
  const userId = req.user.id;

  if (!content) {
    return res.status(400).json({ error: 'O conteúdo do post é obrigatório.' });
  }

  try {
    const newPost = await pool.query(
      'INSERT INTO posts (user_id, content, image_url) VALUES ($1, $2, $3) RETURNING *',
      [userId, content, image_url]
    );
    res.status(201).json(newPost.rows[0]);
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ error: 'Erro ao criar post.' });
  }
});

// DELETE /api/posts/:id - Apagar um post (rota protegida)
app.delete('/api/posts/:id', authenticateToken, async (req, res) => {
  const postId = parseInt(req.params.id);
  const userId = req.user.id;

  try {
    const postResult = await pool.query('SELECT user_id FROM posts WHERE id = $1', [postId]);
    if (postResult.rows.length === 0) {
      return res.status(404).json({ error: 'Post não encontrado.' });
    }

    if (postResult.rows[0].user_id !== userId) {
      return res.status(403).json({ error: 'Ação não permitida. Você não é o autor deste post.' });
    }

    await pool.query('DELETE FROM posts WHERE id = $1', [postId]);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ error: 'Erro ao apagar post.' });
  }
});

// POST /api/posts/:id/like - Curtir/Descurtir um post (rota protegida)
app.post('/api/posts/:id/like', authenticateToken, async (req, res) => {
  const postId = parseInt(req.params.id);
  const userId = req.user.id;

  try {
    // Verifica se o like já existe
    const likeExists = await pool.query(
      'SELECT * FROM post_likes WHERE user_id = $1 AND post_id = $2',
      [userId, postId]
    );

    if (likeExists.rows.length > 0) {
      // Se existe, remove (descurtir)
      await pool.query(
        'DELETE FROM post_likes WHERE user_id = $1 AND post_id = $2',
        [userId, postId]
      );
      res.json({ liked: false, message: 'Post descurtido.' });
    } else {
      // Se não existe, adiciona (curtir)
      await pool.query(
        'INSERT INTO post_likes (user_id, post_id) VALUES ($1, $2)',
        [userId, postId]
      );
      res.json({ liked: true, message: 'Post curtido.' });
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ error: 'Erro ao interagir com o post.' });
  }
});

// --- Rotas de Comentários de Posts ---

// GET /api/posts/:id/comments - Listar comentários de um post
app.get('/api/posts/:id/comments', async (req, res) => {
  const postId = parseInt(req.params.id);
  try {
    const result = await pool.query(
      `SELECT c.*, u.name as author_name, c.user_id
       FROM post_comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id = $1 
       ORDER BY c.created_at ASC`,
      [postId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ error: 'Erro ao buscar comentários.' });
  }
});

// POST /api/posts/:id/comments - Adicionar um comentário (rota protegida)
app.post('/api/posts/:id/comments', authenticateToken, async (req, res) => {
  const postId = parseInt(req.params.id);
  const userId = req.user.id;
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({ error: 'O conteúdo do comentário é obrigatório.' });
  }

  try {
    const newComment = await pool.query(
      'INSERT INTO post_comments (post_id, user_id, content) VALUES ($1, $2, $3) RETURNING *',
      [postId, userId, content]
    );
    res.status(201).json(newComment.rows[0]);
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: 'Erro ao criar comentário.' });
  }
});

// DELETE /api/posts/:postId/comments/:commentId - Apagar um comentário (rota protegida)
app.delete('/api/posts/:postId/comments/:commentId', authenticateToken, async (req, res) => {
  const { postId, commentId } = req.params;
  const userId = req.user.id;

  try {
    // Primeiro, busca o comentário e o post para verificar as permissões
    const result = await pool.query(
      `SELECT c.user_id as comment_author_id, p.user_id as post_author_id
       FROM post_comments c
       JOIN posts p ON c.post_id = p.id
       WHERE c.id = $1 AND c.post_id = $2`,
      [commentId, postId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Comentário não encontrado.' });
    }

    const { comment_author_id, post_author_id } = result.rows[0];

    if (userId !== comment_author_id && userId !== post_author_id) {
      return res.status(403).json({ error: 'Você não tem permissão para apagar este comentário.' });
    }

    await pool.query('DELETE FROM post_comments WHERE id = $1', [commentId]);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({ error: 'Erro ao apagar comentário.' });
  }
});

// DELETE /vagas/:id - Apagar uma vaga (rota protegida)
app.delete('/api/vagas/:id', authenticateToken, async (req, res) => {
  const vagaId = parseInt(req.params.id);
  const userId = req.user.id; // ID do usuário que está tentando apagar

  try {
    const vagaResult = await pool.query('SELECT creator_id FROM vagas WHERE id = $1', [vagaId]);
    if (vagaResult.rows.length === 0) {
      return res.status(404).json({ error: 'Vaga não encontrada.' });
    }

    const vagaCreatorId = vagaResult.rows[0].creator_id;

    // A VERIFICAÇÃO DE SEGURANÇA PRINCIPAL
    if (vagaCreatorId !== userId) {
      return res.status(403).json({ error: 'Ação não permitida. Você não é o criador desta vaga.' });
    }

    await pool.query('DELETE FROM vagas WHERE id = $1', [vagaId]);
    res.status(204).send(); // 204 No Content - sucesso, sem corpo na resposta
  } catch (error) {
    console.error('Error deleting vaga:', error);
    res.status(500).json({ error: 'Erro ao apagar vaga.' });
  }
});

// --- Rotas de Chat ---

// GET /api/chats - Listar as conversas do usuário logado
app.get('/api/chats', authenticateToken, async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT 
         c.id as chat_id,
         u.id as user_id,
         u.name,
         u.email,
         (SELECT content FROM messages m WHERE m.chat_id = c.id ORDER BY m.created_at DESC LIMIT 1) as last_message,
         (SELECT created_at FROM messages m WHERE m.chat_id = c.id ORDER BY m.created_at DESC LIMIT 1) as last_message_timestamp
       FROM chats c
       JOIN chat_participants cp ON c.id = cp.chat_id
       JOIN users u ON u.id = cp.user_id
       WHERE c.id IN (SELECT chat_id FROM chat_participants WHERE user_id = $1)
         AND cp.user_id != $1
       ORDER BY last_message_timestamp DESC NULLS LAST`,
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching chats:', error);
    res.status(500).json({ error: 'Erro ao buscar conversas.' });
  }
});

// GET /api/chats/:otherUserId - Obter ou criar uma conversa e seu histórico
app.get('/api/chats/:otherUserId', authenticateToken, async (req, res) => {
  const currentUserId = req.user.id;
  const otherUserId = parseInt(req.params.otherUserId);

  if (currentUserId === otherUserId) {
    return res.status(400).json({ error: 'Não é possível iniciar um chat consigo mesmo.' });
  }

  try {
    // Encontra um chat que contenha ambos os usuários
    let chatResult = await pool.query(
      `SELECT cp1.chat_id
       FROM chat_participants cp1
       JOIN chat_participants cp2 ON cp1.chat_id = cp2.chat_id
       WHERE cp1.user_id = $1 AND cp2.user_id = $2`,
      [currentUserId, otherUserId]
    );

    let chatId;
    if (chatResult.rows.length > 0) {
      chatId = chatResult.rows[0].chat_id;
    } else {
      // Se não existir, cria um novo chat
      const newChat = await pool.query('INSERT INTO chats DEFAULT VALUES RETURNING id');
      chatId = newChat.rows[0].id;
      await pool.query('INSERT INTO chat_participants (chat_id, user_id) VALUES ($1, $2), ($1, $3)', [chatId, currentUserId, otherUserId]);
    }

    // Busca o histórico de mensagens
    const messagesResult = await pool.query(
      `SELECT m.*, u.name as sender_name 
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.chat_id = $1 
       ORDER BY m.created_at ASC`,
      [chatId]
    );

    res.json({
      chatId,
      messages: messagesResult.rows
    });

  } catch (error) {
    console.error('Error fetching or creating chat history:', error);
    res.status(500).json({ error: 'Erro ao buscar histórico do chat.' });
  }
});

// GET /api/users/:id - Obter dados de um usuário específico
app.get('/api/users/:id', authenticateToken, async (req, res) => {
  const userId = parseInt(req.params.id);
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, bio FROM users WHERE id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Erro ao buscar perfil do usuário.' });
  }
});
// --- Rota de Seeding (para desenvolvimento) ---
app.post('/api/seed', async (req, res) => {
  // Proteção: Garante que esta rota só funcione em ambiente de desenvolvimento.
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Esta rota está desabilitada em produção.' });
  }

  console.log('Iniciando o processo de seeding do banco de dados...');
  try {
    // Usar um cliente para executar todas as queries em uma única transação
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Limpar tabelas na ordem correta para evitar erros de chave estrangeira
      console.log('Limpando tabelas existentes...');
      await client.query('TRUNCATE TABLE messages, chat_participants, chats, post_likes, posts, vagas, users RESTART IDENTITY CASCADE');

      // 2. Criar usuários de exemplo
      console.log('Criando usuários de exemplo...');
      const passwordHash = await bcrypt.hash('123456', SALT_ROUNDS);
      const usersResult = await client.query(
        `INSERT INTO users (name, email, password_hash, role) VALUES
          ('Tech Solutions', 'empresa@tech.com', $1, 'company'),
          ('Ana Silva', 'ana.silva@email.com', $1, 'person')
         RETURNING id, name, role`,
        [passwordHash]
      );
      const companyUser = usersResult.rows.find(u => u.role === 'company');
      const personUser = usersResult.rows.find(u => u.role === 'person');

      // 3. Criar vagas de exemplo
      console.log('Criando vagas de exemplo...');
      await client.query(
        `INSERT INTO vagas (creator_id, titulo, descricao, localizacao, salario, beneficios, cargo, horario, country, state, city) VALUES
          ($1, 'Desenvolvedor(a) React Pleno', 'Buscamos um(a) dev React com experiência para se juntar à nossa equipe inovadora, trabalhando em projetos desafiadores.', 'Remoto', 5500.00, 'Plano de Saúde, Vale Refeição, Horário Flexível', 'Desenvolvedor Pleno', 'Tempo integral', 'Brasil', 'SP', 'São Paulo'),
          ($1, 'Engenheiro(a) de Backend Node.js Sênior', 'Procuramos um(a) engenheiro(a) de backend sênior com forte conhecimento em Node.js, PostgreSQL e arquitetura de microsserviços.', 'Híbrido - São Paulo, SP', 9500.00, 'Plano de Saúde Completo, Bônus Anual', 'Engenheiro Sênior', 'Tempo integral', 'Brasil', 'SP', 'São Paulo'),
          ($1, 'Estágio em UX/UI Design', 'Oportunidade para estudantes de Design que desejam aprender e crescer na área de User Experience e User Interface.', 'Remoto', 1500.00, 'Bolsa Auxílio, Vale Refeição', 'Estagiário', 'Meio período', 'Brasil', 'Qualquer', 'Qualquer')`,
        [companyUser.id]
      );

      // 4. Criar posts de exemplo
      console.log('Criando posts de exemplo...');
      await client.query(
        `INSERT INTO posts (user_id, content, image_url) VALUES
          ($1, 'Acabei de participar de um webinar incrível sobre as novas features do React 19! A comunidade de desenvolvimento está sempre evoluindo. #react #frontend', NULL),
          ($1, 'Dia produtivo de trabalho remoto hoje! Nada como um bom café para dar aquele gás. ☕️', 'https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=1974&auto=format&fit=crop'),
          ($1, 'Buscando dicas de bons livros sobre arquitetura de software. Alguém tem alguma recomendação?', NULL)`,
        [personUser.id]
      );

      await client.query('COMMIT');
      console.log('Seeding concluído com sucesso!');
      res.status(200).json({ message: 'Banco de dados populado com dados de exemplo com sucesso!' });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Erro durante o processo de seeding:', error);
    res.status(500).json({ error: 'Falha ao popular o banco de dados.' });
  }
});

app.get('/', (req, res) => {
  res.send('API do PrecisaÊ está no ar!');
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});