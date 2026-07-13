import { db } from './index.ts';
import { users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, name?: string, role?: string) {
  const result = await db.insert(users)
    .values({
      uid,
      email,
      name: name || email.split('@')[0],
      role: role || 'Operator',
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
        name: name || email.split('@')[0],
        role: role || 'Operator',
      },
    })
    .returning();

  return result[0];
}
