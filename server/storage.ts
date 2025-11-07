import { type User, type InsertUser, type Tariff, type InsertTariff, type UpdateTariff, type PricingSettings, type InsertPricingSettings, type UpdatePricingSettings } from "@shared/schema";
import { db } from "./db";
import { tariffs, pricingSettings } from "@shared/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Tariff methods
  getTariffs(): Promise<Tariff[]>;
  getTariffById(id: string): Promise<Tariff | undefined>;
  createTariff(tariff: InsertTariff): Promise<Tariff>;
  updateTariff(id: string, tariff: UpdateTariff): Promise<Tariff | undefined>;
  deleteTariff(id: string): Promise<void>;
  
  // Pricing Settings methods (singleton)
  getPricingSettings(): Promise<PricingSettings>;
  updatePricingSettings(settings: UpdatePricingSettings): Promise<PricingSettings>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getTariffs(): Promise<Tariff[]> {
    return await db.select().from(tariffs);
  }

  async getTariffById(id: string): Promise<Tariff | undefined> {
    const result = await db.select().from(tariffs).where(eq(tariffs.id, id));
    return result[0];
  }

  async createTariff(insertTariff: InsertTariff): Promise<Tariff> {
    const result = await db.insert(tariffs).values(insertTariff).returning();
    return result[0];
  }

  async updateTariff(id: string, updateData: UpdateTariff): Promise<Tariff | undefined> {
    const result = await db.update(tariffs).set(updateData).where(eq(tariffs.id, id)).returning();
    return result[0];
  }

  async deleteTariff(id: string): Promise<void> {
    await db.delete(tariffs).where(eq(tariffs.id, id));
  }
  
  async getPricingSettings(): Promise<PricingSettings> {
    const SINGLETON_ID = "default";
    const results = await db.select().from(pricingSettings).where(eq(pricingSettings.id, SINGLETON_ID));
    
    if (results.length === 0) {
      const defaultSettings = await db.insert(pricingSettings)
        .values({ id: SINGLETON_ID })
        .onConflictDoNothing()
        .returning();
      
      if (defaultSettings.length === 0) {
        const retryResults = await db.select().from(pricingSettings).where(eq(pricingSettings.id, SINGLETON_ID));
        return retryResults[0];
      }
      
      return defaultSettings[0];
    }
    
    return results[0];
  }
  
  async updatePricingSettings(updateData: UpdatePricingSettings): Promise<PricingSettings> {
    await this.getPricingSettings();
    
    const SINGLETON_ID = "default";
    const result = await db.update(pricingSettings)
      .set(updateData)
      .where(eq(pricingSettings.id, SINGLETON_ID))
      .returning();
    return result[0];
  }
}

export const storage = new MemStorage();
