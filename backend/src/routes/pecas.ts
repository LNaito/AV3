import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// GET
router.get('/', authenticate, async (req, res) => {
  try {
    const pecas = await prisma.peca.findMany();
    res.json(pecas);
  } catch (error) {
    console.error('Erro ao buscar peças:', error);
    res.status(500).json({ error: 'Erro ao buscar peças' });
  }
});

// GET
router.get('/:id', authenticate, async (req, res) => {
  try {
    const peca = await prisma.peca.findUnique({
      where: { id: req.params.id },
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

// POST
router.post(
  '/',
  authenticate,
  authorize('ADMINISTRADOR', 'ENGENHEIRO'),
  async (req: AuthRequest, res) => {
    try {
      const { nome, tipo, status, fornecedor } = req.body;

      if (!nome || !tipo || !status) {
        return res.status(400).json({ error: 'Campos obrigatórios faltando' });
      }

      const peca = await prisma.peca.create({
        data: {
          nome,
          tipo,
          status,
          fornecedor: fornecedor || null,
        },
      });

      res.status(201).json(peca);
    } catch (error) {
      console.error('Erro ao criar peça:', error);
      res.status(500).json({ error: 'Erro ao criar peça' });
    }
  }
);

// PUT
router.put(
  '/:id',
  authenticate,
  authorize('ADMINISTRADOR', 'ENGENHEIRO'),
  async (req: AuthRequest, res) => {
    try {
      const { nome, tipo, status, fornecedor } = req.body;

      const peca = await prisma.peca.update({
        where: { id: req.params.id },
        data: {
          ...(nome && { nome }),
          ...(tipo && { tipo }),
          ...(status && { status }),
          fornecedor: fornecedor ?? undefined,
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
  }
);

// DELETE
router.delete(
  '/:id',
  authenticate,
  authorize('ADMINISTRADOR', 'ENGENHEIRO'),
  async (req: AuthRequest, res) => {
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
  }
);

export default router;
