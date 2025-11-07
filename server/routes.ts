import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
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

  const httpServer = createServer(app);

  return httpServer;
}
