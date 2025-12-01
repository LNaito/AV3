import React, { useEffect, useState, useCallback } from "react";
import "../styles/CardSection.css";
import { crudService } from "../../services/crudService"; 
import axios from "axios";

export enum TipoTeste {
  ELETRICO = "ELETRICO",
  HIDRAULICO = "HIDRAULICO",
  AERODINAMICO = "AERODINAMICO",
}

interface TesteData {
  id: string; 
  nome: string;
  descricao: string;
  tipo: TipoTeste;
  aeronaveId: string | null; 
}

const CardTeste: React.FC = () => {
  const [testes, setTestes] = useState<TesteData[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [formAberto, setFormAberto] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [form, setForm] = useState<Omit<TesteData, 'id'>>({
    nome: "",
    descricao: "",
    tipo: TipoTeste.ELETRICO,
    aeronaveId: null,
  });

  // --- Funções de API ---

  // 1. Busca Testes
  const fetchTestes = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const response = await crudService.testes.getAll();
      setTestes(response.data as TesteData[]);
    } catch (error) {
      console.error("Erro ao buscar testes:", error);
      setErro("Não foi possível carregar os testes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTestes();
  }, [fetchTestes]);

  // --- Funções de Formulário ---

  const resetForm = () => {
    setForm({
      nome: "",
      descricao: "",
      tipo: TipoTeste.ELETRICO,
      aeronaveId: null,
    });
    setEditId(null);
    setFormAberto(false);
  };

  const abrirNovo = () => {
    resetForm();
    setFormAberto(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    let finalValue: string | TipoTeste | null = value.trim() === "" ? null : value;

    if (name === 'tipo') {
        finalValue = finalValue as TipoTeste;
    }

    setForm(prev => ({ 
      ...prev, 
      [name]: finalValue 
    }));
  };

  // 🔹 Salvar (novo ou edição)
  const salvar = async () => {
    // Validação básica
    if (!form.nome.trim() || !form.descricao.trim()) {
      alert("O nome e a descrição do teste são obrigatórios!");
      return;
    }

    try {
      const dadosParaEnvio = { 
        ...form,
        // Garante que se a aeronaveId for uma string vazia (input), ela vai como null
        aeronaveId: form.aeronaveId || null,
      };
      
      if (editId) {
        // Lógica de Edição (PUT)
        await crudService.testes.update(editId, dadosParaEnvio);
        alert(`Teste "${dadosParaEnvio.nome}" atualizado!`);
      } else {
        // Lógica de Criação (POST)
        await crudService.testes.create(dadosParaEnvio);
        alert(`Teste "${dadosParaEnvio.nome}" criado!`);
      }
      fetchTestes();
      resetForm();
    } catch (error) {
      const message = axios.isAxiosError(error) && error.response?.data?.error 
                      ? error.response.data.error 
                      : "Erro ao salvar teste. Verifique o console.";
      alert(message);
      console.error("Erro ao salvar/atualizar teste:", error);
    }
  };

  // 🔹 Editar
  const editar = (id: string) => {
    const t = testes.find((x) => x.id === id);
    if (!t) return;
    
    // Carrega os dados, tratando null para string vazia no input para edição
    setForm({ 
        nome: t.nome,
        descricao: t.descricao,
        tipo: t.tipo,
        aeronaveId: t.aeronaveId || "", // Trata null para string vazia
    });
    setEditId(id);
    setFormAberto(true);
  };

  // 🔹 Excluir
  const excluir = async (id: string, nome: string) => {
    if (!window.confirm(`Confirma exclusão do teste "${nome}"?`)) return;
    try {
        await crudService.testes.delete(id);
        alert(`Teste "${nome}" excluído!`);
        fetchTestes();
    } catch (error) {
        alert("Erro ao excluir teste.");
        console.error("Erro ao excluir:", error);
    }
  };

  const dadosForm = form;

  // --- RENDER ---
  return (
    <section className="card-section">
      <div className="card-header">
        <h2>Gerenciar Testes</h2>
        <button className="botao-criar" onClick={abrirNovo}>
          + Criar
        </button>
      </div>

      {formAberto && (
        <div className="etapa-form">
          <input
            name="nome"
            placeholder="Nome do Teste (Obrigatório)"
            value={dadosForm.nome}
            onChange={handleChange}
          />
          <input
            name="descricao"
            placeholder="Descrição do Teste (Obrigatório)"
            value={dadosForm.descricao}
            onChange={handleChange}
          />
          <select
            name="tipo"
            value={dadosForm.tipo}
            onChange={handleChange}
          >
            <option value={TipoTeste.ELETRICO}>Elétrico</option>
            <option value={TipoTeste.HIDRAULICO}>Hidráulico</option>
            <option value={TipoTeste.AERODINAMICO}>Aerodinâmico</option>
          </select>
           <input
            name="aeronaveId"
            placeholder="ID da Aeronave (Opcional)"
            value={dadosForm.aeronaveId || ""} // Trata null para string vazia
            onChange={handleChange}
          />
          <button className="botao-criar" onClick={salvar}>
            {editId ? "Salvar alterações" : "Salvar Teste"}
          </button>
        </div>
      )}

      <div className="card-container">
        {loading && <p>Carregando testes...</p>}
        {erro && <p className="error-message">Erro: {erro}</p>}

        {!loading && !erro && testes.length === 0 ? (
          <p className="sem-etapas">Nenhum teste cadastrado.</p>
        ) : (
          testes.map((t) => (
            <div key={t.id} className="etapa-card">
              <h3>{t.nome}</h3>
              <p>Tipo: {t.tipo.toLowerCase().replace('_', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</p>
              <p style={{marginTop: '5px', fontStyle: 'italic'}}>
                  {t.descricao.length > 100 ? t.descricao.substring(0, 100) + '...' : t.descricao}
              </p>
              <p>Aeronave ID: {t.aeronaveId || "Não Atribuída"}</p>
              <div className="botoes-card">
                <button onClick={() => editar(t.id)}>Editar</button>
                <button onClick={() => excluir(t.id, t.nome)}>Excluir</button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default CardTeste;