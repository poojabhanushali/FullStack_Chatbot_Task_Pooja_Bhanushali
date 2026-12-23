import { Router } from 'express';
import {
  createEnquiryRecord,
  deleteEnquiryById,
  findRecentDuplicateEnquiry,
  getEnquiryById,
  listEnquiries,
  updateEnquiryById,
} from '../db/enquiries.ts';
import { markChatSessionEnquirySubmitted } from '../db/chat.ts';
import { requireAdmin, requireAuth } from '../middleware/auth.ts';
import {
  createEnquirySchema,
  enquiryQuerySchema,
  updateEnquirySchema,
} from '../validators/enquiry.ts';

const router = Router();

function parseEnquiryId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const parsed = Number.parseInt(rawId, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

// Public: submit a new enquiry (Website / Contact Form / Chatbot)
router.post('/', async (req, res) => {
  const parsed = createEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: 'Please review the highlighted fields and try again.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const input = parsed.data;

  try {
    const duplicate = await findRecentDuplicateEnquiry(
      input.email,
      input.interest,
      input.message,
    );

    if (duplicate) {
      res.status(409).json({
        success: false,
        error: `A matching enquiry was already received recently (Reference: ${duplicate.referenceCode}). Please wait a moment before submitting again.`,
        data: { referenceCode: duplicate.referenceCode },
      });
      return;
    }

    const created = await createEnquiryRecord({
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      userType: input.userType,
      interest: input.interest,
      subject: input.subject ?? null,
      message: input.message,
      source: input.source,
    });

    if (input.chatSessionKey) {
      void markChatSessionEnquirySubmitted(input.chatSessionKey);
    }

    res.status(201).json({
      success: true,
      message: 'Your enquiry has been received.',
      data: created,
    });
  } catch (error) {
    console.error('POST /api/enquiries error:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to submit your enquiry right now.';
    res.status(500).json({ success: false, error: message });
  }
});

// Admin-only: list enquiries with search, filter, sort, and pagination
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const parsed = enquiryQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: 'Invalid query parameters.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { search, userType, status, source, sortBy, sortOrder, page, limit } =
    parsed.data;

  try {
    const result = await listEnquiries({
      search,
      userType: userType === 'All' ? undefined : userType,
      status: status === 'All' ? undefined : status,
      source: source === 'All' ? undefined : source,
      sortBy,
      sortOrder,
      page,
      limit,
    });

    res.json({
      success: true,
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error('GET /api/enquiries error:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to retrieve enquiries right now.';
    res.status(500).json({ success: false, error: message });
  }
});

// Admin-only: get a single enquiry by ID
router.get('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = parseEnquiryId(String(req.params.id ?? ''));
  if (!id) {
    res.status(400).json({
      success: false,
      error: 'Invalid enquiry ID format.',
    });
    return;
  }

  try {
    const enquiry = await getEnquiryById(id);
    if (!enquiry) {
      res.status(404).json({
        success: false,
        error: 'Enquiry not found.',
      });
      return;
    }

    res.json({ success: true, data: enquiry });
  } catch (error) {
    console.error('GET /api/enquiries/:id error:', error);
    res.status(500).json({
      success: false,
      error: 'Unable to retrieve this enquiry right now.',
    });
  }
});

// Admin-only: full or partial update handlers (PUT and PATCH)
async function handleUpdate(
  rawId: string,
  body: unknown,
  res: Parameters<Parameters<typeof router.put>[1]>[1],
) {
  const id = parseEnquiryId(rawId);
  if (!id) {
    res.status(400).json({
      success: false,
      error: 'Invalid enquiry ID format.',
    });
    return;
  }

  const parsed = updateEnquirySchema.safeParse(body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: 'Please check the updated enquiry fields and try again.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const updated = await updateEnquiryById(id, parsed.data);
    if (!updated) {
      res.status(404).json({
        success: false,
        error: 'Enquiry not found.',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Enquiry updated successfully.',
      data: updated,
    });
  } catch (error) {
    console.error('Update enquiry error:', error);
    res.status(500).json({
      success: false,
      error: 'Unable to update this enquiry right now.',
    });
  }
}

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  await handleUpdate(String(req.params.id ?? ''), req.body, res);
});

router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  await handleUpdate(String(req.params.id ?? ''), req.body, res);
});

// Admin-only: delete an enquiry permanently
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = parseEnquiryId(String(req.params.id ?? ''));
  if (!id) {
    res.status(400).json({
      success: false,
      error: 'Invalid enquiry ID format.',
    });
    return;
  }

  try {
    const deleted = await deleteEnquiryById(id);
    if (!deleted) {
      res.status(404).json({
        success: false,
        error: 'Enquiry not found.',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Enquiry deleted successfully.',
      data: { id: deleted.id, referenceCode: deleted.referenceCode },
    });
  } catch (error) {
    console.error('DELETE /api/enquiries/:id error:', error);
    res.status(500).json({
      success: false,
      error: 'Unable to delete this enquiry right now.',
    });
  }
});

export default router;
