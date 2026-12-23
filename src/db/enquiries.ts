import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  or,
  type SQL,
} from 'drizzle-orm';
import crypto from 'node:crypto';
import { db } from './index.ts';
import { enquiries, type EnquiryRecord } from './schema.ts';

export type EnquiryStatus = 'New' | 'Contacted' | 'In Progress' | 'Closed';
export type EnquiryUserType = 'Student' | 'Customer' | 'Other';
export type EnquirySource = 'Website' | 'Chatbot' | 'Contact Form';

export interface EnquiryFilters {
  search?: string;
  userType?: string;
  status?: string;
  source?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'fullName' | 'status';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface CreateEnquiryInput {
  fullName: string;
  email: string;
  phone: string;
  userType: EnquiryUserType;
  interest: string;
  subject?: string | null;
  message: string;
  source: EnquirySource;
}

export interface UpdateEnquiryInput {
  fullName?: string;
  email?: string;
  phone?: string;
  userType?: EnquiryUserType;
  interest?: string;
  subject?: string | null;
  message?: string;
  source?: EnquirySource;
  status?: EnquiryStatus;
  notes?: string | null;
}

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DTV-${year}-${suffix}`;
}

export async function findRecentDuplicateEnquiry(
  email: string,
  interest: string,
  message: string,
): Promise<EnquiryRecord | null> {
  try {
    const windowStart = new Date(Date.now() - 2 * 60 * 1000);
    const rows = await db
      .select()
      .from(enquiries)
      .where(
        and(
          eq(enquiries.email, email.toLowerCase()),
          eq(enquiries.interest, interest),
          eq(enquiries.message, message),
          gte(enquiries.createdAt, windowStart),
        ),
      )
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Duplicate enquiry check failed:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function createEnquiryRecord(
  input: CreateEnquiryInput,
): Promise<EnquiryRecord> {
  try {
    const [created] = await db
      .insert(enquiries)
      .values({
        referenceCode: generateReferenceCode(),
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        userType: input.userType,
        interest: input.interest,
        subject: input.subject ?? null,
        message: input.message,
        source: input.source,
        status: 'New',
      })
      .returning();

    return created;
  } catch (error) {
    console.error('Failed to create enquiry record:', error);
    throw new Error('Could not save your enquiry right now. Please try again.', {
      cause: error,
    });
  }
}

export async function listEnquiries(filters: EnquiryFilters) {
  try {
    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(100, Math.max(1, filters.limit ?? 10));
    const offset = (page - 1) * limit;

    const conditions: SQL[] = [];

    if (filters.search && filters.search.trim().length > 0) {
      const escaped = filters.search
        .trim()
        .replace(/[\\%_]/g, (ch) => `\\${ch}`);
      const pattern = `%${escaped}%`;
      const searchExpr = or(
        ilike(enquiries.fullName, pattern),
        ilike(enquiries.email, pattern),
        ilike(enquiries.phone, pattern),
        ilike(enquiries.interest, pattern),
        ilike(enquiries.referenceCode, pattern),
        ilike(enquiries.message, pattern),
      );
      if (searchExpr) conditions.push(searchExpr);
    }

    if (
      filters.userType &&
      ['Student', 'Customer', 'Other'].includes(filters.userType)
    ) {
      conditions.push(eq(enquiries.userType, filters.userType));
    }

    if (
      filters.status &&
      ['New', 'Contacted', 'In Progress', 'Closed'].includes(filters.status)
    ) {
      conditions.push(eq(enquiries.status, filters.status));
    }

    if (
      filters.source &&
      ['Website', 'Chatbot', 'Contact Form'].includes(filters.source)
    ) {
      conditions.push(eq(enquiries.source, filters.source));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const orderColumn = (() => {
      switch (filters.sortBy) {
        case 'fullName':
          return enquiries.fullName;
        case 'status':
          return enquiries.status;
        case 'updatedAt':
          return enquiries.updatedAt;
        case 'createdAt':
        default:
          return enquiries.createdAt;
      }
    })();

    const orderExpr =
      filters.sortOrder === 'asc' ? asc(orderColumn) : desc(orderColumn);

    const [rows, totalRows] = await Promise.all([
      db
        .select()
        .from(enquiries)
        .where(whereClause)
        .orderBy(orderExpr, desc(enquiries.id))
        .limit(limit)
        .offset(offset),
      db
        .select({ total: count() })
        .from(enquiries)
        .where(whereClause),
    ]);

    const total = Number(totalRows[0]?.total ?? 0);

    return {
      items: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  } catch (error) {
    console.error('Failed to list enquiries:', error);
    throw new Error('Could not load enquiries right now. Please try again.', {
      cause: error,
    });
  }
}

export async function getEnquiryById(id: number): Promise<EnquiryRecord | null> {
  try {
    const rows = await db
      .select()
      .from(enquiries)
      .where(eq(enquiries.id, id))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to fetch enquiry by id:', error);
    throw new Error('Could not load the requested enquiry.', { cause: error });
  }
}

export async function updateEnquiryById(
  id: number,
  input: UpdateEnquiryInput,
): Promise<EnquiryRecord | null> {
  try {
    const updatePayload: Partial<typeof enquiries.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (input.fullName !== undefined) updatePayload.fullName = input.fullName;
    if (input.email !== undefined) updatePayload.email = input.email.toLowerCase();
    if (input.phone !== undefined) updatePayload.phone = input.phone;
    if (input.userType !== undefined) updatePayload.userType = input.userType;
    if (input.interest !== undefined) updatePayload.interest = input.interest;
    if (input.subject !== undefined) updatePayload.subject = input.subject;
    if (input.message !== undefined) updatePayload.message = input.message;
    if (input.source !== undefined) updatePayload.source = input.source;
    if (input.status !== undefined) updatePayload.status = input.status;
    if (input.notes !== undefined) updatePayload.notes = input.notes;

    const rows = await db
      .update(enquiries)
      .set(updatePayload)
      .where(eq(enquiries.id, id))
      .returning();

    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to update enquiry:', error);
    throw new Error('Could not update the enquiry right now.', { cause: error });
  }
}

export async function deleteEnquiryById(id: number): Promise<EnquiryRecord | null> {
  try {
    const rows = await db
      .delete(enquiries)
      .where(eq(enquiries.id, id))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to delete enquiry:', error);
    throw new Error('Could not delete the enquiry right now.', { cause: error });
  }
}

export async function getDashboardStats() {
  try {
    const statusCounts = await db
      .select({
        status: enquiries.status,
        total: count(),
      })
      .from(enquiries)
      .groupBy(enquiries.status);

    const userTypeCounts = await db
      .select({
        userType: enquiries.userType,
        total: count(),
      })
      .from(enquiries)
      .groupBy(enquiries.userType);

    const sourceCounts = await db
      .select({
        source: enquiries.source,
        total: count(),
      })
      .from(enquiries)
      .groupBy(enquiries.source);

    const byStatus: Record<string, number> = {
      New: 0,
      Contacted: 0,
      'In Progress': 0,
      Closed: 0,
    };

    let total = 0;
    for (const row of statusCounts) {
      const value = Number(row.total);
      total += value;
      if (row.status in byStatus) {
        byStatus[row.status] = value;
      }
    }

    const byUserType: Record<string, number> = {
      Student: 0,
      Customer: 0,
      Other: 0,
    };
    for (const row of userTypeCounts) {
      if (row.userType in byUserType) {
        byUserType[row.userType] = Number(row.total);
      }
    }

    const bySource: Record<string, number> = {
      Website: 0,
      Chatbot: 0,
      'Contact Form': 0,
    };
    for (const row of sourceCounts) {
      if (row.source in bySource) {
        bySource[row.source] = Number(row.total);
      }
    }

    return {
      total,
      newCount: byStatus['New'],
      contactedCount: byStatus['Contacted'],
      inProgressCount: byStatus['In Progress'],
      closedCount: byStatus['Closed'],
      byUserType,
      bySource,
    };
  } catch (error) {
    console.error('Failed to fetch dashboard stats:', error);
    throw new Error('Could not load dashboard metrics right now.', {
      cause: error,
    });
  }
}

export async function getRecentEnquiries(limit = 5): Promise<EnquiryRecord[]> {
  try {
    const safeLimit = Math.min(20, Math.max(1, limit));
    return await db
      .select()
      .from(enquiries)
      .orderBy(desc(enquiries.createdAt), desc(enquiries.id))
      .limit(safeLimit);
  } catch (error) {
    console.error('Failed to fetch recent enquiries:', error);
    throw new Error('Could not load recent enquiries right now.', {
      cause: error,
    });
  }
}
