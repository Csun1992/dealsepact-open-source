import { type PrismaClient, type User } from "@prisma/client";
import { type ITXClientDenyList } from "@prisma/client/runtime/library";
import { prisma } from "~/server/db";

export enum AdvisoryLockType {
  PROJECT = 1,
  USER = 2,
}

export function userToPsqlAdvisoryLockId(user: User) {
  let hash = 2166136261;
  for (let i = 0; i < user.id.length; i++) {
    hash ^= user.id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  // Convert to an unsigned 32-bit integer and mask out the upper 2 bits for a 30-bit value
  return (hash >>> 0) & 0x3fffffff;
}

export async function withPsqlAdvisoryLock<T>(
  lockType: AdvisoryLockType,
  lockId: number,
  handler: () => Promise<T>,
): Promise<T> {
  try {
    // Acquire the lock
    await prisma.$executeRaw`SELECT pg_advisory_lock(${lockType}::integer, ${lockId}::integer)`;

    return await handler();
  } catch (error) {
    console.error("Error during withPsqlAdvisoryLock execution:", error);
    throw error; // Re-throw the error after logging
  } finally {
    try {
      // Release the lock
      await prisma.$executeRaw`SELECT pg_advisory_unlock(${lockType}::integer, ${lockId}::integer)`;
    } catch (releaseError) {
      console.error("Failed to release advisory lock:", releaseError);
    }
  }
}

export async function withPsqlAdvisoryLockTransaction<T>(
  lockType: AdvisoryLockType,
  lockId: number,
  handler: (tx: Omit<PrismaClient, ITXClientDenyList>) => Promise<T>,
): Promise<T> {
  return await withPsqlAdvisoryLock(lockType, lockId, async () => {
    return await prisma.$transaction(async (tx) => {
      return await handler(tx);
    });
  });
}
