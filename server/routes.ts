import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import * as plzApi from "./services/plzApi";
import { insertTariffSchema, updateTariffSchema, updatePricingSettingsSchema, calculateParcelPriceSchema } from "@shared/schema";
import { z } from "zod";
import { PricingCalculator, type PackageInput } from "./services/pricingCalculations";

export async function registerRoutes(app: Express): Promise<Server> {
  // PLZ API Routes - Postal code and locality search for DE/AT/CH
  app.get("/api/plz/localities/postalcode", async (req, res) => {
    try {
      const { country, postalCode } = req.query;
      
      if (!country || !postalCode) {
        return res.status(400).json({ error: "country and postalCode are required" });
      }

      const results = await plzApi.searchLocalitiesByPostalCode(
        country as plzApi.Country,
        postalCode as string,
        1,
        20
      );

      res.json(results);
    } catch (error) {
      console.error("PLZ API error:", error);
      res.status(500).json({ error: "Postal code search failed" });
    }
  });

  app.get("/api/plz/localities/name", async (req, res) => {
    try {
      const { country, name } = req.query;
      
      if (!country || !name) {
        return res.status(400).json({ error: "country and name are required" });
      }

      const results = await plzApi.searchLocalitiesByName(
        country as plzApi.Country,
        name as string,
        1,
        20
      );

      res.json(results);
    } catch (error) {
      console.error("PLZ API error:", error);
      res.status(500).json({ error: "Locality search failed" });
    }
  });

  app.get("/api/plz/fulltext", async (req, res) => {
    try {
      const { country, searchTerm } = req.query;
      
      if (!country || !searchTerm) {
        return res.status(400).json({ error: "country and searchTerm are required" });
      }

      const results = await plzApi.fullTextSearch(
        country as plzApi.Country,
        searchTerm as string,
        1,
        20
      );

      res.json(results);
    } catch (error) {
      console.error("PLZ API error:", error);
      res.status(500).json({ error: "Full-text search failed" });
    }
  });

  app.get("/api/plz/streets", async (req, res) => {
    try {
      const { country, name, postalCode, locality } = req.query;
      
      if (!country) {
        return res.status(400).json({ error: "country is required" });
      }

      const results = await plzApi.searchStreets(
        country as plzApi.Country,
        {
          name: name as string | undefined,
          postalCode: postalCode as string | undefined,
          locality: locality as string | undefined,
        },
        1,
        20
      );

      res.json(results);
    } catch (error) {
      console.error("PLZ API error:", error);
      res.status(500).json({ error: "Street search failed" });
    }
  });

  // ORS Distance Calculation Route
  app.post("/api/ors/distance", async (req, res) => {
    try {
      const { fromAddress, toAddress } = req.body;
      
      if (!fromAddress || !toAddress) {
        return res.status(400).json({ error: "fromAddress and toAddress are required" });
      }

      const ORS_KEY = process.env.ORS_KEY;
      if (!ORS_KEY) {
        return res.status(500).json({ error: "ORS_KEY not configured" });
      }

      // Geocode addresses using ORS
      const geocodeFrom = await fetch(
        `https://api.openrouteservice.org/geocode/search?api_key=${ORS_KEY}&text=${encodeURIComponent(fromAddress)}`
      );
      const geocodeTo = await fetch(
        `https://api.openrouteservice.org/geocode/search?api_key=${ORS_KEY}&text=${encodeURIComponent(toAddress)}`
      );

      const fromData = await geocodeFrom.json();
      const toData = await geocodeTo.json();

      if (!fromData.features?.[0] || !toData.features?.[0]) {
        return res.status(404).json({ error: "Address not found" });
      }

      const fromCoords = fromData.features[0].geometry.coordinates;
      const toCoords = toData.features[0].geometry.coordinates;

      // Calculate route distance using ORS Directions API
      const directionsResponse = await fetch(
        `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${ORS_KEY}&start=${fromCoords[0]},${fromCoords[1]}&end=${toCoords[0]},${toCoords[1]}`
      );

      const directionsData = await directionsResponse.json();

      if (!directionsData.features?.[0]?.properties?.segments?.[0]?.distance) {
        return res.status(500).json({ error: "Could not calculate distance" });
      }

      const distanceMeters = directionsData.features[0].properties.segments[0].distance;
      const distanceKm = Math.round(distanceMeters / 1000);

      res.json({ 
        distance: distanceKm,
        fromCoords,
        toCoords,
        fromAddress: fromData.features[0].properties.label,
        toAddress: toData.features[0].properties.label
      });

    } catch (error) {
      console.error("ORS distance calculation error:", error);
      res.status(500).json({ error: "Distance calculation failed" });
    }
  });

  // Tariff CRUD Routes
  app.get("/api/tariffs", async (req, res) => {
    try {
      const tariffs = await storage.getTariffs();
      res.json(tariffs);
    } catch (error) {
      console.error("Get tariffs error:", error);
      res.status(500).json({ error: "Failed to get tariffs" });
    }
  });

  app.get("/api/tariffs/:id", async (req, res) => {
    try {
      const tariff = await storage.getTariffById(req.params.id);
      if (!tariff) {
        return res.status(404).json({ error: "Tariff not found" });
      }
      res.json(tariff);
    } catch (error) {
      console.error("Get tariff error:", error);
      res.status(500).json({ error: "Failed to get tariff" });
    }
  });

  app.post("/api/tariffs", async (req, res) => {
    try {
      const validatedData = insertTariffSchema.parse(req.body);
      const tariff = await storage.createTariff(validatedData);
      res.status(201).json(tariff);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Create tariff error:", error);
      res.status(500).json({ error: "Failed to create tariff" });
    }
  });

  app.patch("/api/tariffs/:id", async (req, res) => {
    try {
      const validatedData = updateTariffSchema.parse(req.body);
      const tariff = await storage.updateTariff(req.params.id, validatedData);
      if (!tariff) {
        return res.status(404).json({ error: "Tariff not found" });
      }
      res.json(tariff);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Update tariff error:", error);
      res.status(500).json({ error: "Failed to update tariff" });
    }
  });

  app.delete("/api/tariffs/:id", async (req, res) => {
    try {
      await storage.deleteTariff(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Delete tariff error:", error);
      res.status(500).json({ error: "Failed to delete tariff" });
    }
  });

  // Pricing Settings Routes
  app.get("/api/pricing-settings", async (req, res) => {
    try {
      const settings = await storage.getPricingSettings();
      res.json(settings);
    } catch (error) {
      console.error("Get pricing settings error:", error);
      res.status(500).json({ error: "Failed to get pricing settings" });
    }
  });

  app.patch("/api/pricing-settings", async (req, res) => {
    try {
      const validatedData = updatePricingSettingsSchema.parse(req.body);
      const settings = await storage.updatePricingSettings(validatedData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Update pricing settings error:", error);
      res.status(500).json({ error: "Failed to update pricing settings" });
    }
  });

  // Parcel Price Calculation Route
  app.post("/api/calculate-parcel-price", async (req, res) => {
    try {
      const validatedData = calculateParcelPriceSchema.parse(req.body);

      const settings = await storage.getPricingSettings();
      const calculator = new PricingCalculator(settings);
      
      const result = calculator.calculateTotal(validatedData.packages);
      
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      console.error("Calculate parcel price error:", error);
      res.status(500).json({ error: "Failed to calculate parcel price" });
    }
  });

  // Direct Delivery Price Calculation Route
  app.post("/api/calculate-price", async (req, res) => {
    try {
      const { tariffId, distance, weight, pieces } = req.body;

      if (!tariffId) {
        return res.status(400).json({ error: "tariffId is required" });
      }

      const tariff = await storage.getTariffById(tariffId);
      if (!tariff) {
        return res.status(404).json({ error: "Tariff not found" });
      }

      if (!tariff.active) {
        return res.status(400).json({ error: "Tariff is not active" });
      }

      const basePrice = parseFloat(tariff.basePrice);
      let calculatedPrice = basePrice;
      let variableCost = 0;

      switch (tariff.type) {
        case "km":
          if (!distance) {
            return res.status(400).json({ error: "distance is required for km-based tariffs" });
          }
          if (!tariff.pricePerKm) {
            return res.status(400).json({ error: "Tariff has no pricePerKm configured" });
          }
          variableCost = distance * parseFloat(tariff.pricePerKm);
          calculatedPrice = basePrice + variableCost;
          break;
        
        case "weight":
          if (!weight) {
            return res.status(400).json({ error: "weight is required for weight-based tariffs" });
          }
          if (!tariff.pricePerKg) {
            return res.status(400).json({ error: "Tariff has no pricePerKg configured" });
          }
          variableCost = weight * parseFloat(tariff.pricePerKg);
          calculatedPrice = basePrice + variableCost;
          break;
        
        case "zone":
          calculatedPrice = basePrice;
          break;
        
        case "fixed":
          calculatedPrice = basePrice;
          break;
        
        default:
          return res.status(400).json({ error: "Invalid tariff type" });
      }

      const roundedPrice = Math.round(calculatedPrice * 100) / 100;
      const vat = Math.round(roundedPrice * 19) / 100;
      const total = Math.round((roundedPrice + vat) * 100) / 100;

      res.json({
        tariff: tariff.name,
        basePrice,
        variableCost,
        calculatedPrice: roundedPrice,
        vat,
        total,
        breakdown: {
          distance: distance || null,
          weight: weight || null,
          pieces: pieces || null,
          type: tariff.type
        }
      });
    } catch (error) {
      console.error("Calculate price error:", error);
      res.status(500).json({ error: "Failed to calculate price" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
