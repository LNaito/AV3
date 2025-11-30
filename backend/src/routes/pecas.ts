import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', authenticate, async (req, res) => {
  try {
    const pecas = await prisma.peca.findMany({
      include: {
        etapa: true,
      },
    });
    res.json(pecas);
  } catch (error) {
    console.error('Erro ao buscar peças:', error);
    res.status(500).json({ error: 'Erro ao buscar peças' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const peca = await prisma.peca.findUnique({
      where: { id: req.params.id },
      include: {
        etapa: true,
      },
    });

    if (!peca) {
      return res.status(404).json({ error: 'Peça não encontrada' });
    }

    res.json(peca);
  } catch (error) {
    console.error('Erro ao buscar peça:', error);
    res.status(500).json({ error: 'Erro ao buscar peça' });
  }
});

router.post('/', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
  try {
    const { nome, numSerie, tipo, status, fornecedor, dataValidade, etapaId } = req.body;

    if (!nome || !numSerie || !tipo || !status || !etapaId || !fornecedor) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    const peca = await prisma.peca.create({
      data: {
        nome,
        numSerie,
        tipo,
        status,
        fornecedor,
        dataValidade: dataValidade ? new Date(dataValidade) : null,
        etapaId,
      },
    });

    res.status(201).json(peca);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Número de série já existe' });
    }
    console.error('Erro ao criar peça:', error);
    res.status(500).json({ error: 'Erro ao criar peça' });
  }
});

router.put('/:id', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
  try {
    const { nome, numSerie, tipo, status, fornecedor, dataValidade, etapaId } = req.body;

    const peca = await prisma.peca.update({
      where: { id: req.params.id },
      data: {
        ...(nome && { nome }),
        ...(numSerie && { numSerie }),
        ...(tipo && { tipo }),
        ...(status && { status }),
        ...(fornecedor && { fornecedor }),
        ...(dataValidade && { dataValidade: new Date(dataValidade) }),
        ...(etapaId && { etapaId }),
      },
    });

    res.json(peca);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Peça não encontrada' });
    }
    console.error('Erro ao atualizar peça:', error);
    res.status(500).json({ error: 'Erro ao atualizar peça' });
  }
});

router.delete('/:id', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
  try {
    await prisma.peca.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Peça deletada com sucesso' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Peça não encontrada' });
    }
    console.error('Erro ao deletar peça:', error);
    res.status(500).json({ error: 'Erro ao deletar peça' });
  }
});

export default router;