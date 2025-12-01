import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// GET
router.get('/', authenticate, async (req, res) => {
  try {
    const etapas = await prisma.etapa.findMany({
      include: {
        aeronave: true,
        funcionarios: true, 
      },
    });

    res.json(etapas);
  } catch (error) {
    console.error('Erro ao buscar etapas:', error);
    res.status(500).json({ error: 'Erro ao buscar etapas' });
  }
});

// GET por ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const etapa = await prisma.etapa.findUnique({
      where: { id: req.params.id },
      include: {
        aeronave: true,
        funcionarios: true,
      },
    });

    if (!etapa) {
      return res.status(404).json({ error: 'Etapa não encontrada' });
    }

    res.json(etapa);
  } catch (error) {
    console.error('Erro ao buscar etapa:', error);
    res.status(500).json({ error: 'Erro ao buscar etapa' });
  }
});

// CREATE
router.post(
  '/',
  authenticate,
  authorize('ADMINISTRADOR', 'ENGENHEIRO'),
  async (req: AuthRequest, res) => {
    try {
      const { nome, prazo, status, aeronaveId, funcionarioIds } = req.body;

      if (!nome || !prazo || !aeronaveId) {
        return res.status(400).json({ error: 'Campos obrigatórios faltando' });
      }

      const etapa = await prisma.etapa.create({
        data: {
          nome,
          prazo: new Date(prazo),
          status: status || 'PENDENTE',
          aeronaveId,
          funcionarios: funcionarioIds
            ? {
                connect: funcionarioIds.map((id: string) => ({ id })),
              }
            : undefined,
        },
        include: {
          aeronave: true,
          funcionarios: true,
        },
      });

      res.status(201).json(etapa);
    } catch (error) {
      console.error('Erro ao criar etapa:', error);
      res.status(500).json({ error: 'Erro ao criar etapa' });
    }
  }
);

// UPDATE
router.put(
  '/:id',
  authenticate,
  authorize('ADMINISTRADOR', 'ENGENHEIRO'),
  async (req: AuthRequest, res) => {
    try {
      const { nome, prazo, status, aeronaveId, funcionarioIds } = req.body;

      const etapaExists = await prisma.etapa.findUnique({
        where: { id: req.params.id },
      });

      if (!etapaExists) {
        return res.status(404).json({ error: 'Etapa não encontrada' });
      }

      const etapa = await prisma.etapa.update({
        where: { id: req.params.id },
        data: {
          nome,
          prazo: prazo ? new Date(prazo) : undefined,
          status,
          aeronaveId,
          funcionarios: funcionarioIds
            ? {
                set: [], // limpa todos
                connect: funcionarioIds.map((id: string) => ({ id })),
              }
            : undefined,
        },
        include: {
          aeronave: true,
          funcionarios: true,
        },
      });

      res.json(etapa);
    } catch (error) {
      console.error('Erro ao atualizar etapa:', error);
      res.status(500).json({ error: 'Erro ao atualizar etapa' });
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
      await prisma.etapa.delete({
        where: { id: req.params.id },
      });

      res.json({ message: 'Etapa deletada.' });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Etapa não encontrada!' });
      }
      console.error('Erro ao deletar etapa:', error);
      res.status(500).json({ error: 'Erro ao deletar etapa!' });
    }
  }
);

export default router;
