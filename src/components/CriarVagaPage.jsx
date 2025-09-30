import React, { useState, useEffect } from "react";
import { useVaga } from "../contexts/VagaContext";
import Select from 'react-select';
import { useNotification } from "../contexts/NotificationContext";
import { FaBriefcase, FaAlignLeft, FaPlus, FaGlobe, FaCity, FaLandmark, FaMoneyBillWave, FaGift, FaUserTie, FaClock } from "react-icons/fa";

function CriarVagaPage() {
  const { criarVaga } = useVaga();
  const { mostrarNotificacao } = useNotification();
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [salario, setSalario] = useState("");
  const [beneficios, setBeneficios] = useState("");
  const [cargo, setCargo] = useState("");
  const [horario, setHorario] = useState("");
  
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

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
          const countryStates = data.filter((s) => s.country_id === parseInt(selectedCountry));
          setStates(countryStates);
          setCities([]);
          setSelectedState("");
          setSelectedCity("");
        })
        .catch((err) => console.error("Error fetching states:", err));
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (selectedState) {
      fetch("https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/cities.json")
        .then((res) => res.json())
        .then((data) => {
          const stateCities = data.filter((c) => c.state_id === parseInt(selectedState));
          setCities(stateCities);
          setSelectedCity("");
        })
        .catch((err) => console.error("Error fetching cities:", err));
    }
  }, [selectedState]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!titulo || !descricao || !selectedCountry || !selectedState || !selectedCity) {
      mostrarNotificacao("Por favor, preencha todos os campos, incluindo a localização completa.");
      return;
    }
    const countryName = countries.find(c => c.id === parseInt(selectedCountry))?.name;
    const stateName = states.find(s => s.id === parseInt(selectedState))?.name;
    const cityName = cities.find(c => c.id === parseInt(selectedCity))?.name;

    criarVaga({ 
      titulo, 
      descricao, 
      localizacao: `${cityName}, ${stateName}, ${countryName}`,
      country: countryName,
      state: stateName,
      city: cityName,
      salario,
      beneficios,
      cargo,
      horario,
    });
    setTitulo("");
    setDescricao("");
    setSalario("");
    setBeneficios("");
    setCargo("");
    setHorario("");
    setSelectedCountry("");
    setSelectedState("");
    setSelectedCity("");
    mostrarNotificacao("Vaga criada com sucesso!");
  };

  const countryOptions = countries.map(country => ({
    value: country.id,
    label: country.name,
  }));

  const stateOptions = states.map(state => ({
    value: state.id,
    label: state.name,
  }));

  const cityOptions = cities.map(city => ({
    value: city.id,
    label: city.name,
  }));

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto bg-white rounded-xl shadow-lg mt-10 border border-neutral-DEFAULT/50">
      <h2 className="text-3xl font-bold text-neutral-dark mb-8">Criar Nova Vaga</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          <label htmlFor="titulo" className="sr-only">Título</label>
          <FaBriefcase className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
          <input id="titulo" type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título da vaga" className="w-full pl-12 p-3 border border-neutral-DEFAULT rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" />
        </div>
        <div className="relative">
          <label htmlFor="descricao" className="sr-only">Descrição</label>
          <FaAlignLeft className="absolute top-6 -translate-y-1/2 left-4 text-neutral-dark/50" />
          <textarea id="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Descrição da vaga" rows={5} className="w-full pl-12 p-3 border border-neutral-DEFAULT rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <label htmlFor="cargo" className="sr-only">Cargo</label>
            <FaUserTie className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
            <input id="cargo" type="text" value={cargo} onChange={(e) => setCargo(e.target.value)} placeholder="Cargo" className="w-full pl-12 p-3 border border-neutral-DEFAULT rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" />
          </div>
          <div className="relative">
            <label htmlFor="horario" className="sr-only">Horário</label>
            <FaClock className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
            <input id="horario" type="text" value={horario} onChange={(e) => setHorario(e.target.value)} placeholder="Horário de trabalho" className="w-full pl-12 p-3 border border-neutral-DEFAULT rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" />
          </div>
          <div className="relative">
            <label htmlFor="salario" className="sr-only">Salário</label>
            <FaMoneyBillWave className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
            <input id="salario" type="text" value={salario} onChange={(e) => setSalario(e.target.value)} placeholder="Salário (Ex: R$ 2.500,00)" className="w-full pl-12 p-3 border border-neutral-DEFAULT rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" />
          </div>
          <div className="relative">
            <label htmlFor="beneficios" className="sr-only">Benefícios</label>
            <FaGift className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
            <input id="beneficios" type="text" value={beneficios} onChange={(e) => setBeneficios(e.target.value)} placeholder="Benefícios" className="w-full pl-12 p-3 border border-neutral-DEFAULT rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <label htmlFor="country" className="sr-only">País</label>
            <FaGlobe className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
            <Select
              id="country"
              options={countryInput ? countryOptions : []}
              onInputChange={(value) => setCountryInput(value)}
              onChange={(selectedOption) => setSelectedCountry(selectedOption.value)}
              placeholder="Digite para buscar o País"
              noOptionsMessage={() => countryInput ? "Nenhum país encontrado" : "Digite para ver as opções"}
              className="w-full pl-12"
            />
          </div>
          <div className="relative">
            <label htmlFor="state" className="sr-only">Estado</label>
            <FaLandmark className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
           <Select
              id="state"
              options={stateInput ? stateOptions : []}
              onInputChange={(value) => setStateInput(value)}
              onChange={(selectedOption) => setSelectedState(selectedOption.value)}
              placeholder="Digite para buscar o Estado"
              noOptionsMessage={() => stateInput ? "Nenhum estado encontrado" : "Digite para ver as opções"}
              className="w-full pl-12"
              isDisabled={!selectedCountry}
            />
          </div>
          <div className="relative">
            <label htmlFor="city" className="sr-only">Cidade</label>
            <FaCity className="absolute top-1/2 -translate-y-1/2 left-4 text-neutral-dark/50" />
            <Select
              id="city"
              options={cityInput ? cityOptions : []}
              onInputChange={(value) => setCityInput(value)}
              onChange={(selectedOption) => setSelectedCity(selectedOption.value)}
              placeholder="Digite para buscar a Cidade"
              noOptionsMessage={() => cityInput ? "Nenhuma cidade encontrada" : "Digite para ver as opções"}
              className="w-full pl-12"
              isDisabled={!selectedState}
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-3 rounded-lg font-semibold transition-colors shadow-md hover:shadow-lg"
        >
          <FaPlus />
          Criar Vaga
        </button>
      </form>
    </div>
  );
}


export default CriarVagaPage;
