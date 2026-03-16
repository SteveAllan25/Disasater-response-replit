import { useListAlerts, useAcknowledgeAlert } from "@workspace/api-client-react";
import { LoadingState, ErrorState } from "@/components/ui/LoadingState";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, MapPin, CheckCircle, Clock, ShieldAlert } from "lucide-react";
import { format } from "date-fns";

export default function Alerts() {
  const { data: alerts, isLoading, error } = useListAlerts();
  const ackMutation = useAcknowledgeAlert();
  const queryClient = useQueryClient();

  if (isLoading) return <LoadingState message="Loading active alerts..." />;
  if (error || !alerts) return <ErrorState message="Could not fetch alerts at this time." />;

  const handleAcknowledge = async (id: number) => {
    await ackMutation.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
  };

  const getRiskStyles = (level: string) => {
    switch (level) {
      case "High": return { card: "border-rose-500/50 bg-rose-500/5", badge: "bg-rose-500 text-white", icon: "text-rose-500 animate-pulse" };
      case "Medium": return { card: "border-amber-500/50 bg-amber-500/5", badge: "bg-amber-500 text-white", icon: "text-amber-500" };
      case "Low": return { card: "border-emerald-500/50 bg-emerald-500/5", badge: "bg-emerald-500 text-white", icon: "text-emerald-500" };
      default: return { card: "border-border bg-card", badge: "bg-muted text-muted-foreground", icon: "text-muted-foreground" };
    }
  };

  const activeAlerts = alerts.filter(a => a.isActive);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Active Alerts</h1>
          <p className="text-muted-foreground mt-1">Official warnings and emergency broadcasts.</p>
        </div>
        
        <div className="bg-card px-6 py-3 rounded-2xl border shadow-sm flex items-center gap-3">
          <ShieldAlert className="text-primary w-6 h-6" />
          <div className="text-sm">
            <span className="font-bold text-foreground">{activeAlerts.length}</span> Active Threats
          </div>
        </div>
      </div>

      {activeAlerts.length === 0 ? (
        <div className="bg-card rounded-2xl border border-dashed border-border p-12 text-center flex flex-col items-center justify-center text-muted-foreground h-64">
          <CheckCircle className="w-16 h-16 text-emerald-500/50 mb-4" />
          <h3 className="text-xl font-bold text-foreground mb-2">All Clear</h3>
          <p>There are no active emergency alerts at this time.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {activeAlerts.map(alert => {
            const styles = getRiskStyles(alert.riskLevel);
            
            return (
              <div 
                key={alert.id} 
                className={`relative overflow-hidden rounded-2xl border-2 p-6 transition-all duration-300 hover:shadow-lg ${styles.card} ${alert.riskLevel === 'High' ? 'animate-pulse-border' : ''}`}
              >
                {/* Background Pattern */}
                <div className="absolute -right-12 -top-12 opacity-5 pointer-events-none">
                  <AlertTriangle className="w-48 h-48" />
                </div>

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl bg-background shadow-sm border ${styles.icon}`}>
                        <AlertTriangle className="w-6 h-6" />
                      </div>
                      <div>
                        <div className={`text-xs font-bold px-2.5 py-0.5 rounded-full inline-block mb-1 ${styles.badge}`}>
                          {alert.riskLevel} RISK • {alert.alertType}
                        </div>
                        <h3 className="text-lg font-bold flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-muted-foreground" /> {alert.county} County
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border border-border/50 mb-6 flex-1">
                    <p className="text-foreground font-medium leading-relaxed">{alert.message}</p>
                    
                    {alert.recommendedActions && alert.recommendedActions.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-border/50">
                        <span className="text-xs font-bold uppercase text-muted-foreground tracking-wider block mb-2">Recommended Actions</span>
                        <ul className="space-y-1.5">
                          {alert.recommendedActions.map((action, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                              <span className="text-primary font-bold mt-0.5">•</span> {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-4">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                      <Clock className="w-4 h-4" /> 
                      Issued: {format(new Date(alert.createdAt), "MMM d, h:mm a")}
                    </div>
                    
                    <button 
                      onClick={() => handleAcknowledge(alert.id)}
                      disabled={alert.acknowledged || ackMutation.isPending}
                      className={`px-5 py-2 rounded-xl font-bold text-sm transition-all duration-200 ${
                        alert.acknowledged 
                          ? "bg-muted text-muted-foreground cursor-not-allowed border" 
                          : "bg-background text-foreground border-2 border-border shadow-sm hover:border-primary hover:text-primary active:scale-95"
                      }`}
                    >
                      {alert.acknowledged ? "Acknowledged" : "Acknowledge Alert"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
