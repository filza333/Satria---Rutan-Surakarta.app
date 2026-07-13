import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name'),
  role: text('role').default('Operator'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const legalAidRequests = pgTable('legal_aid_requests', {
  id: serial('id').primaryKey(),
  requestId: text('request_id').notNull().unique(),
  name: text('name').notNull(),
  nik: text('nik').notNull(),
  email: text('email'),
  phone: text('phone').notNull(),
  address: text('address').notNull(),
  category: text('category').notNull(),
  chronology: text('chronology').notNull(),
  status: text('status').notNull(),
  statusRemarks: text('status_remarks').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  assignedLawyer: text('assigned_lawyer'),
  evidenceFileName: text('evidence_file_name'),
  evidenceFileSize: text('evidence_file_size'),
});

export const digitalArchives = pgTable('digital_archives', {
  id: serial('id').primaryKey(),
  archiveId: text('archive_id').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  uploadedBy: text('uploaded_by').notNull(),
  uploadedAt: text('uploaded_at').notNull(),
  fileSize: text('file_size').notNull(),
  downloadUrl: text('download_url'),
  tags: text('tags').array(),
});

export const usersRelations = relations(users, () => ({}));
