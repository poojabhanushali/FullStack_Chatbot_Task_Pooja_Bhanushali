import { Router } from 'express';
import { getDashboardStats, getRecentEnquiries } from '../db/enquiries.ts';
import { requireAdmin, requireAuth } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/stats', async (_req, res) => {
  try {
    const stats = await getDashboardStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('GET /api/dashboard/stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Unable to load dashboard statistics right now.',
    });
  }
});

router.get('/recent-enquiries', async (req, res) => {
  const rawLimit = Number.parseInt(String(req.query.limit ?? '6'), 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(20, Math.max(1, rawLimit)) : 6;

  try {
    const recent = await getRecentEnquiries(limit);
    res.json({
      success: true,
      data: recent,
    });
  } catch (error) {
    console.error('GET /api/dashboard/recent-enquiries error:', error);
    res.status(500).json({
      success: false,
      error: 'Unable to load recent enquiries right now.',
    });
  }
});

export default router;
