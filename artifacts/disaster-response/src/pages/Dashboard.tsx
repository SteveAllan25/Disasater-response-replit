import { 
  useGetDashboardStats, 
  useGetWeatherData 
} from "@workspace/api-client-react";
import { LoadingState, ErrorState } from "@/components/ui/LoadingState";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend 
} from "recharts";
import { 
  AlertTriangle, 
  MapPin, 
  FileWarning, 
  TrendingUp,
  Thermometer,
  Wind,
  Droplets,
  CloudRain
} from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading: isStatsLoading, error: statsError } = useGetDashboardStats();
  const { data: weather, isLoading: isWeatherLoading } = useGetWeatherData({ county: "Nairobi" }); // Defaulting to Nairobi for overview

  if (isStatsLoading) return <LoadingState message="Loading dashboard statistics..." />;
  if (statsError || !stats) return <ErrorState message="Could not load dashboard data." />;

  const getRiskColor = (level: string) => {
    switch (level) {
      case "High": return "text-destructive bg-destructive/10 border-destructive/20";
      case "Medium": return "text-amber-600 bg-amber-500/10 border-amber-500/20";
      case "Low": return "text-emerald-600 bg-emerald-500/10 border-emerald-500/20";
      default: return "text-muted-foreground bg-muted";
    }
  };

  const statCards = [
    { title: "Active Alerts", value: stats.totalAlerts, icon: AlertTriangle, color: "text-rose-500", bg: "bg-rose-500/10" },
    { title: "High Risk Zones", value: stats.activeHighRiskZones, icon: MapPin, color: "text-amber-500", bg: "bg-amber-500/10" },
    { title: "Incident Reports", value: stats.totalReports, icon: FileWarning, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Avg Risk Score", value: stats.averageRiskScore.toFixed(1), icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Situation Overview</h1>
        <p className="text-muted-foreground mt-1">Real-time disaster risk and response metrics across Kenya.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-card p-6 rounded-2xl shadow-sm border hover:shadow-md transition-all duration-300">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                <h3 className="text-3xl font-bold mt-2 text-foreground">{card.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${card.bg}`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Charts Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Disaster Frequency Chart */}
          <div className="bg-card p-6 rounded-2xl shadow-sm border">
            <h3 className="text-lg font-bold mb-6">Disaster Incidents by Type</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.disasterFrequency} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="disasterType" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} />
                  <Tooltip 
                    cursor={{fill: 'hsl(var(--muted))'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Weather Forecast (if available) */}
          {!isWeatherLoading && weather && weather.length > 0 && weather[0].forecastRainfall && (
            <div className="bg-card p-6 rounded-2xl shadow-sm border">
              <h3 className="text-lg font-bold mb-6">7-Day Rainfall Forecast ({weather[0].county})</h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weather[0].forecastRainfall} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))'}} />
                    <Tooltip 
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                    />
                    <Line type="monotone" dataKey="rainfall" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: 'white'}} activeDot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Side Column */}
        <div className="space-y-8">
          {/* Current Weather Snapshot */}
          {!isWeatherLoading && weather && weather.length > 0 && (
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
              <h3 className="font-bold opacity-90 mb-4 flex items-center gap-2">
                <CloudRain className="w-5 h-5" />
                Weather Watch: {weather[0].county}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-white/80 mb-1">
                    <Thermometer className="w-4 h-4" />
                    <span className="text-xs font-medium">Temp</span>
                  </div>
                  <p className="text-2xl font-bold">{weather[0].temperature}°C</p>
                </div>
                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-white/80 mb-1">
                    <Droplets className="w-4 h-4" />
                    <span className="text-xs font-medium">Humidity</span>
                  </div>
                  <p className="text-2xl font-bold">{weather[0].humidity}%</p>
                </div>
                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-white/80 mb-1">
                    <Wind className="w-4 h-4" />
                    <span className="text-xs font-medium">Wind</span>
                  </div>
                  <p className="text-xl font-bold">{weather[0].windSpeed} km/h</p>
                </div>
                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-white/80 mb-1">
                    <CloudRain className="w-4 h-4" />
                    <span className="text-xs font-medium">Rain</span>
                  </div>
                  <p className="text-xl font-bold">{weather[0].rainfall} mm</p>
                </div>
              </div>
            </div>
          )}

          {/* County Risk Summary */}
          <div className="bg-card rounded-2xl shadow-sm border overflow-hidden flex flex-col h-[400px]">
            <div className="p-6 border-b border-border/50 bg-muted/30">
              <h3 className="text-lg font-bold">County Risk Watchlist</h3>
            </div>
            <div className="overflow-y-auto flex-1 p-2">
              <div className="space-y-1">
                {stats.countyRiskSummary.map((county, i) => (
                  <div key={i} className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-xl transition-colors">
                    <span className="font-medium text-foreground">{county.county}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold opacity-70">{county.riskScore}/100</span>
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${getRiskColor(county.riskLevel)}`}>
                        {county.riskLevel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
