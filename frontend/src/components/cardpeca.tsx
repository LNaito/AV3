import React, { useEffect, useState, useCallback } from "react";
import "../styles/CardSection.css";
import { crudService } from "../../services/crudService"; 
import axios from "axios";

export enum TipoPeca {
  NACIONAL = "NACIONAL",
  IMPORTADA = "IMPORTADA",
}

export enum StatusPeca {
  EM_PRODUCAO = "EM_PRODUCAO",
  EM_TRANSPORTE = "EM_TRANSPORTE",
  PRONTA = "PRONTA",
}

interface PecaData {
  id: string; 
  nome: string; 
  tipo: TipoPeca; 
  fornecedor: string | null; 
  status: StatusPeca;
  aeronaveId: string | null;
}

const CardPeca: React.FC = () => {
  const [pecas, setPecas] = useState<PecaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [formAberto, setFormAberto] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [form, setForm] = useState<Omit<PecaData, 'id'>>({
    nome: "",
    tipo: TipoPeca.NACIONAL,
    fornecedor: null,
    status: StatusPeca.EM_PRODUCAO,
    aeronaveId: null,
  });

  // --- Funções de API ---

  const fetchPecas = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const response = await crudService.pecas.getAll();
      setPecas(response.data as PecaData[]);
    } catch (error) {
      console.error("Erro ao buscar peças:", error);
      setErro("Não foi possível carregar as peças. Verifique a conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPecas();
  }, [fetchPecas]);

  // --- Funções de Formulário ---

  const resetForm = () => {
    setForm({
      nome: "",
      tipo: TipoPeca.NACIONAL,
      fornecedor: null,
      status: StatusPeca.EM_PRODUCAO,
      aeronaveId: null,
    });
    setEditId(null);
    setFormAberto(false);
  };

  const abrirNovo = () => {
    resetForm();
    setFormAberto(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Tratamento para valores que podem ser nulos (fornecedor e aeronaveId)
    let finalValue: string | TipoPeca | StatusPeca | null = value.trim() === "" ? null : value;

    if (name === 'tipo') {
        finalValue = finalValue as TipoPeca;
    } else if (name === 'status') {
        finalValue = finalValue as StatusPeca;
    }

    setForm(prev => ({ 
      ...prev, 
      [name]: finalValue 
    }));
  };


  const salvar = async () => {
    // Apenas nome é obrigatório (fornecedor é String? no Prisma)
    if (!form.nome.trim()) {
      alert("O nome da peça é obrigatório!");
      return;
    }

    try {
      const dadosParaEnvio = { 
        ...form,
        // Garante que se o fornecedor for uma string vazia (input), ele vai como null
        fornecedor: form.fornecedor || null,
        aeronaveId: form.aeronaveId || null,
      };
      
      if (editId) {
        // Lógica de Edição (PUT)
        await crudService.pecas.update(editId, dadosParaEnvio);
        alert(`Peça ${dadosParaEnvio.nome} atualizada!`);
      } else {
        // Lógica de Criação (POST)
        await crudService.pecas.create(dadosParaEnvio);
        alert(`Peça ${dadosParaEnvio.nome} criada!`);
      }
      fetchPecas();
      resetForm();
    } catch (error) {
      const message = axios.isAxiosError(error) && error.response?.data?.error 
                      ? error.response.data.error 
                      : "Erro ao salvar peça. Verifique o console.";
      alert(message);
      console.error("Erro ao salvar/atualizar peça:", error);
    }
  };

  const editar = (id: string) => {
    const p = pecas.find((x) => x.id === id);
    if (!p) return;
    
    // Carrega os dados, tratando null para string vazia no input para edição
    setForm({ 
        nome: p.nome,
        tipo: p.tipo,
        fornecedor: p.fornecedor || "",
        status: p.status,
        aeronaveId: p.aeronaveId || "",
    });
    setEditId(id);
    setFormAberto(true);
  };

  const excluir = async (id: string, nome: string) => {
    if (!window.confirm(`Confirma exclusão da peça "${nome}"?`)) return;
    try {
        await crudService.pecas.delete(id);
        alert(`Peça ${nome} excluída!`);
        fetchPecas();
    } catch (error) {
        alert("Erro ao excluir peça.");
        console.error("Erro ao excluir:", error);
    }
  };

  // Objeto para bind do formulário
  const dadosForm = form;

  return (
    <section className="card-section">
      <div className="card-header">
        <h2>Gerenciar Peças</h2>
        <button className="botao-criar" onClick={abrirNovo}>
          + Criar
        </button>
      </div>

      {formAberto && (
        <div className="etapa-form">
          <input
            name="nome"
            placeholder="Nome da peça (Obrigatório)"
            value={dadosForm.nome}
            onChange={handleChange}
          />
          <select
            name="tipo"
            value={dadosForm.tipo}
            onChange={handleChange}
          >
            <option value={TipoPeca.NACIONAL}>Nacional</option>
            <option value={TipoPeca.IMPORTADA}>Importada</option>
          </select>
          <input
            name="fornecedor"
            placeholder="Fornecedor (Opcional)"
            value={dadosForm.fornecedor || ""} // Trata null para string vazia
            onChange={handleChange}
          />
          <select
            name="status"
            value={dadosForm.status}
            onChange={handleChange}
          >
            <option value={StatusPeca.EM_PRODUCAO}>Em Produção</option>
            <option value={StatusPeca.EM_TRANSPORTE}>Em Transporte</option>
            <option value={StatusPeca.PRONTA}>Pronta</option>
          </select>
           <input
            name="aeronaveId"
            placeholder="ID da Aeronave (Opcional)"
            value={dadosForm.aeronaveId || ""} // Trata null para string vazia
            onChange={handleChange}
          />
          <button className="botao-criar" onClick={salvar}>
            {editId ? "Salvar alterações" : "Salvar"}
          </button>
        </div>
      )}

      <div className="card-container">
        {loading && <p>Carregando peças...</p>}
        {erro && <p className="error-message">Erro: {erro}</p>}

        {!loading && !erro && pecas.length === 0 ? (
          <p className="sem-etapas">Nenhuma peça cadastrada.</p>
        ) : (
          pecas.map((p) => (
            <div key={p.id} className="etapa-card">
              <h3>{p.nome}</h3>
              <p>Tipo: {p.tipo.replace('_', ' ').toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</p>
              <p>Fornecedor: {p.fornecedor || "N/A"}</p>
              <p>Status: {p.status.replace('_', ' ').toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</p>
              <p>Aeronave ID: {p.aeronaveId || "Não Atribuída"}</p>
              <div className="botoes-card">
                <button onClick={() => editar(p.id)}>Editar</button>
                <button onClick={() => excluir(p.id, p.nome)}>Excluir</button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default CardPeca;