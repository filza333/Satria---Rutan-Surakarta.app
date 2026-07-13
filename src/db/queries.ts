import { db } from './index.ts';
import { legalAidRequests, digitalArchives } from './schema.ts';
import { desc } from 'drizzle-orm';

export async function getLegalAidRequests() {
  try {
    const results = await db.select().from(legalAidRequests).orderBy(desc(legalAidRequests.id));
    return results;
  } catch (error) {
    console.error("Database query getLegalAidRequests failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function saveLegalAidRequest(data: any) {
  try {
    const result = await db.insert(legalAidRequests)
      .values(data)
      .onConflictDoUpdate({
        target: legalAidRequests.requestId,
        set: data,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error("Database query saveLegalAidRequest failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function getDigitalArchives() {
  try {
    const results = await db.select().from(digitalArchives).orderBy(desc(digitalArchives.id));
    return results;
  } catch (error) {
    console.error("Database query getDigitalArchives failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function saveDigitalArchive(data: any) {
  try {
    const result = await db.insert(digitalArchives)
      .values(data)
      .onConflictDoUpdate({
        target: digitalArchives.archiveId,
        set: data,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error("Database query saveDigitalArchive failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}
