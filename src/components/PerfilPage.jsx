import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../contexts/NotificationContext";
import { FaUser, FaEnvelope, FaPen, FaSave, FaTimes } from "react-icons/fa";

const API_URL = import.meta.env.VITE_API_URL || '';

function PerfilPage() {
  const { userId } = useParams();
  const { currentUser, token, updateProfile } = useAuth();
  const { mostrarNotificacao } = useNotification();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);

  const isOwnProfile = !userId || (currentUser && currentUser.id === parseInt(userId));

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      if (isOwnProfile && currentUser) {
        setProfileData(currentUser);
      } else if (userId) {
        // Adiciona esta verificação para não buscar usuários de exemplo
        if (String(userId).startsWith('ex')) {
          mostrarNotificacao("Este é um perfil de exemplo e não pode ser visualizado.", "info");
          navigate("/posts");
          return;
        }
        try {
          const response = await fetch(`${API_URL}/api/users/${userId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!response.ok) throw new Error("Usuário não encontrado.");
          const data = await response.json();
          setProfileData(data);
        } catch (error) {
          mostrarNotificacao(error.message, "error");
          navigate("/posts");
        }
      }
      setLoading(false);
    };

    fetchProfile();
  }, [userId, currentUser, isOwnProfile, token, navigate, mostrarNotificacao]);

  useEffect(() => {
    if (profileData) {
      setName(profileData.name || "");
      setBio(profileData.bio || "");
    }
  }, [profileData]);

  if (loading || !profileData) {
    return <div>Carregando...</div>;
  }

  const handleSave = () => {
    updateProfile({ ...profileData, name, bio });
    setIsEditing(false);
  };

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    profileData.name
  )}&size=128&background=3B82F6&color=fff`;

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl border border-neutral-DEFAULT/50 shadow-lg mt-8">
      <div className="flex flex-col items-center text-center md:flex-row md:text-left md:items-start space-y-4 md:space-y-0 md:space-x-6">
        <img
          className="w-32 h-32 rounded-full shadow-md"
          src={avatarUrl}
          alt="Foto do Perfil"
        />
        <div className="flex-1">
          {isEditing ? (

            <div className="flex items-center gap-2">
              <FaUser className="text-neutral-dark/50" />
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-3xl font-bold text-neutral-dark border-b-2 border-neutral-DEFAULT focus:border-primary outline-none bg-transparent"
              />
            </div>
          ) : (
            <h2 className="text-3xl font-bold text-neutral-dark flex items-center gap-2">
              <FaUser className="text-neutral-dark/50" /> {profileData.name}
            </h2>
          )}
          <p className="text-neutral-dark/80 mt-1 flex items-center gap-2">
            <FaEnvelope className="text-neutral-dark/50" /> {profileData.email}
          </p>
          <div className="mt-4">
            <h3 className="text-lg font-semibold text-neutral-dark mb-2">
              Sobre mim
            </h3>
            {isEditing ? (
              <textarea 
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                className="w-full text-neutral-dark leading-relaxed border-2 border-neutral-DEFAULT rounded-lg p-2 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-shadow"
              />
            ) : (
              <p className="text-neutral-dark/80 leading-relaxed">{profileData.bio || (isOwnProfile ? "Edite seu perfil para adicionar uma bio." : "Nenhuma bio disponível.")}</p>
            )}
          </div>
        </div>
      </div>
      {isOwnProfile && (
        <div className="mt-8 border-t border-neutral-DEFAULT pt-6">
          {isEditing ? (
            <div className="flex gap-4">
              <button
                type="button"
                onClick={handleSave}
                className="w-full flex items-center justify-center gap-2 text-white bg-secondary hover:bg-opacity-90 focus:ring-4 focus:outline-none focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
              >
                <FaSave /> Salvar
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="w-full flex items-center justify-center gap-2 text-white bg-neutral-dark/80 hover:bg-neutral-dark focus:ring-4 focus:outline-none focus:ring-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
              >
                <FaTimes /> Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="w-full flex items-center justify-center gap-2 text-white bg-primary hover:bg-primary-dark focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
            >
              <FaPen /> Editar Perfil
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default PerfilPage;
