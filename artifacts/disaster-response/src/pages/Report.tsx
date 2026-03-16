import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSubmitReport } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { ReportRequestHazardType, ReportRequestSeverity } from "@workspace/api-client-react";
import { MapPin, AlertCircle, Phone, User, Info, Loader2 } from "lucide-react";

// Form Schema based on API specs
const formSchema = z.object({
  hazardType: z.enum(["Flood", "Drought", "Landslide", "Fire", "Storm", "Earthquake", "Other"]),
  severity: z.enum(["Low", "Medium", "High", "Critical"]),
  county: z.string().min(2, "County is required"),
  subCounty: z.string().optional(),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  reporterName: z.string().optional(),
  reporterPhone: z.string().optional(),
  affectedPeople: z.coerce.number().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const KENYA_COUNTIES = [
  "Mombasa", "Kwale", "Kilifi", "Tana River", "Lamu", "Taita/Taveta", "Garissa", "Wajir", "Mandera", "Marsabit",
  "Isiolo", "Meru", "Tharaka-Nithi", "Embu", "Kitui", "Machakos", "Makueni", "Nyandarua", "Nyeri", "Kirinyaga",
  "Murang'a", "Kiambu", "Turkana", "West Pokot", "Samburu", "Trans Nzoia", "Uasin Gishu", "Elgeyo/Marakwet",
  "Nandi", "Baringo", "Laikipia", "Nakuru", "Narok", "Kajiado", "Kericho", "Bomet", "Kakamega",
  "Vihiga", "Bungoma", "Busia", "Siaya", "Kisumu", "Homa Bay", "Migori", "Kisii", "Nyamira", "Nairobi"
].sort();

export default function Report() {
  const { toast } = useToast();
  const submitMutation = useSubmitReport();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      latitude: -1.286389, // Default to Nairobi for demo
      longitude: 36.817223,
      hazardType: "Flood",
      severity: "Medium",
    }
  });

  const onSubmit = async (data: FormValues) => {
    try {
      await submitMutation.mutateAsync({ data: data as any });
      toast({
        title: "Report Submitted Successfully",
        description: "Emergency services have been notified of this incident.",
        variant: "default",
      });
      reset();
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your report. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
          <AlertCircle className="text-primary w-8 h-8" />
          Report an Incident
        </h1>
        <p className="text-muted-foreground mt-1">Submit real-time ground truth data to aid emergency responders.</p>
      </div>

      <div className="bg-card rounded-2xl shadow-xl border border-border overflow-hidden">
        <div className="bg-primary/5 border-b border-primary/10 p-6 flex items-start gap-4">
          <Info className="w-6 h-6 text-primary shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-primary-foreground">Emergency Reporting Protocol</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Please provide as much accurate detail as possible. This information directly impacts resource allocation and emergency response times. If you are in immediate danger, call 999 first.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Section 1: Incident Details */}
            <div className="space-y-6">
              <h3 className="text-lg font-bold border-b pb-2">Incident Details</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Hazard Type *</label>
                  <select 
                    {...register("hazardType")}
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                  >
                    {Object.values(ReportRequestHazardType).map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Severity Level *</label>
                  <select 
                    {...register("severity")}
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                  >
                    {Object.values(ReportRequestSeverity).map(sev => (
                      <option key={sev} value={sev}>{sev}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Description *</label>
                  <textarea 
                    {...register("description")}
                    rows={4}
                    placeholder="Describe the incident, damage, and immediate needs..."
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none"
                  />
                  {errors.description && <p className="text-destructive text-sm mt-1">{errors.description.message}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-2">Estimated Affected People</label>
                  <input 
                    type="number" 
                    {...register("affectedPeople")}
                    placeholder="e.g., 50"
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Location & Contact */}
            <div className="space-y-6">
              <h3 className="text-lg font-bold border-b pb-2">Location & Contact</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">County *</label>
                  <select 
                    {...register("county")}
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                  >
                    <option value="">Select County...</option>
                    {KENYA_COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {errors.county && <p className="text-destructive text-sm mt-1">{errors.county.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Sub-County / Area</label>
                  <input 
                    type="text" 
                    {...register("subCounty")}
                    placeholder="Specific location or landmark"
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Latitude</label>
                    <input 
                      type="number" step="any"
                      {...register("latitude")}
                      className="w-full px-4 py-3 rounded-xl bg-muted border-2 border-transparent text-muted-foreground outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Longitude</label>
                    <input 
                      type="number" step="any"
                      {...register("longitude")}
                      className="w-full px-4 py-3 rounded-xl bg-muted border-2 border-transparent text-muted-foreground outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2 flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" /> Reporter Name
                    </label>
                    <input 
                      type="text" 
                      {...register("reporterName")}
                      placeholder="Optional"
                      className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" /> Phone Number
                    </label>
                    <input 
                      type="tel" 
                      {...register("reporterPhone")}
                      placeholder="Optional"
                      className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t flex justify-end">
            <button
              type="submit"
              disabled={submitMutation.isPending}
              className="px-8 py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-primary to-rose-600 text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-1 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" /> Submitting...
                </>
              ) : (
                <>
                  <AlertCircle className="w-6 h-6" /> Submit Emergency Report
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
