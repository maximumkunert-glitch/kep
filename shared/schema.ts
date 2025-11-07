import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, decimal, jsonb } from "drizzle-orm/pg-core";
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

export const tariffTypeEnum = ["km", "weight", "zone", "fixed"] as const;

export const tariffs = pgTable("tariffs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull().default("0"),
  pricePerKm: decimal("price_per_km", { precision: 10, scale: 2 }),
  pricePerKg: decimal("price_per_kg", { precision: 10, scale: 2 }),
  zones: jsonb("zones"),
  surcharges: jsonb("surcharges"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTariffSchema = createInsertSchema(tariffs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  type: z.enum(tariffTypeEnum),
  name: z.string().min(1, "Name is required"),
  basePrice: z.string().or(z.number()).transform(val => String(val)),
  pricePerKm: z.string().or(z.number()).transform(val => val ? String(val) : null).nullable().optional(),
  pricePerKg: z.string().or(z.number()).transform(val => val ? String(val) : null).nullable().optional(),
}).refine((data) => {
  if (data.type === "km" && !data.pricePerKm) {
    return false;
  }
  if (data.type === "weight" && !data.pricePerKg) {
    return false;
  }
  return true;
}, {
  message: "km tariffs require pricePerKm, weight tariffs require pricePerKg"
});

export const updateTariffSchema = createInsertSchema(tariffs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  type: z.enum(tariffTypeEnum).optional(),
  name: z.string().min(1, "Name is required").optional(),
  basePrice: z.string().or(z.number()).transform(val => String(val)).optional(),
  pricePerKm: z.string().or(z.number()).transform(val => val ? String(val) : null).nullable().optional(),
  pricePerKg: z.string().or(z.number()).transform(val => val ? String(val) : null).nullable().optional(),
  active: z.boolean().optional(),
}).partial();

export type InsertTariff = z.infer<typeof insertTariffSchema>;
export type UpdateTariff = z.infer<typeof updateTariffSchema>;
export type Tariff = typeof tariffs.$inferSelect;
