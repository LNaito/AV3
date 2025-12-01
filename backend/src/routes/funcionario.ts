import express from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', authenticate, authorize('ADMINISTRADOR'), async (req, res) => {
  try {
    const funcionarios = await prisma.funcionario.findMany({
      select: {
        id: true,
        nome: true,
        telefone: true,
        endereco: true,
        usuario: true,
        nivelPermissao: true,
      },
    });
    res.json(funcionarios);
  } catch (error) {
    console.error('Erro ao buscar funcionários:', error);
    res.status(500).json({ error: 'Erro ao buscar funcionários' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const funcionario = await prisma.funcionario.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        nome: true,
        telefone: true,
        endereco: true,
        usuario: true,
        nivelPermissao: true,
      },
    });

    if (!funcionario) {
      return res.status(404).json({ error: 'Funcionário não encontrado' });
    }

    res.json(funcionario);
  } catch (error) {
    console.error('Erro ao buscar funcionário:', error);
    res.status(500).json({ error: 'Erro ao buscar funcionário' });
  }
});

router.post('/', authenticate, authorize('ADMINISTRADOR'), async (req: AuthRequest, res) => {
  try {
    const { nome, telefone, endereco, usuario, senha, nivelPermissao } = req.body;

    if (!nome || !usuario || !senha || !nivelPermissao) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const funcionario = await prisma.funcionario.create({
      data: {
        nome,
        telefone: telefone || null,
        endereco: endereco || null,
        usuario,
        senhaHash,
        nivelPermissao,
      },
      select: {
        id: true,
        nome: true,
        telefone: true,
        endereco: true,
        usuario: true,
        nivelPermissao: true,
      },
    });

    res.status(201).json(funcionario);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Usuário já existe' });
    }
    console.error('Erro ao criar funcionário:', error);
    res.status(500).json({ error: 'Erro ao criar funcionário' });
  }
});

router.put('/:id', authenticate, authorize('ADMINISTRADOR'), async (req: AuthRequest, res) => {
  try {
    const { nome, telefone, endereco, usuario, senha, nivelPermissao } = req.body;
    if (!senha) {
        return res.status(400).json({ error: 'Senha é obrigatória para atualização.' });
    }

    const updateData: any = {};
    if (nome) updateData.nome = nome;
    if (telefone !== undefined) updateData.telefone = telefone || null;
    if (endereco !== undefined) updateData.endereco = endereco || null;
    
    if (usuario) updateData.usuario = usuario;
    updateData.senhaHash = await bcrypt.hash(senha, 10); 
    
    if (nivelPermissao) updateData.nivelPermissao = nivelPermissao;

    const funcionario = await prisma.funcionario.update({
      where: { id: req.params.id },
      data: updateData,
      select: {
         id: true,
        nome: true,
        telefone: true,
        endereco: true,
        usuario: true,
        nivelPermissao: true,
      },
    });

   res.json(funcionario);
  } catch (error: any) {
   if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Funcionário não encontrado' });
   }
    if (error.code === 'P2002') { 
        return res.status(400).json({ error: 'Usuário já existe' });
    }
    console.error('Erro ao atualizar funcionário:', error);
    res.status(500).json({ error: 'Erro ao atualizar funcionário' });
   }
});

router.delete('/:id', authenticate, authorize('ADMINISTRADOR'), async (req: AuthRequest, res) => {
  try {
    await prisma.funcionario.delete({
      where: { id: req.params.id },
    });

    res.json({ message: 'Funcionário deletado com sucesso' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Funcionário não encontrado' });
    }
    console.error('Erro ao deletar funcionário:', error);
    res.status(500).json({ error: 'Erro ao deletar funcionário' });
  }
});

export default router;