import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Rotas do projeto:
import aeronaveRoutes from './routes/aeronaves';
import authRoutes from './routes/auth';
import pecaRoutes from './routes/pecas';
import funcionarioRoutes from './routes/funcionario';
import etapaRoutes from './routes/etapa';
import testeRoutes from './routes/teste';
import relatorioRoutes from './routes/relatorio';


dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/aeronaves', aeronaveRoutes);
app.use('/api/pecas', pecaRoutes);
app.use('/api/funcionarios', funcionarioRoutes);
app.use('/api/etapas', etapaRoutes);
app.use('/api/testes', testeRoutes);
app.use('/api/relatorios', relatorioRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});