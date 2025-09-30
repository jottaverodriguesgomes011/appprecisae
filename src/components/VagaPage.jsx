import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaArrowLeft, FaMapMarkerAlt, FaMoneyBillWave, FaGift, FaUserTie, FaClock, FaSpinner } from 'react-icons/fa';
import { useVaga } from '../contexts/VagaContext';

function VagaPage() {
  const { vagaId } = useParams();
  const { vagas, loading } = useVaga(); // Busca vagas e estado de loading do contexto

  const vaga = !loading && vagas ? vagas.find((v) => v.id === parseInt(vagaId)) : null;

  if (!vaga) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-neutral-dark">Vaga não encontrada</h2>
        <Link to="/" className="text-primary hover:underline mt-4 inline-block">
          Voltar para a página inicial
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <FaSpinner className="animate-spin text-primary text-4xl" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <Link to="/" className="text-primary hover:underline mb-8 inline-block flex items-center gap-2">
        <FaArrowLeft /> Voltar para as vagas
      </Link>
      <div className="bg-white p-8 rounded-xl border border-neutral-DEFAULT/50 shadow-lg">
        <h1 className="text-4xl font-bold text-primary mb-4">{vaga.titulo}</h1>
        <div className="flex items-center text-lg text-neutral-dark/80 mb-6">
          <FaMapMarkerAlt className="mr-2 text-primary/80" />
          <span>{vaga.localizacao}</span>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-neutral-dark mb-2 flex items-center gap-2"><FaUserTie /> Cargo</h2>
            <p className="text-lg text-neutral-dark/90">{vaga.cargo}</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-neutral-dark mb-2 flex items-center gap-2"><FaClock /> Horário</h2>
            <p className="text-lg text-neutral-dark/90">{vaga.horario}</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-neutral-dark mb-2 flex items-center gap-2"><FaMoneyBillWave /> Salário</h2>
            <p className="text-lg text-neutral-dark/90">{vaga.salario}</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-neutral-dark mb-2 flex items-center gap-2"><FaGift /> Benefícios</h2>
            <p className="text-lg text-neutral-dark/90">{vaga.beneficios}</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-neutral-dark mb-2">Descrição da Vaga</h2>
            <p className="text-lg text-neutral-dark/90 whitespace-pre-wrap">{vaga.descricao}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VagaPage;
