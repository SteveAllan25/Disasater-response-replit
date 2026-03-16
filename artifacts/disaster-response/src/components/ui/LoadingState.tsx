import { Loader2 } from "lucide-react";

export function LoadingState({ message = "Loading data..." }: { message?: string }) {
  return (
    <div className="w-full h-64 flex flex-col items-center justify-center text-muted-foreground animate-in fade-in duration-300">
      <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
      <p className="font-medium">{message}</p>
    </div>
  );
}

export function ErrorState({ message = "Something went wrong" }: { message?: string }) {
  return (
    <div className="w-full h-64 flex flex-col items-center justify-center text-destructive animate-in fade-in duration-300 bg-destructive/5 rounded-2xl border border-destructive/20 p-6 text-center">
      <div className="w-12 h-12 bg-destructive/20 rounded-full flex items-center justify-center mb-4">
        <span className="text-2xl font-bold">!</span>
      </div>
      <h3 className="font-bold text-lg mb-1">Error Loading Data</h3>
      <p className="text-sm opacity-80">{message}</p>
    </div>
  );
}
