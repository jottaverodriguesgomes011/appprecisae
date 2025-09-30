import React, { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { FaTrash, FaMapMarkerAlt, FaBriefcase, FaSearch, FaUsers, FaPaperPlane, FaGlobe, FaCity, FaLandmark, FaPlus } from "react-icons/fa";
import Select from "react-select";
import { useVaga } from "../contexts/VagaContext";
import { useNotification } from "../contexts/NotificationContext";
import { useAuth } from "../contexts/AuthContext";

// Dados de exemplo para demonstração
const exampleVagas = [
  {
    id: 'ex-vaga-1',
    creatorId: 'ex-company-1',
    titulo: 'Desenvolvedor(a) React Pleno',
    descricao: 'Buscamos um(a) dev React com experiência para se juntar à nossa equipe inovadora, trabalhando em projetos desafiadores com as tecnologias mais recentes do mercado.',
    localizacao: 'Remoto',
    salario: 'R$ 5.500,00',
    beneficios: 'Plano de Saúde, Vale Refeição, Horário Flexível',
    cargo: 'Desenvolvedor Pleno',
    horario: 'Tempo integral',
    country: 'Brasil',
    state: 'Qualquer',
    city: 'Qualquer',
  },
  {
    id: 'ex-vaga-2',
    creatorId: 'ex-company-2',
    titulo: 'Engenheiro(a) de Backend Node.js Sênior',
    descricao: 'Procuramos um(a) engenheiro(a) de backend sênior com forte conhecimento em Node.js, PostgreSQL e arquitetura de microsserviços para liderar o desenvolvimento de nossa nova plataforma.',
    localizacao: 'Híbrido - São Paulo, SP',
    salario: 'R$ 9.500,00',
    beneficios: 'Plano de Saúde Completo, Bônus Anual, Stock Options',
    cargo: 'Engenheiro Sênior',
    horario: 'Tempo integral',
    country: 'Brasil',
    state: 'São Paulo',
    city: 'São Paulo',
  },
  {
    id: 'ex-vaga-3',
    creatorId: 'ex-company-1',
    titulo: 'Estágio em UX/UI Design',
    descricao: 'Oportunidade para estudantes de Design que desejam aprender e crescer na área de User Experience e User Interface, participando de projetos reais e impactantes.',
    localizacao: 'Remoto',
    salario: 'R$ 1.500,00',
    beneficios: 'Bolsa Auxílio, Vale Refeição, Acesso a Cursos',
    cargo: 'Estagiário',
    horario: 'Meio período',
    country: 'Brasil',
    state: 'Qualquer',
    city: 'Qualquer',
  },
];

function HomePage() {
  const { apply, vagas, applications, deleteVaga } = useVaga();
  const { currentUser } = useAuth();
  const { mostrarNotificacao } = useNotification();
  const [searchTerm, setSearchTerm] = useState("");
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);

  const [countryInput, setCountryInput] = useState("");
  const [stateInput, setStateInput] = useState("");
  const [cityInput, setCityInput] = useState("");

  useEffect(() => {
    fetch("https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/countries.json")
      .then((res) => res.json())
      .then((data) => setCountries(data))
      .catch((err) => console.error("Error fetching countries:", err));
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      fetch("https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/states.json")
        .then((res) => res.json())
        .then((data) => {
          const countryStates = data.filter((s) => s.country_name === selectedCountry.value);
          setStates(countryStates);
          setCities([]);
          setSelectedState(null);
          setSelectedCity(null);
        })
        .catch((err) => console.error("Error fetching states:", err));
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (selectedState) {
      fetch("https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/cities.json")
        .then((res) => res.json())
        .then((data) => {
          const stateCities = data.filter((c) => c.state_name === selectedState.value);
          setCities(stateCities);
          setSelectedCity(null);
        })
        .catch((err) => console.error("Error fetching cities:", err));
    }
  }, [selectedState]);

  const vagasParaExibir = vagas && vagas.length > 0 ? vagas : exampleVagas;

  const filteredVagas = (vagasParaExibir || []).filter((vaga) => {
    const searchTermMatch = 
      vaga.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vaga.descricao.toLowerCase().includes(searchTerm.toLowerCase());

    const countryMatch = !selectedCountry || vaga.country === selectedCountry.value;
    const stateMatch = !selectedState || vaga.state === selectedState.value;
    const cityMatch = !selectedCity || vaga.city === selectedCity.value;

    return searchTermMatch && countryMatch && stateMatch && cityMatch;
  });

  const hasApplied = (vagaId) => {
    if (!currentUser) return false;
    return applications.some((app) => app.vagaId === vagaId && app.userId === currentUser.id);
  };

  const handleApplyClick = (vagaId) => {
    if (String(vagaId).startsWith('ex-')) {
      mostrarNotificacao('Esta é uma vaga de exemplo. A funcionalidade de candidatura está desabilitada.', 'info');
      return;
    }
    apply(vagaId);
  };

  // TODO: Esta função precisa ser refeita. A informação dos candidatos
  // agora deve vir da API, e não de uma lista local de usuários.
  const getApplicants = (vagaId) => {
    const appsForVaga = applications.filter((app) => app.vagaId === vagaId);
    // Retorna apenas a contagem por enquanto, pois não temos os dados dos usuários.
    return { count: appsForVaga.length, list: [] };
  };

  const countryOptions = countries.map(country => ({
    value: country.name,
    label: country.name,
  }));

  const stateOptions = states.map(state => ({
    value: state.name,
    label: state.name,
  }));

  const cityOptions = cities.map(city => ({
    value: city.name,
    label: city.name,
  }));

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-neutral-dark mb-2">Encontre a vaga ideal</h1>
        <p className="text-lg text-neutral-dark/80">Explore as oportunidades abaixo.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-8 items-end">
        <div className="relative md:col-span-4">
          <FaSearch className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
          <input
            type="text"
            placeholder="Buscar por título ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 p-3 border border-neutral-DEFAULT rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-shadow"
          />
        </div>

        <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <FaGlobe className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
            <Select
              options={countryInput ? countryOptions : []}
              value={selectedCountry}
              onInputChange={(value) => setCountryInput(value)}
              onChange={setSelectedCountry}
              placeholder="Busque por País"
              noOptionsMessage={() => countryInput ? "Nenhum país encontrado" : "Digite para ver as opções"}
              isClearable
              className="w-full pl-10"
            />
          </div>
          <div className="relative">
            <FaLandmark className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
            <Select
              options={stateInput ? stateOptions : []}
              value={selectedState}
              onInputChange={(value) => setStateInput(value)}
              onChange={setSelectedState}
              placeholder="Busque por Estado"
              noOptionsMessage={() => stateInput ? "Nenhum estado encontrado" : "Digite para ver as opções"}
              isClearable
              isDisabled={!selectedCountry}
              className="w-full pl-10"
            />
          </div>
          <div className="relative">
            <FaCity className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
            <Select
              options={cityInput ? cityOptions : []}
              value={selectedCity}
              onInputChange={(value) => setCityInput(value)}
              onChange={setSelectedCity}
              placeholder="Busque por Cidade"
              noOptionsMessage={() => cityInput ? "Nenhuma cidade encontrada" : "Digite para ver as opções"}
              isClearable
              isDisabled={!selectedState}
              className="w-full pl-10"
            />
          </div>
        </div>
        {currentUser && (
          <NavLink 
            to="/criar-vaga"
            className="md:col-span-2 bg-primary hover:bg-primary-dark text-white h-12 rounded-lg font-medium flex items-center justify-center gap-2 transition-all duration-300 text-center shadow-md hover:shadow-lg transform hover:scale-105"
          >
            <FaPlus /> Criar Vaga
          </NavLink>
        )}
      </div>

      <div className="space-y-6">
        {filteredVagas.length > 0 ? (
          filteredVagas.map((vaga) => {
            const { count: applicantsCount } = getApplicants(vaga.id);
            return (
              <div
                key={vaga.id}
                className="bg-white p-6 rounded-xl border border-neutral-DEFAULT/50 shadow-lg hover:shadow-xl transition-shadow duration-300"
              >
                <div className="flex justify-between items-start">
                  <Link to={`/vaga/${vaga.id}`} className="flex-grow">
                    <h2 className="text-2xl font-bold text-primary hover:underline">
                      {vaga.titulo}
                    </h2>
                    <p className="text-neutral-dark mt-2 text-lg">{vaga.descricao}</p>
                    <div className="flex items-center text-md text-neutral-dark/80 mt-4">
                      <FaMapMarkerAlt className="mr-2 text-primary/80" />
                      <span>{vaga.localizacao}</span>
                    </div>
                  </Link>
                  <div className="flex-shrink-0 ml-4">
                    {currentUser && currentUser.id === vaga.creatorId ? (
                      <button
                        onClick={() => deleteVaga(vaga.id)}
                        className="p-2 rounded-full text-red-500 hover:text-red-700 hover:bg-red-100 transition-all duration-300 transform hover:scale-110"
                        aria-label={`Apagar vaga ${vaga.titulo}`}
                      >
                        <FaTrash size={24} />
                      </button>
                    ) : currentUser && (
                      <button
                        onClick={() => handleApplyClick(vaga.id)}
                        disabled={hasApplied(vaga.id)}
                        className="bg-primary disabled:bg-neutral-DEFAULT text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all duration-300 shadow-md hover:shadow-lg disabled:cursor-not-allowed transform hover:scale-105"
                      >
                        <FaPaperPlane /> {hasApplied(vaga.id) ? "Inscrito" : "Me candidatar"}
                      </button>
                    )}
                  </div>
                </div>

                {currentUser && vaga.creatorId === currentUser.id && applicantsCount > 0 && (
                  <div className="mt-6 border-t border-neutral-DEFAULT pt-4">
                    <h3 className="text-lg font-semibold text-neutral-dark flex items-center gap-2">
                      <FaUsers /> Candidatos ({applicantsCount})
                    </h3>
                    <ul className="mt-2 space-y-2">
                      {/* {applicantsList.map((applicant) => (
                        <li key={applicant.id} className="text-neutral-dark/90">
                          - {applicant.name} ({applicant.email})
                        </li>
                      ))} */}
                    </ul>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-16 px-8 bg-white rounded-xl border border-neutral-DEFAULT/50 shadow-lg">
            <FaBriefcase className="mx-auto text-5xl text-primary/50 mb-4" />
            <h2 className="text-2xl font-bold text-neutral-dark">Nenhuma vaga encontrada</h2>
            <p className="text-neutral-dark/80 mt-2">
              Tente uma busca ou filtros diferentes!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
