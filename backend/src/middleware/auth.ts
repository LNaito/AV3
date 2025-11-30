import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

// Autenticador
const prisma = new PrismaClient();
export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
}
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as {
      userId: string;
      userRole: string;
    };

    const funcionario = await prisma.funcionario.findUnique({
      where: { id: decoded.userId },
    });

    if (!funcionario) {
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    req.userId = decoded.userId;
    req.userRole = decoded.userRole;

    next();
  } catch (error) {
    return res.status(401).json({ error: 'INVÁLIDO' });
  }
};

export const authorize = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userRole) {
      return res.status(403).json({ error: 'ACESSO NEGADO' });
    }

    if (!allowedRoles.includes(req.userRole)) {
      return res.status(403).json({ error: 'PERMISSÃO NEGADA' });
    }

    next();
  };
};