import React, { useState, useEffect, useCallback } from "react";
import "../styles/CardSection.css";
import { crudService } from "../../services/crudService"; 
import axios from 'axios';

export enum StatusEtapa {
  PENDENTE = "PENDENTE",
  ANDAMENTO = "ANDAMENTO",
}

interface EtapaData {
  id: string; 
  nome: string;
  prazo: string; 
  status: StatusEtapa;
  aeronaveId: string; 
}

const CardEtapa: React.FC = () => {
  const [aeronaveSelecionadaId, setAeronaveSelecionadaId] = useState<string>("aeronave-uuid-exemplo"); 
  
  const [etapas, setEtapas] = useState<EtapaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [novaEtapa, setNovaEtapa] = useState<Omit<EtapaData, 'id'>>({
    nome: "",
    prazo: "",
    status: StatusEtapa.PENDENTE,
    aeronaveId: aeronaveSelecionadaId, 
  });
  
  const [formAberto, setFormAberto] = useState(false);
  const [etapaSendoEditada, setEtapaSendoEditada] = useState<EtapaData | null>(null);
  const fetchEtapas = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const response = await crudService.etapas.getAll(); 
      const etapasFiltradas = response.data.filter((e: EtapaData) => e.aeronaveId === aeronaveSelecionadaId);

      setEtapas(response.data); 
    } catch (error) {
      console.error("Erro ao buscar etapas:", error);
      setErro("Não foi possível carregar as etapas. Verifique a conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  }, [aeronaveSelecionadaId]); 

  useEffect(() => {
    fetchEtapas();
  }, [fetchEtapas]);

  // --- Funções de Formulário ---

  const resetForm = () => {
    setNovaEtapa({
      nome: "",
      prazo: "",
      status: StatusEtapa.PENDENTE,
      aeronaveId: aeronaveSelecionadaId, 
    });
    setEtapaSendoEditada(null);
    setFormAberto(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    const newValue = name === 'status' ? value as StatusEtapa : value;

    if (etapaSendoEditada) {
      setEtapaSendoEditada(prev => prev ? { ...prev, [name]: newValue } : null);
    } else {
      setNovaEtapa(prev => ({ ...prev, [name]: newValue }));
    }
  };

  const salvarEtapa = async () => {
    const dadosParaEnvio = etapaSendoEditada ? etapaSendoEditada : novaEtapa;
    
    if (!dadosParaEnvio.nome || !dadosParaEnvio.prazo || !dadosParaEnvio.aeronaveId) {
      alert("Preencha todos os campos obrigatórios e selecione a Aeronave!");
      return;
    }

    try {
      if (etapaSendoEditada) {
        // Lógica de Edição (PUT)
        await crudService.etapas.update(etapaSendoEditada.id, dadosParaEnvio);
        alert(`Etapa ${etapaSendoEditada.nome} atualizada!`);
      } else {
        // Lógica de Criação (POST)
        await crudService.etapas.create(dadosParaEnvio);
        alert(`Etapa ${dadosParaEnvio.nome} criada!`);
      }
      fetchEtapas();
      resetForm();
    } catch (error) {
      const message = axios.isAxiosError(error) && error.response?.data?.error 
                      ? error.response.data.error 
                      : "Erro ao salvar etapa. Verifique o console.";
      alert(message);
      console.error("Erro ao salvar/atualizar etapa:", error);
    }
  };

  const editarEtapa = (etapa: EtapaData) => {
    setEtapaSendoEditada(etapa);
    setNovaEtapa(etapa); 
    setFormAberto(true);
  };

  const excluirEtapa = async (id: string, nome: string) => {
    if (window.confirm(`Tem certeza que deseja excluir a etapa "${nome}"?`)) {
      try {
        await crudService.etapas.delete(id);
        alert(`Etapa ${nome} excluída!`);
        fetchEtapas();
      } catch (error) {
        alert("Erro ao excluir etapa.");
        console.error("Erro ao excluir:", error);
      }
    }
  };

  const dadosForm = etapaSendoEditada || novaEtapa;

  return (
    <section className="card-section">
      <div className="card-header">
        <h2>Gerenciar Etapas</h2>
        <button className="botao-criar" onClick={() => {
          setFormAberto(!formAberto);
          if (formAberto) resetForm(); 
        }}>
          {formAberto ? "Cancelar" : "+ Criar"}
        </button>
      </div>

      {formAberto && (
        <div className="etapa-form">
          
          {/* Campo Nome */}
          <input
            type="text"
            name="nome"
            placeholder="Nome da Etapa"
            value={dadosForm.nome}
            onChange={handleChange}
          />
          
          {/* Campo Prazo (Usando input type="date" é melhor) */}
          <input
            type="date" 
            name="prazo"
            placeholder="Prazo"
            value={dadosForm.prazo} 
            onChange={handleChange}
          />
          
          {/* Campo Status */}
          <select
            name="status"
            value={dadosForm.status}
            onChange={handleChange}
          >
            <option value={StatusEtapa.PENDENTE}>Pendente</option>
            <option value={StatusEtapa.ANDAMENTO}>Em Andamento</option>
          </select>
          
          {/* Campo Aeronave ID (Pode ser um select em vez de input em produção) */}
           <input
            type="text"
            name="aeronaveId"
            placeholder="ID da Aeronave (Exemplo)"
            value={dadosForm.aeronaveId}
            onChange={handleChange}
            readOnly={!!etapaSendoEditada}
            style={{ backgroundColor: '#eee' }}
          />

          <button className="botao-criar" onClick={salvarEtapa}>
            {etapaSendoEditada ? 'Atualizar' : 'Salvar'}
          </button>
        </div>
      )}

      <div className="card-container">
        {loading && <p>Carregando etapas...</p>}
        {erro && <p className="error-message">Erro: {erro}</p>}

        {!loading && !erro && etapas.length === 0 ? (
          <p className="sem-etapas">Nenhuma etapa cadastrada.</p>
        ) : (
          etapas.map((etapa) => (
            <div key={etapa.id} className="etapa-card">
              <h3>{etapa.nome}</h3>
              <p>Prazo: {etapa.prazo}</p>
              {/* Exibe o status de forma mais amigável */}
              <p>Status: {etapa.status === StatusEtapa.PENDENTE ? 'Pendente' : 'Em Andamento'}</p>
              <p>Aeronave ID: {etapa.aeronaveId}</p>
              <div className="botoes-card">
                <button onClick={() => editarEtapa(etapa)}>Editar</button>
                <button onClick={() => excluirEtapa(etapa.id, etapa.nome)}>Excluir</button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default CardEtapa;