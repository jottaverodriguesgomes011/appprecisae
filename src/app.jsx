import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom';
import { FaPlus, FaSignOutAlt, FaUserEdit, FaRegNewspaper } from 'react-icons/fa';

import logo from '/logo.jpeg';

import { NotificationProvider, useNotification } from './contexts/NotificationContext';
import { ChatProvider } from './contexts/ChatContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useVaga, VagaProvider } from './contexts/VagaContext';
import { usePost, PostProvider } from './contexts/PostContext';

import CriarVagaPage from './components/CriarVagaPage';
import HomePage from './components/HomePage';
import PerfilPage from './components/PerfilPage';
import PostFeedPage from './components/PostFeedPage';
import AuthPage from './components/AuthPage';
import ProtectedRoute from './components/ProtectedRoute';
import Dropdown from './components/Dropdown';
import ChatPage from './components/ChatPage';
import VagaPage from './components/VagaPage';

function AppContent() {
  const { notificacaoMsg } = useNotification();
  const { currentUser, logout } = useAuth();
  // const { vagas } = useVaga(); // Descomente se precisar de vagas aqui

  return (
    <div className="min-h-screen bg-neutral-light">
      <header className="bg-white p-4 shadow-md sticky top-0 z-10">
        <div className="container mx-auto flex justify-between items-center">
          <NavLink to="/" className="flex items-center gap-2">
            <img src={logo} alt="Logo Precisae" className="h-8" />
            <h1 className="text-3xl font-bold text-primary">Precisae?</h1>
          </NavLink>
          <nav className="flex gap-6 items-center">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `text-lg font-medium transition-colors ${
                  isActive
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-neutral-dark hover:text-primary'
                }`
              }
            >
              Vagas
            </NavLink>
            <NavLink
              to="/posts"
              className={({ isActive }) =>
                `text-lg font-medium transition-colors ${
                  isActive
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-neutral-dark hover:text-primary'
                }`
              }
            >
              Posts
            </NavLink>
            {currentUser && (
              <NavLink
                to="/chats"
                className={({ isActive }) =>
                  `text-lg font-medium transition-colors ${
                    isActive
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-neutral-dark hover:text-primary'
                  }`
                }
              >
                Chats
              </NavLink>
            )}
            {currentUser ? (
                <Dropdown
                  trigger={
                    <button className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
                      {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : '?'}
                    </button>
                  }
                >
                  <div className="py-1">
                    <Link
                      to="/perfil"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-neutral-dark hover:bg-neutral-light"
                    >
                      <FaUserEdit /> Editar Perfil
                    </Link>
                    <button
                      onClick={logout}
                      className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-neutral-light"
                    >
                      <FaSignOutAlt /> Sair
                    </button>
                  </div>
                </Dropdown>
            ) : (
              <NavLink
                to="/login"
                className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
              >
                Entrar / Cadastrar
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      {notificacaoMsg && (
        <div
          className="bg-secondary/80 border-l-4 border-secondary text-white p-4 my-4 container mx-auto rounded-r-lg shadow-lg"
          role="alert"
        >
          {notificacaoMsg}
        </div>
      )}

      <main className="container mx-auto py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/posts" element={<PostFeedPage />} />
          <Route path="/vaga/:vagaId" element={<VagaPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route
            path="/criar-vaga"
            element={
              <ProtectedRoute>
                <CriarVagaPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <PerfilPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil/:userId"
            element={
              <ProtectedRoute>
                <PerfilPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chats"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>
          <PostProvider>
            <ChatProvider>
              <VagaProvider>
                <AppContent />
              </VagaProvider>
            </ChatProvider>
          </PostProvider>
        </AuthProvider>
      </NotificationProvider>
    </BrowserRouter>
  );
}

export default App;
