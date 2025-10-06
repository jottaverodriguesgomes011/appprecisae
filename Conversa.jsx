import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/solid';

export default function Conversa() {
  const { conversationId } = useParams();

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <Link to="/" className="text-primary hover:underline mb-8 inline-block flex items-center gap-2">
        <ArrowLeftIcon className="h-5 w-5" />
        Voltar
      </Link>
      <div className="bg-white p-8 rounded-xl border border-neutral-DEFAULT/50 shadow-lg">
        <h1 className="text-2xl font-bold text-neutral-dark mb-4">
          Conversa
        </h1>
        <p className="text-neutral-dark/80">ID da Conversa: {conversationId}</p>
        <p className="mt-4 text-neutral-dark/60">Aqui será a sua tela de chat!</p>
      </div>
    </div>
  );
}