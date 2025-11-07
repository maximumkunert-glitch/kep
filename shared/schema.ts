import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  status: text("status").notNull().default("Neu"),
  
  // Sender
  senderFirma1: text("sender_firma1"),
  senderFirma2: text("sender_firma2"),
  senderStrasse: text("sender_strasse"),
  senderNr: text("sender_nr"),
  senderLand: text("sender_land"),
  senderPlz: text("sender_plz"),
  senderOrt: text("sender_ort"),
  senderMobil: text("sender_mobil"),
  senderTelefon: text("sender_telefon"),
  senderEmail: text("sender_email"),
  senderFax: text("sender_fax"),
  
  // Receiver
  receiverFirma1: text("receiver_firma1"),
  receiverFirma2: text("receiver_firma2"),
  receiverStrasse: text("receiver_strasse"),
  receiverNr: text("receiver_nr"),
  receiverLand: text("receiver_land"),
  receiverPlz: text("receiver_plz"),
  receiverOrt: text("receiver_ort"),
  receiverMobil: text("receiver_mobil"),
  receiverTelefon: text("receiver_telefon"),
  receiverEmail: text("receiver_email"),
  receiverFax: text("receiver_fax"),
  
  // Service/System
  service: text("service"),
  fahrzeug: text("fahrzeug"),
  km: text("km"),
  stueck: text("stueck"),
  abholDatum: text("abhol_datum"),
  zustellDatum: text("zustell_datum"),
  
  // Pricing
  verkaufspreis: text("verkaufspreis"),
  verkaufsZuschlag: text("verkaufs_zuschlag"),
  verkaufsBetrag: text("verkaufs_betrag"),
  verkaufsGesamt: text("verkaufs_gesamt"),
  verkaufsMwst: text("verkaufs_mwst"),
  verkaufsEnd: text("verkaufs_end"),
  
  kurierKosten: text("kurier_kosten"),
  kurierCheck: boolean("kurier_check").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;
