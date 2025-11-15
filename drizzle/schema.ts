import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, datetime } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Procurement notices from Latvian open data
 */
export const procurementNotices = mysqlTable("procurement_notices", {
  id: int("id").autoincrement().primaryKey(),
  identifier: varchar("identifier", { length: 255 }).notNull().unique(),
  countryCode: varchar("countryCode", { length: 3 }).notNull().default("LVA"),
  name: text("name").notNull(),
  description: text("description"),
  noticeType: varchar("noticeType", { length: 100 }),
  formType: varchar("formType", { length: 100 }),
  cpvType: varchar("cpvType", { length: 50 }),
  mainNatureType: varchar("mainNatureType", { length: 50 }),
  procedureType: varchar("procedureType", { length: 100 }),
  procedureLegalBasis: varchar("procedureLegalBasis", { length: 100 }),
  
  // Organization data
  organizationName: text("organizationName"),
  organizationIdentifier: varchar("organizationIdentifier", { length: 100 }),
  organizationCity: varchar("organizationCity", { length: 255 }),
  organizationEmail: varchar("organizationEmail", { length: 320 }),
  
  // Contact point
  contactName: text("contactName"),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactTelephone: varchar("contactTelephone", { length: 50 }),
  
  // Dates
  publicOpeningDate: datetime("publicOpeningDate"),
  deadlineReceiptTendersDate: datetime("deadlineReceiptTendersDate"),
  
  // URLs
  documentsURL: text("documentsURL"),
  submissionURL: text("submissionURL"),
  
  // Estimated value
  estimatedValue: varchar("estimatedValue", { length: 50 }),
  
  // Full JSON data for reference
  rawData: text("rawData"),
  
  // Metadata
  clonedFrom: varchar("clonedFrom", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProcurementNotice = typeof procurementNotices.$inferSelect;
export type InsertProcurementNotice = typeof procurementNotices.$inferInsert;

/**
 * Track data synchronization from open data service
 */
export const dataSyncLog = mysqlTable("data_sync_log", {
  id: int("id").autoincrement().primaryKey(),
  syncDate: datetime("syncDate").notNull(),
  fileUrl: text("fileUrl").notNull(),
  recordsProcessed: int("recordsProcessed").notNull().default(0),
  recordsAdded: int("recordsAdded").notNull().default(0),
  recordsUpdated: int("recordsUpdated").notNull().default(0),
  status: mysqlEnum("status", ["success", "failed", "in_progress"]).notNull(),
  errorMessage: text("errorMessage"),
  startedAt: timestamp("startedAt").notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DataSyncLog = typeof dataSyncLog.$inferSelect;
export type InsertDataSyncLog = typeof dataSyncLog.$inferInsert;
