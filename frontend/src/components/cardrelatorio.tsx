import React, { useState, useEffect, useCallback } from "react";
import "../styles/CardSection.css";
import { crudService } from "../../services/crudService"; 
import axios from "axios";

export enum TipoAeronave { COMERCIAL = "COMERCIAL", MILITAR = "MILITAR" }
export enum TipoPeca { NACIONAL = "NACIONAL", IMPORTADA = "IMPORTADA" }
export enum StatusPeca { EM_PRODUCAO = "EM_PRODUCAO", EM_TRANSPORTE = "EM_TRANSPORTE", PRONTA = "PRONTA" }
export enum StatusEtapa { PENDENTE = "PENDENTE", ANDAMENTO = "ANDAMENTO" }

interface AeronaveBase { id: string; modelo: string; tipo: TipoAeronave; }

interface RelatorioData {
  id: string; 
  data: string;
  caminhoTxt: string | null; 
  aeronaveId: string;
  aeronave: AeronaveBase; 
}

interface RelatorioForm {
  aeronaveId: string;
  nomeCliente?: string; 
  dataEntrega?: string; 
}


const CardRelatorio: React.FC = () => {
  const [relatorios, setRelatorios] = useState<RelatorioData[]>([]);
  const [aeronaves, setAeronaves] = useState<AeronaveBase[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  
  const [formAberto, setFormAberto] = useState(false);
  const [novoRelatorio, setNovoRelatorio] = useState<RelatorioForm>({
    aeronaveId: "",
    nomeCliente: "",
    dataEntrega: "",
  });

  // --- Funções de API ---

  // 1. Busca Aeronaves (para o Select)
  const fetchAeronaves = useCallback(async () => {
    try {
      const response = await crudService.aeronaves.getAll();
      setAeronaves(response.data as AeronaveBase[]);
    } catch (error) {
      console.error("Erro ao carregar aeronaves:", error);
    }
  }, []);

  // 2. Busca Relatórios Existentes
  const fetchRelatorios = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const response = await crudService.relatorios.getAll();
      setRelatorios(response.data as RelatorioData[]);
    } catch (error) {
      console.error("Erro ao buscar relatórios:", error);
      setErro("Não foi possível carregar os relatórios.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAeronaves();
    fetchRelatorios();
  }, [fetchAeronaves, fetchRelatorios]);

  // --- Funções de Formulário ---

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNovoRelatorio(prev => ({ ...prev, [name]: value }));
  };

  // 3. Criação do Relatório (Delegada ao Backend)
  const criarRelatorio = async () => {
    if (!novoRelatorio.aeronaveId || !novoRelatorio.nomeCliente || !novoRelatorio.dataEntrega) {
      alert("Preencha todos os campos!");
      return;
    }

    try {
      // O backend usará esses dados para buscar as peças/etapas e gerar o TXT
      await crudService.relatorios.create(novoRelatorio);
      alert("Relatório gerado e salvo com sucesso!");
      
      // Recarrega a lista
      fetchRelatorios();
      setNovoRelatorio({ aeronaveId: "", nomeCliente: "", dataEntrega: "" });
      setFormAberto(false);
    } catch (error) {
      const message = axios.isAxiosError(error) && error.response?.data?.error 
                      ? error.response.data.error 
                      : "Erro ao gerar relatório. Verifique o console.";
      alert(message);
      console.error("Erro ao gerar relatório:", error);
    }
  };

  // 4. Baixar Relatório (Conteúdo já vem do DB)
  const baixarRelatorio = (relatorio: RelatorioData) => {
    if (!relatorio.caminhoTxt) {
        alert("Conteúdo do relatório não encontrado.");
        return;
    }
    const blob = new Blob([relatorio.caminhoTxt], { type: "text/plain;charset=utf-8" });
    const nomeAeronave = relatorio.aeronave ? relatorio.aeronave.modelo : 'aeronave';
    const dataFormatada = new Date(relatorio.data).toLocaleDateString('pt-BR').replace(/\//g, '-');
    
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `relatorio_${nomeAeronave}_${dataFormatada}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // 5. Excluir Relatório
  const excluirRelatorio = async (id: string, nomeAeronave: string) => {
    if (!window.confirm(`Deseja realmente excluir o relatório da aeronave ${nomeAeronave}?`)) return;
    try {
        await crudService.relatorios.delete(id);
        alert("Relatório excluído!");
        fetchRelatorios();
    } catch (error) {
        alert("Erro ao excluir relatório.");
        console.error("Erro ao excluir:", error);
    }
  };

  // ====== RENDER ======
  return (
    <section className="card-section">
      <div className="card-header">
        <h2>Relatórios de Aeronaves</h2>
        <button className="botao-criar" onClick={() => setFormAberto(!formAberto)}>
          {formAberto ? "Cancelar" : "+ Criar"}
        </button>
      </div>

      {formAberto && (
        <div className="etapa-form">
          <select
            name="aeronaveId"
            value={novoRelatorio.aeronaveId}
            onChange={handleChange}
          >
            <option value="">Selecione uma aeronave</option>
            {aeronaves.map((a) => (
              <option key={a.id} value={a.id}>
                {a.modelo} ({a.tipo.toLowerCase()})
              </option>
            ))}
          </select>

          <input
            type="text"
            name="nomeCliente"
            placeholder="Nome do cliente (usado no TXT)"
            value={novoRelatorio.nomeCliente}
            onChange={handleChange}
          />

          <input
            type="date"
            name="dataEntrega"
            value={novoRelatorio.dataEntrega}
            onChange={handleChange}
          />

          <button className="botao-criar" onClick={criarRelatorio}>
            Gerar e Salvar Relatório
          </button>
        </div>
      )}

      <div className="card-container">
        {loading && <p>Carregando relatórios...</p>}
        {erro && <p className="error-message">Erro: {erro}</p>}

        {!loading && !erro && relatorios.length === 0 ? (
          <p className="sem-etapas">Nenhum relatório criado.</p>
        ) : (
          relatorios.map((r) => (
            <div key={r.id} className="etapa-card">
              <h3>{r.aeronave.modelo}</h3>
              <p><b>ID:</b> {r.id}</p>
              <p><b>Data de Geração:</b> {new Date(r.data).toLocaleDateString('pt-BR')}</p>
              {/* Exibe apenas uma prévia ou mensagem */}
              <p style={{ marginTop: "10px", fontStyle: "italic", fontSize: "0.9em" }}>
                  Conteúdo TXT salvo (Tamanho: {r.caminhoTxt ? r.caminhoTxt.length : 0} bytes)
              </p>

              <div className="botoes-card">
                <button onClick={() => baixarRelatorio(r)} disabled={!r.caminhoTxt}>Baixar TXT</button>
                <button onClick={() => excluirRelatorio(r.id, r.aeronave.modelo)}>Excluir</button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default CardRelatorio;