import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', authenticate, async (req, res) => {
  try {
    const relatorios = await prisma.relatorio.findMany({
      include: {
        aeronave: true,
        autor: {
          select: {
            id: true,
            nome: true,
            usuario: true,
          },
        },
      },
      orderBy: {
        dataCriacao: 'desc',
      },
    });
    res.json(relatorios);
  } catch (error) {
    console.error('Erro ao buscar relatórios:', error);
    res.status(500).json({ error: 'Erro ao buscar relatórios' });
  }
});

router.get('/summary/:aeronaveId', authenticate, async (req, res) => {
  try {
    const aeronave = await prisma.aeronave.findUnique({
      where: { id: req.params.aeronaveId },
      include: {
        etapas: {
          include: {
            pecas: true,
            funcionarios: {
              include: {
                funcionario: true,
              },
            },
            testes: {
              include: {
                teste: true,
              },
            },
          },
        },
      },
    });

    if (!aeronave) {
      return res.status(404).json({ error: 'Aeronave não encontrada para gerar o resumo' });
    }

    const etapas = aeronave.etapas || [];
    const pecas = etapas.flatMap((etapa) => etapa.pecas || []);
    const testes = etapas.flatMap((etapa) => etapa.testes || []);

    const etapasPorStatus = etapas.reduce(
      (acc, etapa) => {
        acc[etapa.status] = (acc[etapa.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const pecasPorStatus = pecas.reduce(
      (acc, peca) => {
        acc[peca.status] = (acc[peca.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const testesPorTipo = testes.reduce(
      (acc, testeRelacao) => {
        const tipo = testeRelacao.teste?.tipo || 'NÃO CLASSIFICADO';
        acc[tipo] = (acc[tipo] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const responsaveis = Array.from(
      new Set(
        etapas.flatMap((etapa) =>
          (etapa.funcionarios || [])
            .map((rel) => rel.funcionario?.nome)
            .filter((nome): nome is string => Boolean(nome))
        )
      )
    );

    const proximasEtapas = etapas
      .filter((etapa) => etapa.status !== 'CONCLUIDA')
      .sort((a, b) => new Date(a.prazo).getTime() - new Date(b.prazo).getTime())
      .slice(0, 3)
      .map((etapa) => ({
        nome: etapa.nome,
        prazo: etapa.prazo,
        status: etapa.status,
      }));

    res.json({
      aeronave: {
        id: aeronave.id,
        codigo: aeronave.codigo,
        modelo: aeronave.modelo,
        tipo: aeronave.tipo,
      },
      resumo: {
        etapas: {
          total: etapas.length,
          porStatus: etapasPorStatus,
        },
        pecas: {
          total: pecas.length,
          porStatus: pecasPorStatus,
        },
        testes: {
          total: testes.length,
          porTipo: testesPorTipo,
        },
        responsaveis,
        proximasEtapas,
      },
    });
  } catch (error) {
    console.error('Erro ao gerar resumo de relatório:', error);
    res.status(500).json({ error: 'Erro ao gerar resumo de relatório' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const relatorio = await prisma.relatorio.findUnique({
      where: { id: req.params.id },
      include: {
        aeronave: true,
        autor: {
          select: {
            id: true,
            nome: true,
            usuario: true,
          },
        },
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

router.post('/', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
  try {
    const { titulo, conteudo, aeronaveId } = req.body;

    if (!titulo || !conteudo || !aeronaveId) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const relatorio = await prisma.relatorio.create({
      data: {
        titulo,
        conteudo,
        aeronaveId,
        autorId: req.userId,
      },
      include: {
        aeronave: true,
        autor: {
          select: {
            id: true,
            nome: true,
            usuario: true,
          },
        },
      },
    });

    res.status(201).json(relatorio);
  } catch (error) {
    console.error('Erro ao criar relatório:', error);
    res.status(500).json({ error: 'Erro ao criar relatório' });
  }
});

router.put('/:id', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
  try {
    const { titulo, conteudo, aeronaveId } = req.body;

    const updateData: any = {};
    if (titulo) updateData.titulo = titulo;
    if (conteudo) updateData.conteudo = conteudo;
    if (aeronaveId) updateData.aeronaveId = aeronaveId;

    const relatorio = await prisma.relatorio.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        aeronave: true,
        autor: {
          select: {
            id: true,
            nome: true,
            usuario: true,
          },
        },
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
});

router.delete('/:id', authenticate, authorize('ADMINISTRADOR', 'ENGENHEIRO'), async (req: AuthRequest, res) => {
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
});

export default router;