import { Router } from 'express';
import { syncVerifiedUser } from '../db/users.ts';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';

const router = Router();

// Returns authenticated user profile & role synced with PostgreSQL
router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const decoded = req.user!;
    const email = decoded.email ?? '';
    if (!email) {
      res.status(400).json({
        success: false,
        error: 'Verified email address is required.',
      });
      return;
    }

    const account = await syncVerifiedUser(
      decoded.uid,
      email,
      decoded.name ?? null,
    );

    res.json({
      success: true,
      data: {
        id: account.id,
        uid: account.uid,
        email: account.email,
        displayName: account.displayName,
        role: account.role,
        isAdmin: account.role === 'admin',
      },
    });
  } catch (error) {
    console.error('GET /api/auth/me error:', error);
    res.status(500).json({
      success: false,
      error: 'Unable to load account details right now.',
    });
  }
});

// Client completes sign-in with Google via Firebase Auth and calls /api/auth/me
router.post('/login', requireAuth, async (req: AuthRequest, res) => {
  try {
    const decoded = req.user!;
    const email = decoded.email ?? '';
    if (!email) {
      res.status(400).json({
        success: false,
        error: 'A verified Google account email is required.',
      });
      return;
    }

    const account = await syncVerifiedUser(
      decoded.uid,
      email,
      decoded.name ?? null,
    );

    if (account.role !== 'admin') {
      res.status(403).json({
        success: false,
        error:
          'This account does not have administrator permissions for the DroneTV dashboard.',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Signed in successfully.',
      data: {
        id: account.id,
        uid: account.uid,
        email: account.email,
        displayName: account.displayName,
        role: account.role,
        isAdmin: true,
      },
    });
  } catch (error) {
    console.error('POST /api/auth/login error:', error);
    res.status(500).json({
      success: false,
      error: 'Unable to complete sign-in right now.',
    });
  }
});

// Stateless token logout acknowledgment (client calls Firebase signOut())
router.post('/logout', (_req, res) => {
  res.json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export default router;
