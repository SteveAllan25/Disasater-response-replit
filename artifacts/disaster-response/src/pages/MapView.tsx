import { useEffect } from "react";
import { useListHighRiskZones, useListReports } from "@workspace/api-client-react";
import { LoadingState } from "@/components/ui/LoadingState";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function MapView() {
  const { data: zones, isLoading: zonesLoading } = useListHighRiskZones();
  const { data: reports, isLoading: reportsLoading } = useListReports();

  if (zonesLoading || reportsLoading) return <LoadingState message="Initializing interactive map..." />;

  const getRiskColor = (level: string) => {
    switch (level) {
      case "High": return "#ef4444"; // rose-500
      case "Medium": return "#f59e0b"; // amber-500
      case "Low": return "#10b981"; // emerald-500
      default: return "#6b7280";
    }
  };

  const getReportColor = (severity: string) => {
    switch (severity) {
      case "Critical": return "#9f1239"; // rose-900
      case "High": return "#e11d48"; // rose-600
      case "Medium": return "#d97706"; // amber-600
      case "Low": return "#059669"; // emerald-600
      default: return "#4b5563";
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Interactive Risk Map</h1>
          <p className="text-muted-foreground mt-1">Live visualization of high-risk zones and reported incidents.</p>
        </div>
        
        <div className="hidden md:flex items-center gap-6 bg-card px-4 py-2 rounded-xl border shadow-sm text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-500"></div>
            <span className="font-medium">High Risk</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span className="font-medium">Medium Risk</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-rose-600 bg-white"></div>
            <span className="font-medium">Incidents</span>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-[500px] w-full rounded-2xl overflow-hidden border-2 border-border shadow-lg relative z-0">
        <MapContainer 
          center={[-0.0236, 37.9062]} // Center of Kenya
          zoom={6} 
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Render High Risk Zones */}
          {zones?.map((zone) => (
            <CircleMarker
              key={`zone-${zone.id}`}
              center={[zone.latitude, zone.longitude]}
              radius={Math.max(15, zone.radius * 2)} // Visual scaling
              pathOptions={{ 
                color: getRiskColor(zone.riskLevel),
                fillColor: getRiskColor(zone.riskLevel),
                fillOpacity: 0.3,
                weight: 2
              }}
            >
              <Popup className="rounded-xl">
                <div className="p-1">
                  <h3 className="font-bold text-lg">{zone.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{zone.county} County</p>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-semibold">Risk Level:</span> {zone.riskLevel}</p>
                    <p><span className="font-semibold">Disaster Type:</span> {zone.disasterType}</p>
                    <p><span className="font-semibold">Affected Pop:</span> {zone.affectedPopulation?.toLocaleString() || 'Unknown'}</p>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* Render Incident Reports */}
          {reports?.map((report) => (
            <CircleMarker
              key={`report-${report.id}`}
              center={[report.latitude, report.longitude]}
              radius={6}
              pathOptions={{ 
                color: getReportColor(report.severity),
                fillColor: '#ffffff',
                fillOpacity: 1,
                weight: 3
              }}
            >
              <Popup>
                <div className="p-1 max-w-[200px]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded-md text-xs font-bold uppercase">{report.hazardType}</span>
                    <span className="text-xs text-gray-500">{new Date(report.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm font-medium mb-1">{report.description}</p>
                  <p className="text-xs text-gray-600">Reported in {report.subCounty || report.county}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
