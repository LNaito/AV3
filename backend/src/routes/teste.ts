import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// GET
router.get('/', authenticate, async (req, res) => {
try {
const testes = await prisma.teste.findMany();
res.json(testes);
} catch (error) {
console.error('Erro ao buscar testes:', error);
res.status(500).json({ error: 'Erro ao buscar testes' });
}
});

// GET
router.get('/:id', authenticate, async (req, res) => {
try {
const teste = await prisma.teste.findUnique({
where: { id: req.params.id },
});

if (!teste) {
  return res.status(404).json({ error: 'Teste não encontrado' });
}

res.json(teste);

} catch (error) {
console.error('Erro ao buscar teste:', error);
res.status(500).json({ error: 'Erro ao buscar teste' });
}
});

// POST 
router.post('/', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
try {
const { nome, descricao, tipo } = req.body;

if (!nome || !descricao || !tipo) {
  return res.status(400).json({ error: 'Campos obrigatórios faltando' });
}

const teste = await prisma.teste.create({
  data: {
    nome,
    descricao,
    tipo,
  },
});

res.status(201).json(teste);

} catch (error) {
console.error('Erro ao criar teste:', error);
res.status(500).json({ error: 'Erro ao criar teste' });
}
});

// PUT
router.put('/:id', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
try {
const { nome, descricao, tipo } = req.body;
const updateData: any = {};

if (nome) updateData.nome = nome;
if (descricao) updateData.descricao = descricao;
if (tipo) updateData.tipo = tipo;

const teste = await prisma.teste.update({
  where: { id: req.params.id },
  data: updateData,
});

res.json(teste);

} catch (error: any) {
if (error.code === 'P2025') {
return res.status(404).json({ error: 'Teste não encontrado' });
}
console.error('Erro ao atualizar teste:', error);
res.status(500).json({ error: 'Erro ao atualizar teste' });
}
});

// DELETE
router.delete('/:id', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
try {
await prisma.teste.delete({
where: { id: req.params.id },
});


res.json({ message: 'Teste deletado com sucesso' });

} catch (error: any) {
if (error.code === 'P2025') {
return res.status(404).json({ error: 'Teste não encontrado' });
}
console.error('Erro ao deletar teste:', error);
res.status(500).json({ error: 'Erro ao deletar teste' });
}
});

export default router;
