import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNotification } from './NotificationContext';
import { useAuth, API_URL as AUTH_API_URL } from './AuthContext';

const VagaContext = createContext();

export function VagaProvider({ children }) {
  const { mostrarNotificacao } = useNotification();
  const { currentUser, token } = useAuth();
  const [vagas, setVagas] = useState([]);
  const [loading, setLoading] = useState(true);
  // Use a relative path for the API URL so nginx can proxy it.
  const API_URL = '/api';

  useEffect(() => {
    async function fetchVagas() {
      try {
        const response = await fetch(`${API_URL}/vagas`);
        const data = await response.json();
        if (response.ok) {
          setVagas(data);
        }
      } catch (error) {
        console.error("Falha ao buscar vagas:", error);
        mostrarNotificacao("Não foi possível carregar as vagas.");
      } finally {
        setLoading(false);
      }
    }
    fetchVagas();
  }, [mostrarNotificacao]);

  const [applications, setApplications] = useState(() => {
    const savedApplications = localStorage.getItem("applications");
    return savedApplications ? JSON.parse(savedApplications) : [];
  });

  useEffect(() => {
    localStorage.setItem("applications", JSON.stringify(applications));
  }, [applications]);

  const criarVaga = async (novaVaga) => {
    try {
      const response = await fetch(`${API_URL}/vagas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(novaVaga),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha ao criar vaga.");
      
      setVagas(vagasAnteriores => [data, ...vagasAnteriores]);
      mostrarNotificacao("Vaga criada com sucesso!");
      return true;
    } catch (error) {
      mostrarNotificacao(error.message);
      return false;
    }
  };

  const deleteVaga = async (vagaId) => {
    try {
      const response = await fetch(`${API_URL}/vagas/${vagaId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Falha ao apagar vaga.");
      }
      setVagas(prevVagas => prevVagas.filter(vaga => vaga.id !== vagaId));
      mostrarNotificacao("Vaga apagada com sucesso!");
    } catch (error) {
      mostrarNotificacao(error.message);
    }
  };

  const apply = (vagaId) => {
    if (!currentUser) {
      mostrarNotificacao("Você precisa estar logado para se candidatar.");
      return;
    }
    const newApplication = { userId: currentUser.id, vagaId: vagaId, id: Date.now() };
    setApplications((prevApplications) => [...prevApplications, newApplication]);
    mostrarNotificacao("Candidatura enviada com sucesso!");
  };

  const value = { vagas, loading, applications, criarVaga, deleteVaga, apply };

  return <VagaContext.Provider value={value}>{children}</VagaContext.Provider>;
}

export function useVaga() {
  return useContext(VagaContext);
}
