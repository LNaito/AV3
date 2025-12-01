import React, { useState, useEffect, useCallback } from "react";
import "../styles/CardSection.css";
import { crudService } from "../../services/crudService";
import axios from 'axios';

interface Aeronave {
  id: string; 
  codigo: string; 
  modelo: string;
  tipo: 'COMERCIAL' | 'MILITAR'; 
  capacidade: number;
  alcance: number;
}

const CardAeronave: React.FC = () => {
  const [aeronaves, setAeronaves] = useState<Aeronave[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [novaAeronave, setNovaAeronave] = useState<Omit<Aeronave, 'id'>>({
    codigo: "",
    modelo: "",
    tipo: "COMERCIAL",
    capacidade: 0,
    alcance: 0,
  });

  const [formAberto, setFormAberto] = useState(false);
  const [aeronaveSendoEditada, setAeronaveSendoEditada] = useState<Aeronave | null>(null);

  const fetchAeronaves = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const response = await crudService.aeronaves.getAll();
      setAeronaves(response.data);
    } catch (error) {
      console.error("Erro ao buscar aeronaves:", error);
      setErro("Não foi possível carregar as aeronaves. Verifique a conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAeronaves();
  }, [fetchAeronaves]);

  const resetForm = () => {
    setNovaAeronave({
      codigo: "",
      modelo: "",
      tipo: "COMERCIAL",
      capacidade: 0,
      alcance: 0,
    });
    setAeronaveSendoEditada(null);
    setFormAberto(false);
  };

  const salvarAeronave = async () => {
    const dadosParaEnvio = aeronaveSendoEditada ? aeronaveSendoEditada : novaAeronave;

    if (!dadosParaEnvio.modelo || !dadosParaEnvio.codigo || dadosParaEnvio.capacidade <= 0 || dadosParaEnvio.alcance <= 0) {
      alert("Preencha todos os campos obrigatórios (Modelo, Código, Capacidade, Alcance)!");
      return;
    }

    try {
      if (aeronaveSendoEditada) {
        // Lógica de Edição (PUT)
        await crudService.aeronaves.update(aeronaveSendoEditada.id, dadosParaEnvio);
        alert(`Aeronave ${aeronaveSendoEditada.codigo} atualizada com sucesso!`);
      } else {
        // Lógica de Criação (POST)
        await crudService.aeronaves.create(dadosParaEnvio);
        alert(`Aeronave ${dadosParaEnvio.codigo} criada com sucesso!`);
      }
      // Recarregar a lista após sucesso
      fetchAeronaves();
      resetForm();
    } catch (error) {
      const message = axios.isAxiosError(error) && error.response?.data?.error 
                      ? error.response.data.error 
                      : "Erro ao salvar aeronave. Verifique o console.";
      alert(message);
      console.error("Erro ao salvar/atualizar:", error);
    }
  };

  const editarAeronave = (aeronave: Aeronave) => {
    setAeronaveSendoEditada(aeronave);
    // Preenche o formulário com os dados da aeronave a ser editada
    setNovaAeronave(aeronave); 
    setFormAberto(true);
  };

  const excluirAeronave = async (id: string, codigo: string) => {
    if (window.confirm(`Tem certeza que deseja excluir a aeronave de código ${codigo}?`)) {
      try {
        await crudService.aeronaves.delete(id);
        alert(`Aeronave ${codigo} excluída com sucesso!`);
        // Recarregar a lista após exclusão
        fetchAeronaves();
      } catch (error) {
        alert("Erro ao excluir aeronave.");
        console.error("Erro ao excluir:", error);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Se estiver editando, atualiza o estado de edição
    if (aeronaveSendoEditada) {
      setAeronaveSendoEditada(prev => prev ? { 
        ...prev, 
        [name]: name === 'capacidade' || name === 'alcance' ? Number(value) : value 
      } as Aeronave : null);
    } else {
      // Se estiver criando, atualiza o estado de novaAeronave
      setNovaAeronave(prev => ({ 
        ...prev, 
        [name]: name === 'capacidade' || name === 'alcance' ? Number(value) : value 
      }) as Omit<Aeronave, 'id'>);
    }
  };

  const dadosForm = aeronaveSendoEditada || novaAeronave;

  return (
    <section className="card-section">
      <div className="card-header">
        <h2>Gerenciar Aeronaves</h2>
        <button onClick={() => {
          setFormAberto(!formAberto);
          if (formAberto) resetForm();
        }}>
          {formAberto ? "Cancelar" : "+ Criar"}
        </button>
      </div>

      {formAberto && (
        <div className="etapa-form">
          {/* Campo Código (Novo no CRUD) */}
          <input
            type="text"
            name="codigo"
            placeholder="Código Único (ex: B737-800)"
            value={dadosForm.codigo}
            onChange={handleChange}
            readOnly={!!aeronaveSendoEditada} 
          />
          {/* Campo Modelo */}
          <input
            type="text"
            name="modelo"
            placeholder="Modelo"
            value={dadosForm.modelo}
            onChange={handleChange}
          />
          {/* Campo Tipo */}
          <select
            name="tipo" 
            value={dadosForm.tipo}
            onChange={handleChange}
          >
            <option value="COMERCIAL">Comercial</option>
            <option value="MILITAR">Militar</option>
          </select>
          {/* Campo Capacidade */}
          <input
            type="number"
            name="capacidade"
            placeholder="Capacidade"
            value={dadosForm.capacidade}
            onChange={handleChange}
          />
          {/* Campo Alcance */}
          <input
            type="number"
            name="alcance"
            placeholder="Alcance (km)"
            value={dadosForm.alcance}
            onChange={handleChange}
          />
          <button onClick={salvarAeronave}>{aeronaveSendoEditada ? 'Atualizar' : 'Salvar'}</button>
        </div>
      )}

      {/* Exibição dos Dados */}
      <div className="card-container">
        {loading && <p>Carregando aeronaves...</p>}
        {erro && <p className="error-message">Erro: {erro}</p>}

        {!loading && !erro && aeronaves.length === 0 ? (
          <p>Nenhuma aeronave cadastrada.</p>
        ) : (
          aeronaves.map((aeronave) => (
            <div key={aeronave.id} className="etapa-card">
              <h3>{aeronave.modelo} ({aeronave.codigo})</h3>
              <p>Tipo: {aeronave.tipo === 'COMERCIAL' ? 'Comercial' : 'Militar'}</p>
              <p>Capacidade: {aeronave.capacidade}</p>
              <p>Alcance: {aeronave.alcance} km</p>
              <div className="botoes-card">
                <button onClick={() => editarAeronave(aeronave)}>Editar</button>
                <button onClick={() => excluirAeronave(aeronave.id, aeronave.codigo)}>Excluir</button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default CardAeronave;