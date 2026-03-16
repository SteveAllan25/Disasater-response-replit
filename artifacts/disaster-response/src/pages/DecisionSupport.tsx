import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreatePrediction, useListEvacuationRoutes } from "@workspace/api-client-react";
import { LoadingState } from "@/components/ui/LoadingState";
import { 
  BrainCircuit, Shield, Activity, Droplets, Wind, ThermometerSun, Map, Navigation, ArrowRight
} from "lucide-react";

const predictSchema = z.object({
  county: z.string().min(2, "Required"),
  rainfall: z.coerce.number(),
  temperature: z.coerce.number(),
  humidity: z.coerce.number(),
  windSpeed: z.coerce.number(),
});

type PredictFormValues = z.infer<typeof predictSchema>;

export default function DecisionSupport() {
  const [predictionResult, setPredictionResult] = useState<any>(null);
  const predictMutation = useCreatePrediction();
  
  // Evacuation routes for a default selected county to show functionality
  const [selectedCounty, setSelectedCounty] = useState("Nairobi");
  const { data: routes, isLoading: routesLoading } = useListEvacuationRoutes({ county: selectedCounty });

  const { register, handleSubmit, formState: { isSubmitting } } = useForm<PredictFormValues>({
    resolver: zodResolver(predictSchema),
    defaultValues: {
      county: "Nairobi",
      rainfall: 120,
      temperature: 28,
      humidity: 85,
      windSpeed: 45
    }
  });

  const onPredict = async (data: PredictFormValues) => {
    try {
      const result = await predictMutation.mutateAsync({ data });
      setPredictionResult(result);
      setSelectedCounty(data.county); // Update routes context
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
          <BrainCircuit className="text-primary w-8 h-8" />
          AI Decision Support
        </h1>
        <p className="text-muted-foreground mt-1">Predictive models and operational planning tools.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Prediction Form & Result */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-card rounded-2xl shadow-lg border border-border p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full pointer-events-none" />
            
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" /> Risk Simulator
            </h2>
            
            <form onSubmit={handleSubmit(onPredict)} className="space-y-5 relative z-10">
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">Target Region</label>
                <input {...register("county")} className="w-full px-4 py-2.5 rounded-xl bg-background border-2 border-border focus:border-primary outline-none transition-all" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold mb-1.5 text-muted-foreground flex items-center gap-1.5">
                    <Droplets className="w-4 h-4" /> Rainfall (mm)
                  </label>
                  <input type="number" {...register("rainfall")} className="w-full px-4 py-2.5 rounded-xl bg-background border-2 border-border focus:border-primary outline-none transition-all" />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1.5 text-muted-foreground flex items-center gap-1.5">
                    <ThermometerSun className="w-4 h-4" /> Temp (°C)
                  </label>
                  <input type="number" {...register("temperature")} className="w-full px-4 py-2.5 rounded-xl bg-background border-2 border-border focus:border-primary outline-none transition-all" />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1.5 text-muted-foreground flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 opacity-50" /> Humidity (%)
                  </label>
                  <input type="number" {...register("humidity")} className="w-full px-4 py-2.5 rounded-xl bg-background border-2 border-border focus:border-primary outline-none transition-all" />
                </div>
                <div>
                  <label className="text-sm font-semibold mb-1.5 text-muted-foreground flex items-center gap-1.5">
                    <Wind className="w-4 h-4" /> Wind (km/h)
                  </label>
                  <input type="number" {...register("windSpeed")} className="w-full px-4 py-2.5 rounded-xl bg-background border-2 border-border focus:border-primary outline-none transition-all" />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={predictMutation.isPending}
                className="w-full mt-4 py-3.5 rounded-xl font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg hover:bg-primary/90 transition-all flex justify-center items-center gap-2"
              >
                {predictMutation.isPending ? "Running Simulation..." : "Run AI Prediction"}
              </button>
            </form>
          </div>

          {/* Prediction Result */}
          {predictionResult && (
            <div className="bg-gradient-to-br from-sidebar to-sidebar-accent rounded-2xl shadow-xl p-6 text-white border border-sidebar-border animate-in slide-in-from-left-4">
              <h3 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" /> Assessment Result
              </h3>
              
              <div className="flex items-end justify-between mb-6 pb-6 border-b border-white/10">
                <div>
                  <p className="text-white/60 text-sm font-semibold uppercase tracking-wider mb-1">Threat Level</p>
                  <p className={`text-4xl font-bold ${
                    predictionResult.riskLevel === 'High' ? 'text-rose-400' :
                    predictionResult.riskLevel === 'Medium' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {predictionResult.riskLevel}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-white/60 text-sm font-semibold uppercase tracking-wider mb-1">Confidence</p>
                  <p className="text-2xl font-bold">{predictionResult.confidence}%</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-white/60 text-sm font-semibold mb-1">Predicted Event</p>
                  <p className="font-medium text-lg">{predictionResult.disasterType}</p>
                </div>
                <div>
                  <p className="text-white/60 text-sm font-semibold mb-2">AI Recommendations</p>
                  <ul className="space-y-2">
                    {predictionResult.recommendations.map((rec: string, idx: number) => (
                      <li key={idx} className="flex gap-2 text-sm bg-white/5 p-2 rounded-lg">
                        <span className="text-primary mt-0.5">■</span> {rec}
                      </li>
                    ))}
                  </ul>
                </div>
                {predictionResult.evacuationRequired && (
                  <div className="mt-4 bg-rose-500/20 border border-rose-500/30 text-rose-200 px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2">
                    <AlertTriangle className="w-5 h-5" /> EVACUATION RECOMMENDED
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Evacuation Routes */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden flex flex-col h-full min-h-[600px]">
            <div className="p-6 border-b border-border bg-muted/20 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Map className="w-5 h-5 text-primary" /> Active Evacuation Routes
                </h2>
                <p className="text-sm text-muted-foreground mt-1">Showing safe paths for {selectedCounty}</p>
              </div>
              <div className="bg-background px-4 py-2 rounded-lg border text-sm font-bold shadow-sm">
                {selectedCounty}
              </div>
            </div>

            <div className="flex-1 p-6 overflow-y-auto bg-background/50">
              {routesLoading ? (
                <LoadingState message="Loading routing data..." />
              ) : routes && routes.length > 0 ? (
                <div className="space-y-4">
                  {routes.map(route => (
                    <div key={route.id} className="bg-card border-2 border-border hover:border-primary/50 transition-colors rounded-xl p-5 shadow-sm group">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-lg text-foreground">{route.name}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          route.safetyLevel === 'Safe' ? 'bg-emerald-100 text-emerald-700' :
                          route.safetyLevel === 'Moderate' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          {route.safetyLevel}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4 mb-5 p-3 bg-muted rounded-lg border border-border/50">
                        <div className="flex-1">
                          <p className="text-xs text-muted-foreground font-semibold uppercase">Origin</p>
                          <p className="font-medium text-sm mt-0.5">{route.startPoint}</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                        <div className="flex-1 text-right">
                          <p className="text-xs text-muted-foreground font-semibold uppercase">Destination</p>
                          <p className="font-medium text-sm mt-0.5 text-primary">{route.endPoint}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-sm">
                        <div className="flex gap-4 text-muted-foreground font-medium">
                          <span className="flex items-center gap-1.5 bg-background px-2.5 py-1 rounded-md border"><Navigation className="w-3.5 h-3.5" /> {route.distance} km</span>
                          <span className="flex items-center gap-1.5 bg-background px-2.5 py-1 rounded-md border"><Activity className="w-3.5 h-3.5" /> {route.estimatedTime} mins</span>
                        </div>
                        <button className="text-primary font-bold text-sm hover:underline opacity-0 group-hover:opacity-100 transition-opacity">
                          View on Map →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-60">
                  <Map className="w-16 h-16 mb-4" />
                  <p className="font-medium text-lg">No predefined routes found for {selectedCounty}.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
