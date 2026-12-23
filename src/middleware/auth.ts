import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { syncVerifiedUser } from '../db/users.ts';
import type { UserRecord } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  account?: UserRecord;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in to continue.',
    });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({
      success: false,
      error: 'Authentication token is missing.',
    });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Firebase ID token verification failed:', error);
    res.status(401).json({
      success: false,
      error: 'Your session is invalid or has expired. Please sign in again.',
    });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Authentication required.',
    });
    return;
  }

  try {
    const email = req.user.email ?? '';
    if (!email) {
      res.status(403).json({
        success: false,
        error: 'A verified email address is required for admin access.',
      });
      return;
    }

    const account = await syncVerifiedUser(
      req.user.uid,
      email,
      req.user.name ?? null,
    );
    req.account = account;

    if (account.role !== 'admin') {
      res.status(403).json({
        success: false,
        error: 'Access denied. Administrator permissions are required.',
      });
      return;
    }

    next();
  } catch (error) {
    console.error('Admin authorization check failed:', error);
    res.status(500).json({
      success: false,
      error: 'Unable to verify administrator permissions right now.',
    });
  }
};
