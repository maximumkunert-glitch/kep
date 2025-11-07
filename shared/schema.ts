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

export const pricingSettings = pgTable("pricing_settings", {
  id: varchar("id").primaryKey().default("default"),
  
  // Global surcharges
  fuelPercent: decimal("fuel_percent", { precision: 5, scale: 2 }).notNull().default("11.0"),
  tollPercent: decimal("toll_percent", { precision: 5, scale: 2 }).notNull().default("8.0"),
  vatPercent: decimal("vat_percent", { precision: 5, scale: 2 }).notNull().default("19.0"),
  volumetricFactor: decimal("volumetric_factor", { precision: 5, scale: 0 }).notNull().default("150"),
  
  // Paketdienst settings
  pkgBrackets: text("pkg_brackets").notNull().default(JSON.stringify([
    { maxWeight: 5, price: 5.50 },
    { maxWeight: 10, price: 7.00 },
    { maxWeight: 20, price: 9.50 },
    { maxWeight: 31.5, price: 13.00 },
    { maxWeight: 999999, pricePerKg: 0.50, basePrice: 13.00, threshold: 31.5 }
  ])),
  pkgPrivate: decimal("pkg_private", { precision: 10, scale: 2 }).notNull().default("1.50"),
  pkgIsland: decimal("pkg_island", { precision: 10, scale: 2 }).notNull().default("15.00"),
  pkgBulky: decimal("pkg_bulky", { precision: 10, scale: 2 }).notNull().default("15.00"),
  
  // OverNight (ON) settings
  onBase: decimal("on_base", { precision: 10, scale: 2 }).notNull().default("21.00"),
  onKgAbove4: decimal("on_kg_above_4", { precision: 10, scale: 2 }).notNull().default("1.90"),
  onThreshold: decimal("on_threshold", { precision: 5, scale: 2 }).notNull().default("3.0"),
  onVolFactor: decimal("on_vol_factor", { precision: 5, scale: 0 }).notNull().default("168"),
  onBy12: decimal("on_by_12", { precision: 10, scale: 2 }).notNull().default("12.50"),
  onBy10: decimal("on_by_10", { precision: 10, scale: 2 }).notNull().default("17.50"),
  onBy9: decimal("on_by_9", { precision: 10, scale: 2 }).notNull().default("30.00"),
  onPrivate: decimal("on_private", { precision: 10, scale: 2 }).notNull().default("3.50"),
  onXL: decimal("on_xl", { precision: 10, scale: 2 }).notNull().default("8.00"),
  onXXL: decimal("on_xxl", { precision: 10, scale: 2 }).notNull().default("20.00"),
  onXXXL: decimal("on_xxxl", { precision: 10, scale: 2 }).notNull().default("45.00"),
  onGurt3: decimal("on_gurt_3", { precision: 10, scale: 2 }).notNull().default("10.00"),
  onGurt4: decimal("on_gurt_4", { precision: 10, scale: 2 }).notNull().default("15.00"),
  onGurt5: decimal("on_gurt_5", { precision: 10, scale: 2 }).notNull().default("45.00"),
  
  // Stückgut settings
  sgNotBand: decimal("sg_not_band", { precision: 10, scale: 2 }).notNull().default("25.00"),
  sgNotStack: decimal("sg_not_stack", { precision: 10, scale: 2 }).notNull().default("75.00"),
  sgPickup: decimal("sg_pickup", { precision: 10, scale: 2 }).notNull().default("20.00"),
  sgPrivate: decimal("sg_private", { precision: 10, scale: 2 }).notNull().default("13.50"),
  sgAppointment: decimal("sg_appointment", { precision: 10, scale: 2 }).notNull().default("35.00"),
  sgSperrig: decimal("sg_sperrig", { precision: 10, scale: 2 }).notNull().default("25.00"),
  sgXL: decimal("sg_xl", { precision: 10, scale: 2 }).notNull().default("10.00"),
  sgXXL: decimal("sg_xxl", { precision: 10, scale: 2 }).notNull().default("32.50"),
  sgXXXL: decimal("sg_xxxl", { precision: 10, scale: 2 }).notNull().default("45.00"),
  sgGurt3: decimal("sg_gurt_3", { precision: 10, scale: 2 }).notNull().default("10.00"),
  sgGurt4: decimal("sg_gurt_4", { precision: 10, scale: 2 }).notNull().default("15.00"),
  sgGurt5: decimal("sg_gurt_5", { precision: 10, scale: 2 }).notNull().default("45.00"),
  
  sgBrackets: text("sg_brackets").notNull().default(JSON.stringify([
    { maxWeight: 50, price: 18.00 },
    { maxWeight: 100, price: 24.00 },
    { maxWeight: 150, price: 32.00 },
    { maxWeight: 200, price: 42.00 },
    { maxWeight: 300, price: 58.00 },
    { maxWeight: 500, price: 85.00 },
    { maxWeight: 700, price: 115.00 },
    { maxWeight: 1000, price: 155.00 },
    { maxWeight: 999999, pricePerKg: 0.15, basePrice: 155.00, threshold: 1000 }
  ])),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPricingSettingsSchema = createInsertSchema(pricingSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updatePricingSettingsSchema = insertPricingSettingsSchema.partial().extend({
  fuelPercent: z.string().or(z.number()).transform(val => String(val)).optional(),
  tollPercent: z.string().or(z.number()).transform(val => String(val)).optional(),
  vatPercent: z.string().or(z.number()).transform(val => String(val)).optional(),
  volumetricFactor: z.string().or(z.number()).transform(val => String(val)).optional(),
  pkgPrivate: z.string().or(z.number()).transform(val => String(val)).optional(),
  pkgIsland: z.string().or(z.number()).transform(val => String(val)).optional(),
  pkgBulky: z.string().or(z.number()).transform(val => String(val)).optional(),
  onBase: z.string().or(z.number()).transform(val => String(val)).optional(),
  onKgAbove4: z.string().or(z.number()).transform(val => String(val)).optional(),
  onThreshold: z.string().or(z.number()).transform(val => String(val)).optional(),
  onVolFactor: z.string().or(z.number()).transform(val => String(val)).optional(),
  onBy12: z.string().or(z.number()).transform(val => String(val)).optional(),
  onBy10: z.string().or(z.number()).transform(val => String(val)).optional(),
  onBy9: z.string().or(z.number()).transform(val => String(val)).optional(),
  onPrivate: z.string().or(z.number()).transform(val => String(val)).optional(),
  onXL: z.string().or(z.number()).transform(val => String(val)).optional(),
  onXXL: z.string().or(z.number()).transform(val => String(val)).optional(),
  onXXXL: z.string().or(z.number()).transform(val => String(val)).optional(),
  onGurt3: z.string().or(z.number()).transform(val => String(val)).optional(),
  onGurt4: z.string().or(z.number()).transform(val => String(val)).optional(),
  onGurt5: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgNotBand: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgNotStack: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgPickup: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgPrivate: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgAppointment: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgSperrig: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgXL: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgXXL: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgXXXL: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgGurt3: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgGurt4: z.string().or(z.number()).transform(val => String(val)).optional(),
  sgGurt5: z.string().or(z.number()).transform(val => String(val)).optional(),
});

export type InsertPricingSettings = z.infer<typeof insertPricingSettingsSchema>;
export type UpdatePricingSettings = z.infer<typeof updatePricingSettingsSchema>;
export type PricingSettings = typeof pricingSettings.$inferSelect;

export const packageInputSchema = z.object({
  service: z.enum(["PAKET", "ON", "SG_P", "SG_PAL"]),
  weight: z.number().min(0, "Weight must be non-negative"),
  length: z.number().min(0, "Length must be non-negative"),
  width: z.number().min(0, "Width must be non-negative"),
  height: z.number().min(0, "Height must be non-negative"),
  isPrivate: z.boolean().optional().default(false),
  isIsland: z.boolean().optional().default(false),
  isBulky: z.boolean().optional().default(false),
  isAppointment: z.boolean().optional().default(false),
  isPickup: z.boolean().optional().default(false),
  notBand: z.boolean().optional().default(false),
  notStack: z.boolean().optional().default(false),
});

export const calculateParcelPriceSchema = z.object({
  packages: z.array(packageInputSchema).min(1, "At least one package is required"),
});
