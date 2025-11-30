import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', authenticate, async (req, res) => {
  try {
    const aeronaves = await prisma.aeronave.findMany({
      include: {
        etapas: true,
        relatorios: true,
      },
    });
    res.json(aeronaves);
  } catch (error) {
    console.error('Erro ao buscar aeronaves:', error);
    res.status(500).json({ error: 'Erro ao buscar aeronaves' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const aeronave = await prisma.aeronave.findUnique({
      where: { id: req.params.id },
      include: {
        etapas: true,
        relatorios: true,
      },
    });

    if (!aeronave) {
      return res.status(404).json({ error: 'Aeronave não encontrada' });
    }

    res.json(aeronave);
  } catch (error) {
    console.error('Erro ao buscar aeronave:', error);
    res.status(500).json({ error: 'Erro ao buscar aeronave' });
  }
});

router.post('/', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
  try {
    const { codigo, modelo, tipo, capacidade, alcance } = req.body;

    if (!codigo || !modelo || !tipo || !capacidade || !alcance) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    const aeronave = await prisma.aeronave.create({
      data: {
        codigo,
        modelo,
        tipo,
        capacidade: parseInt(capacidade),
        alcance: parseFloat(alcance),
      },
    });

    res.status(201).json(aeronave);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Código já existe' });
    }
    console.error('Erro ao criar aeronave:', error);
    res.status(500).json({ error: 'Erro ao criar aeronave' });
  }
});

router.put('/:id', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
  try {
    const { codigo, modelo, tipo, capacidade, alcance } = req.body;

    const aeronave = await prisma.aeronave.update({
      where: { id: req.params.id },
      data: {
        ...(codigo && { codigo }),
        ...(modelo && { modelo }),
        ...(tipo && { tipo }),
        ...(capacidade && { capacidade: parseInt(capacidade) }),
        ...(alcance && { alcance: parseFloat(alcance) }),
      },
    });

    res.json(aeronave);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Aeronave não encontrada' });
    }
    console.error('Erro ao atualizar aeronave:', error);
    res.status(500).json({ error: 'Erro ao atualizar aeronave' });
  }
});

router.delete('/:id', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
  try {
    await prisma.aeronave.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Aeronave deletada com sucesso' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Aeronave não encontrada' });
    }
    console.error('Erro ao deletar aeronave:', error);
    res.status(500).json({ error: 'Erro ao deletar aeronave' });
  }
});

export default router;