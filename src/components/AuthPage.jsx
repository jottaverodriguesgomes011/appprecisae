import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaBuilding, FaUserTie } from 'react-icons/fa';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'person',
  });
  const [loading, setLoading] = useState(false);
  const { login, signUp } = useAuth();
  const { mostrarNotificacao } = useNotification();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let success = false;

    if (isLogin) {
      success = await login({ email: formData.email, password: formData.password });
    } else {
      // Validação simples para garantir que o nome não está vazio no cadastro
      if (!formData.name.trim()) {
        mostrarNotificacao("Por favor, insira seu nome ou o nome da empresa.");
        setLoading(false);
        return;
      }
      success = await signUp(formData);
    }

    if (success) {
      navigate('/'); // Redireciona para a home após sucesso
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="p-8 bg-white rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-neutral-dark mb-6">
          {isLogin ? 'Bem-vindo(a) de volta!' : 'Crie sua conta'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="relative">
              <FaUser className="absolute top-1/2 -translate-y-1/2 left-3 text-neutral-dark/50" />
              <input
                type="text"
                name="name"
                placeholder="Nome Completo ou da Empresa"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full pl-10 p-3 border border-neutral-DEFAULT rounded-lg"
              />
            </div>
          )}
          <div className="relative">
            <FaEnvelope className="absolute top-1/2 -translate-y-1/2 left-3 text-neutral-dark/50" />
            <input
              type="email"
              name="email"
              placeholder="E-mail"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full pl-10 p-3 border border-neutral-DEFAULT rounded-lg"
            />
          </div>
          <div className="relative">
            <FaLock className="absolute top-1/2 -translate-y-1/2 left-3 text-neutral-dark/50" />
            <input
              type="password"
              name="password"
              placeholder="Senha"
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full pl-10 p-3 border border-neutral-DEFAULT rounded-lg"
            />
          </div>
          {!isLogin && (
            <div>
              <label className="block text-neutral-dark/80 mb-2">Eu sou:</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 p-3 border rounded-lg flex-1 cursor-pointer">
                  <input type="radio" name="role" value="person" checked={formData.role === 'person'} onChange={handleChange} className="form-radio text-primary" />
                  <FaUserTie /> Pessoa
                </label>
                <label className="flex items-center gap-2 p-3 border rounded-lg flex-1 cursor-pointer">
                  <input type="radio" name="role" value="company" checked={formData.role === 'company'} onChange={handleChange} className="form-radio text-primary" />
                  <FaBuilding /> Empresa
                </label>
              </div>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white p-3 rounded-lg font-semibold hover:bg-primary/90 disabled:bg-neutral-DEFAULT"
          >
            {loading ? 'Carregando...' : (isLogin ? 'Entrar' : 'Cadastrar')}
          </button>
        </form>
        <p className="text-center mt-6 text-neutral-dark/80">
          {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}
          <button onClick={() => setIsLogin(!isLogin)} className="font-semibold text-primary hover:underline ml-1">
            {isLogin ? 'Cadastre-se' : 'Faça login'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthPage;