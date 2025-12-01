import React, { useEffect, useState, useCallback } from "react";
import "../styles/CardSection.css"; 
import { crudService } from "../../services/crudService"; 
import axios from "axios";

export enum NivelPermissao {
  ADMINISTRADOR = "ADMINISTRADOR",
  OPERADOR = "OPERADOR",
  ENGENHEIRO = "ENGENHEIRO",
}

interface FuncionarioData {
  id: string;
  nome: string;
  senha?: string;
  telefone: string;
  endereco: string;
  usuario: string;
  nivelPermissao: NivelPermissao;

}
interface FuncionarioForm extends Omit<FuncionarioData, 'id'> {
  id: string;
  senha: string; 
}


const CardFuncionario: React.FC = () => {
  const [funcionarios, setFuncionarios] = useState<FuncionarioData[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [formAberto, setFormAberto] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [form, setForm] = useState<FuncionarioForm>({
    id: "",
    nome: "",
    telefone: "",
    endereco: "",
    usuario: "",
    senha: "", 
    nivelPermissao: NivelPermissao.ENGENHEIRO,
  });

  // --- Funções de API ---

  const fetchFuncionarios = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const response = await crudService.funcionarios.getAll();
      setFuncionarios(response.data as FuncionarioData[]);
    } catch (error) {
      console.error("Erro ao buscar funcionários:", error);
      setErro("Não foi possível carregar os funcionários.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFuncionarios();
  }, [fetchFuncionarios]);

  // --- Funções de Formulário ---
  
  const resetForm = () => {
    setForm({
      id: "",
      nome: "",
      telefone: "",
      endereco: "",
      usuario: "",
      senha: "",
      nivelPermissao: NivelPermissao.ENGENHEIRO,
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
    const isPermissao = name === 'nivelPermissao';

    setForm(prev => ({ 
      ...prev, 
      [name]: isPermissao ? value as NivelPermissao : value 
    }));
  };

// Salvar
  const salvar = async () => {
    if (!form.nome || !form.telefone || !form.endereco || !form.usuario || !form.senha) {
      alert("Preencha todos os campos, incluindo a senha, antes de salvar!");
      return;
    }
    
    const dadosParaEnvio = form; 

    try {
      if (editId) {
        // Lógica de Edição (PUT)
        await crudService.funcionarios.update(editId, dadosParaEnvio);
        alert(`Funcionário ${dadosParaEnvio.nome} atualizado!`);
      } else {
        // Lógica de Criação (POST)
        await crudService.funcionarios.create(dadosParaEnvio);
        alert(`Funcionário ${dadosParaEnvio.nome} criado!`);
      }
      // Recarregar lista
      fetchFuncionarios();
      resetForm();
    } catch (error) {
      const message = axios.isAxiosError(error) && error.response?.data?.error 
                      ? error.response.data.error 
                      : "Erro ao salvar funcionário. Verifique o console.";
      alert(message);
      console.error("Erro ao salvar/atualizar funcionário:", error);
    }
  };

  //  Editar
  const editar = (id: string) => {
    const f = funcionarios.find((x) => x.id === id);
    if (!f) return;
    
    setForm({ ...f, id: f.id, senha: "" }); 
    setEditId(id);
    setFormAberto(true);
  };

  //  Excluir
  const excluir = async (id: string, nome: string) => {
    if (!window.confirm(`Deseja realmente excluir o funcionário ${nome}?`)) return;
    try {
        await crudService.funcionarios.delete(id);
        alert(`Funcionário ${nome} excluído!`);
        fetchFuncionarios();
    } catch (error) {
        alert("Erro ao excluir funcionário.");
        console.error("Erro ao excluir:", error);
    }
  };


  return (
    <section className="card-section">
      <div className="card-header">
        <h2>Gerenciar Funcionários</h2>
        <button className="botao-criar" onClick={abrirNovo}>
          + Criar
        </button>
      </div>

      {/* Formulário */}
      {formAberto && (
        <div className="etapa-form">
          <input
            type="text"
            name="nome"
            placeholder="Nome"
            value={form.nome}
            onChange={handleChange}
          />
          <input
            type="text"
            name="telefone"
            placeholder="Telefone"
            value={form.telefone}
            onChange={handleChange}
          />
          <input
            type="text"
            name="endereco"
            placeholder="Endereço"
            value={form.endereco}
            onChange={handleChange}
          />
          <input
            type="text"
            name="usuario"
            placeholder="Usuário (Login)"
            value={form.usuario}
            onChange={handleChange}
            readOnly={!!editId} // Usuário não deve ser editável, é uma chave de login
            style={{ backgroundColor: editId ? '#eee' : 'white' }}
          />
          <input
            type="password"
            name="senha"
            placeholder={editId ? "Senha (Deixe vazio para não alterar)" : "Senha (Obrigatório)"}
            value={form.senha}
            onChange={handleChange}
          />
          <select
            name="nivelPermissao"
            value={form.nivelPermissao}
            onChange={handleChange}
          >
            <option value={NivelPermissao.ADMINISTRADOR}>Administrador</option>
            <option value={NivelPermissao.OPERADOR}>Operador</option>
            <option value={NivelPermissao.ENGENHEIRO}>Engenheiro</option>
          </select>

          <button className="botao-criar" onClick={salvar}>
            {editId ? "Salvar Alterações" : "Salvar Funcionário"}
          </button>
        </div>
      )}

      {/* Cards */}
      <div className="card-container">
        {loading && <p>Carregando funcionários...</p>}
        {erro && <p className="error-message">Erro: {erro}</p>}

        {!loading && !erro && funcionarios.length === 0 ? (
          <p className="sem-etapas">Nenhum funcionário cadastrado.</p>
        ) : (
          funcionarios.map((f) => (
            <div key={f.id} className="etapa-card">
              <h3>{f.nome} ({f.usuario})</h3>
              <p>Telefone: {f.telefone}</p>
              <p>Endereço: {f.endereco}</p>
              <p>Permissão: {f.nivelPermissao.toLowerCase().replace('_', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</p>
              <div className="botoes-card">
                <button onClick={() => editar(f.id)}>Editar</button>
                <button onClick={() => excluir(f.id, f.nome)}>Excluir</button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default CardFuncionario;