import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, procurementNotices, InsertProcurementNotice, dataSyncLog, InsertDataSyncLog } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Procurement notices queries
export async function upsertProcurementNotice(notice: InsertProcurementNotice) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(procurementNotices).values(notice).onDuplicateKeyUpdate({
    set: {
      name: notice.name,
      description: notice.description,
      noticeType: notice.noticeType,
      formType: notice.formType,
      cpvType: notice.cpvType,
      mainNatureType: notice.mainNatureType,
      procedureType: notice.procedureType,
      procedureLegalBasis: notice.procedureLegalBasis,
      organizationName: notice.organizationName,
      organizationIdentifier: notice.organizationIdentifier,
      organizationCity: notice.organizationCity,
      organizationEmail: notice.organizationEmail,
      contactName: notice.contactName,
      contactEmail: notice.contactEmail,
      contactTelephone: notice.contactTelephone,
      publicOpeningDate: notice.publicOpeningDate,
      deadlineReceiptTendersDate: notice.deadlineReceiptTendersDate,
      documentsURL: notice.documentsURL,
      submissionURL: notice.submissionURL,
      estimatedValue: notice.estimatedValue,
      rawData: notice.rawData,
      clonedFrom: notice.clonedFrom,
      updatedAt: new Date(),
    },
  });
}

export async function getProcurementNotices(params: {
  page?: number;
  limit?: number;
  search?: string;
  noticeType?: string;
  startDate?: Date;
  endDate?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { page = 1, limit = 20, search, noticeType, startDate, endDate } = params;
  const offset = (page - 1) * limit;

  const conditions = [];
  
  if (search) {
    conditions.push(
      or(
        like(procurementNotices.name, `%${search}%`),
        like(procurementNotices.organizationName, `%${search}%`),
        like(procurementNotices.cpvType, `%${search}%`)
      )
    );
  }
  
  if (noticeType) {
    conditions.push(eq(procurementNotices.noticeType, noticeType));
  }
  
  if (startDate) {
    conditions.push(sql`${procurementNotices.publicOpeningDate} >= ${startDate}`);
  }
  
  if (endDate) {
    conditions.push(sql`${procurementNotices.publicOpeningDate} <= ${endDate}`);
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [items, countResult] = await Promise.all([
    db
      .select()
      .from(procurementNotices)
      .where(whereClause)
      .orderBy(desc(procurementNotices.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(procurementNotices)
      .where(whereClause),
  ]);

  const total = Number(countResult[0]?.count ?? 0);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getProcurementNoticeById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(procurementNotices)
    .where(eq(procurementNotices.id, id))
    .limit(1);

  return result[0];
}

export async function getProcurementNoticeByIdentifier(identifier: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(procurementNotices)
    .where(eq(procurementNotices.identifier, identifier))
    .limit(1);

  return result[0];
}

// Data sync log queries
export async function createDataSyncLog(log: InsertDataSyncLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(dataSyncLog).values(log);
  return result;
}

export async function updateDataSyncLog(id: number, updates: Partial<InsertDataSyncLog>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(dataSyncLog).set(updates).where(eq(dataSyncLog.id, id));
}

export async function getLatestDataSync() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(dataSyncLog)
    .orderBy(desc(dataSyncLog.createdAt))
    .limit(1);

  return result[0];
}

export async function getDataSyncHistory(limit = 10) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(dataSyncLog)
    .orderBy(desc(dataSyncLog.createdAt))
    .limit(limit);
}
