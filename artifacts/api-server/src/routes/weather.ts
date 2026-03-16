import { Router } from "express";

const router = Router();

const KENYA_WEATHER: Record<string, { temperature: number; humidity: number; rainfall: number; windSpeed: number; condition: string }> = {
  "Nairobi": { temperature: 22, humidity: 64, rainfall: 8.2, windSpeed: 18, condition: "Partly Cloudy" },
  "Mombasa": { temperature: 30, humidity: 78, rainfall: 15.4, windSpeed: 22, condition: "Humid & Cloudy" },
  "Kisumu": { temperature: 28, humidity: 72, rainfall: 22.1, windSpeed: 15, condition: "Cloudy with Rain" },
  "Nakuru": { temperature: 20, humidity: 60, rainfall: 5.1, windSpeed: 12, condition: "Clear" },
  "Eldoret": { temperature: 18, humidity: 68, rainfall: 12.3, windSpeed: 20, condition: "Overcast" },
  "Garissa": { temperature: 38, humidity: 24, rainfall: 0.5, windSpeed: 28, condition: "Hot & Dry" },
  "Turkana": { temperature: 40, humidity: 18, rainfall: 0.2, windSpeed: 32, condition: "Very Hot & Dry" },
  "Mandera": { temperature: 39, humidity: 22, rainfall: 0.3, windSpeed: 30, condition: "Extremely Hot" },
  "Wajir": { temperature: 37, humidity: 26, rainfall: 0.8, windSpeed: 27, condition: "Hot & Dry" },
  "Marsabit": { temperature: 28, humidity: 40, rainfall: 2.1, windSpeed: 24, condition: "Dry & Windy" },
  "Kitui": { temperature: 30, humidity: 50, rainfall: 3.5, windSpeed: 16, condition: "Partly Cloudy" },
  "Kwale": { temperature: 29, humidity: 75, rainfall: 18.2, windSpeed: 20, condition: "Humid" },
  "Kilifi": { temperature: 31, humidity: 76, rainfall: 19.0, windSpeed: 19, condition: "Coastal Humid" },
  "Tana River": { temperature: 35, humidity: 45, rainfall: 4.2, windSpeed: 22, condition: "Hot" },
  "Lamu": { temperature: 30, humidity: 79, rainfall: 16.8, windSpeed: 18, condition: "Humid & Overcast" },
};

function generateForecast(baseRainfall: number): Array<{ date: string; rainfall: number }> {
  const forecast = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const variation = (Math.random() - 0.4) * baseRainfall * 0.8;
    forecast.push({
      date: d.toISOString().split("T")[0],
      rainfall: Math.max(0, Math.round((baseRainfall + variation) * 10) / 10),
    });
  }
  return forecast;
}

router.get("/weather", (req, res) => {
  const county = req.query.county as string | undefined;

  const entries = county && KENYA_WEATHER[county]
    ? [[county, KENYA_WEATHER[county]]]
    : Object.entries(KENYA_WEATHER);

  const result = entries.map(([c, w]: [string, typeof KENYA_WEATHER[string]]) => ({
    county: c,
    temperature: Math.round((w.temperature + (Math.random() - 0.5) * 2) * 10) / 10,
    humidity: Math.round((w.humidity + (Math.random() - 0.5) * 5) * 10) / 10,
    rainfall: Math.round((w.rainfall + (Math.random() - 0.5) * 3) * 10) / 10,
    windSpeed: Math.round((w.windSpeed + (Math.random() - 0.5) * 4) * 10) / 10,
    condition: w.condition,
    forecastRainfall: generateForecast(w.rainfall),
    updatedAt: new Date().toISOString(),
  }));

  res.json(result);
});

export default router;
