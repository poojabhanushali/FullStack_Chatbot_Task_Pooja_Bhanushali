import { count, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { users, type UserRecord } from './schema.ts';

function getConfiguredAdminEmails(): Set<string> {
  const raw = process.env['ADMIN_EMAILS'] ?? '';
  return new Set(
    raw
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
  );
}

export async function syncVerifiedUser(
  uid: string,
  email: string,
  displayName?: string | null,
): Promise<UserRecord> {
  const normalizedEmail = email.trim().toLowerCase();
  const configuredAdmins = getConfiguredAdminEmails();

  try {
    return await db.transaction(async (tx) => {
      // Prevent concurrent first-time sign-ins from both claiming admin role
      await tx.execute(sql`SELECT pg_advisory_xact_lock(724819201)`);

      const existing = await tx
        .select()
        .from(users)
        .where(eq(users.uid, uid))
        .limit(1);

      if (existing.length > 0) {
        const current = existing[0];
        const nextRole =
          configuredAdmins.has(normalizedEmail) && current.role !== 'admin'
            ? 'admin'
            : current.role;

        const [updated] = await tx
          .update(users)
          .set({
            email: normalizedEmail,
            displayName: displayName ?? current.displayName,
            role: nextRole,
            updatedAt: new Date(),
          })
          .where(eq(users.uid, uid))
          .returning();

        return updated;
      }

      const [adminCountRow] = await tx
        .select({ total: count() })
        .from(users)
        .where(eq(users.role, 'admin'));

      const isFirstAdmin = Number(adminCountRow?.total ?? 0) === 0;
      const shouldBeAdmin =
        configuredAdmins.has(normalizedEmail) || isFirstAdmin;

      const [created] = await tx
        .insert(users)
        .values({
          uid,
          email: normalizedEmail,
          displayName: displayName ?? null,
          role: shouldBeAdmin ? 'admin' : 'viewer',
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: {
            email: normalizedEmail,
            displayName: displayName ?? null,
            updatedAt: new Date(),
          },
        })
        .returning();

      return created;
    });
  } catch (error) {
    console.error('Database user sync failed:', error);
    throw new Error('Unable to verify account information right now.', {
      cause: error,
    });
  }
}

export async function getUserByUid(uid: string): Promise<UserRecord | null> {
  try {
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database user lookup failed:', error);
    throw new Error('Unable to retrieve account information right now.', {
      cause: error,
    });
  }
}
