import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// GET all
router.get('/', authenticate, async (req, res) => {
  try {
    const relatorios = await prisma.relatorio.findMany({
      include: {
        aeronave: true,
      },
      orderBy: {
        data: 'desc',
      },
    });

    res.json(relatorios);
  } catch (error) {
    console.error('Erro ao buscar relatórios:', error);
    res.status(500).json({ error: 'Erro ao buscar relatórios' });
  }
});

// GET resumo por aeronave
router.get('/summary/:aeronaveId', authenticate, async (req, res) => {
  try {
    const aeronave = await prisma.aeronave.findUnique({
      where: { id: req.params.aeronaveId },
      include: {
        etapas: true,
        pecas: true,
        testes: true,
      },
    });

    if (!aeronave) {
      return res.status(404).json({ error: 'Aeronave não encontrada' });
    }

    res.json({
      aeronave: {
        id: aeronave.id,
        codigo: aeronave.codigo,
        modelo: aeronave.modelo,
        tipo: aeronave.tipo,
      },
      resumo: {
        etapas: aeronave.etapas.length,
        pecas: aeronave.pecas.length,
        testes: aeronave.testes.length,
      },
    });

  } catch (error) {
    console.error('Erro ao gerar resumo:', error);
    res.status(500).json({ error: 'Erro ao gerar resumo' });
  }
});

// GET por ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const relatorio = await prisma.relatorio.findUnique({
      where: { id: req.params.id },
      include: {
        aeronave: true,
      },
    });

    if (!relatorio) {
      return res.status(404).json({ error: 'Relatório não encontrado' });
    }

    res.json(relatorio);
  } catch (error) {
    console.error('Erro ao buscar relatório:', error);
    res.status(500).json({ error: 'Erro ao buscar relatório' });
  }
});

// POST criar relatório
router.post(
  '/',
  authenticate,
  authorize('ADMINISTRADOR', 'ENGENHEHEIRO'),
  async (req: AuthRequest, res) => {
    try {
      const { aeronaveId, caminhoTxt } = req.body;

      if (!aeronaveId) {
        return res.status(400).json({ error: 'aeronaveId é obrigatório' });
      }

      const relatorio = await prisma.relatorio.create({
        data: {
          aeronaveId,
          caminhoTxt: caminhoTxt ?? null,
        },
        include: {
          aeronave: true,
        },
      });

      res.status(201).json(relatorio);
    } catch (error) {
      console.error('Erro ao criar relatório:', error);
      res.status(500).json({ error: 'Erro ao criar relatório' });
    }
  }
);

// PUT atualizar
router.put(
  '/:id',
  authenticate,
  authorize('ADMINISTRADOR', 'ENGENHEIRO'),
  async (req: AuthRequest, res) => {
    try {
      const { caminhoTxt, aeronaveId } = req.body;

      const relatorio = await prisma.relatorio.update({
        where: { id: req.params.id },
        data: {
          ...(caminhoTxt !== undefined && { caminhoTxt }),
          ...(aeronaveId !== undefined && { aeronaveId }),
        },
        include: {
          aeronave: true,
        },
      });

      res.json(relatorio);
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Relatório não encontrado' });
      }
      console.error('Erro ao atualizar relatório:', error);
      res.status(500).json({ error: 'Erro ao atualizar relatório' });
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
      await prisma.relatorio.delete({
        where: { id: req.params.id },
      });

      res.json({ message: 'Relatório deletado com sucesso' });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Relatório não encontrado' });
      }
      console.error('Erro ao deletar relatório:', error);
      res.status(500).json({ error: 'Erro ao deletar relatório' });
    }
  }
);

export default router;
