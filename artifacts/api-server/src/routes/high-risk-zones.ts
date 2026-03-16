import { Router } from "express";

const router = Router();

const HIGH_RISK_ZONES = [
  { id: 1, county: "Tana River", name: "Tana River Flood Plain", latitude: -1.228, longitude: 40.032, riskLevel: "High", disasterType: "Flood", radius: 25, affectedPopulation: 42000 },
  { id: 2, county: "Turkana", name: "Turkana Drought Zone", latitude: 3.116, longitude: 35.596, riskLevel: "High", disasterType: "Drought", radius: 80, affectedPopulation: 115000 },
  { id: 3, county: "Garissa", name: "Garissa Flood Risk Area", latitude: -0.455, longitude: 39.646, riskLevel: "High", disasterType: "Flood", radius: 30, affectedPopulation: 55000 },
  { id: 4, county: "Marsabit", name: "Marsabit Drought Region", latitude: 2.335, longitude: 37.989, riskLevel: "High", disasterType: "Drought", radius: 60, affectedPopulation: 35000 },
  { id: 5, county: "Wajir", name: "Wajir Arid Zone", latitude: 1.746, longitude: 40.058, riskLevel: "High", disasterType: "Drought", radius: 70, affectedPopulation: 78000 },
  { id: 6, county: "Mandera", name: "Mandera Drought Zone", latitude: 3.937, longitude: 41.856, riskLevel: "High", disasterType: "Drought", radius: 65, affectedPopulation: 90000 },
  { id: 7, county: "Kisumu", name: "Lake Victoria Flood Zone", latitude: -0.091, longitude: 34.768, riskLevel: "Medium", disasterType: "Flood", radius: 20, affectedPopulation: 65000 },
  { id: 8, county: "West Pokot", name: "Pokot Hills Landslide Zone", latitude: 1.621, longitude: 35.261, riskLevel: "High", disasterType: "Landslide", radius: 15, affectedPopulation: 28000 },
  { id: 9, county: "Elgeyo-Marakwet", name: "Kerio Valley Landslide Risk", latitude: 0.773, longitude: 35.604, riskLevel: "Medium", disasterType: "Landslide", radius: 18, affectedPopulation: 22000 },
  { id: 10, county: "Kilifi", name: "Kilifi Coastal Storm Zone", latitude: -3.631, longitude: 39.851, riskLevel: "Medium", disasterType: "Storm", radius: 22, affectedPopulation: 48000 },
  { id: 11, county: "Kwale", name: "Kwale Coastal Flood Risk", latitude: -4.175, longitude: 39.452, riskLevel: "Medium", disasterType: "Flood", radius: 18, affectedPopulation: 32000 },
  { id: 12, county: "Meru", name: "Mt. Kenya Flash Flood Zone", latitude: 0.047, longitude: 37.649, riskLevel: "Medium", disasterType: "Flood", radius: 12, affectedPopulation: 25000 },
  { id: 13, county: "Nairobi", name: "Kibera Flood Risk Zone", latitude: -1.313, longitude: 36.784, riskLevel: "Medium", disasterType: "Flood", radius: 8, affectedPopulation: 180000 },
  { id: 14, county: "Isiolo", name: "Isiolo Drought Zone", latitude: 0.355, longitude: 37.583, riskLevel: "Medium", disasterType: "Drought", radius: 45, affectedPopulation: 42000 },
  { id: 15, county: "Lamu", name: "Lamu Island Storm Risk", latitude: -2.268, longitude: 40.902, riskLevel: "Low", disasterType: "Storm", radius: 10, affectedPopulation: 12000 },
];

router.get("/high-risk-zones", (req, res) => {
  res.json(HIGH_RISK_ZONES);
});

export default router;
