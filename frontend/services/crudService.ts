import { api } from "./api";
export const crudService = {
  // Aeronaves
  aeronaves: {
    getAll: () => api.get('/aeronaves'),
    getById: (id: string) => api.get(`/aeronaves/${id}`),
    create: (data: any) => api.post('/aeronaves', data),
    update: (id: string, data: any) => api.put(`/aeronaves/${id}`, data),
    delete: (id: string) => api.delete(`/aeronaves/${id}`),
  },

  // Peças
  pecas: {
    getAll: () => api.get('/pecas'),
    getById: (id: string) => api.get(`/pecas/${id}`),
    create: (data: any) => api.post('/pecas', data),
    update: (id: string, data: any) => api.put(`/pecas/${id}`, data),
    delete: (id: string) => api.delete(`/pecas/${id}`),
  },

  // Etapas
  etapas: {
    getAll: () => api.get('/etapas'),
    getById: (id: string) => api.get(`/etapas/${id}`),
    create: (data: any) => api.post('/etapas', data),
    update: (id: string, data: any) => api.put(`/etapas/${id}`, data),
    delete: (id: string) => api.delete(`/etapas/${id}`),
  },

  // Testes
  testes: {
    getAll: () => api.get('/testes'),
    getById: (id: string) => api.get(`/testes/${id}`),
    create: (data: any) => api.post('/testes', data),
    update: (id: string, data: any) => api.put(`/testes/${id}`, data),
    delete: (id: string) => api.delete(`/testes/${id}`),
  },

  // Funcionários
  funcionarios: {
    getAll: () => api.get('/funcionarios'),
    getById: (id: string) => api.get(`/funcionarios/${id}`),
    create: (data: any) => api.post('/funcionarios', data),
    update: (id: string, data: any) => api.put(`/funcionarios/${id}`, data),
    delete: (id: string) => api.delete(`/funcionarios/${id}`),
  },

  // Relatórios
  relatorios: {
    getAll: () => api.get('/relatorios'),
    getById: (id: string) => api.get(`/relatorios/${id}`),
    create: (data: any) => api.post('/relatorios', data),
    update: (id: string, data: any) => api.put(`/relatorios/${id}`, data),
    delete: (id: string) => api.delete(`/relatorios/${id}`),
    getSummary: (aeronaveId: string) => api.get(`/relatorios/summary/${aeronaveId}`),
  },
};