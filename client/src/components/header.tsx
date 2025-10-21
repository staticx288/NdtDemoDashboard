import { Activity } from "lucide-react";

export function Header() {
  return (
    <header className="h-16 border-b border-primary/30 bg-background/80 backdrop-blur-sm sticky top-0 z-40">
      <div className="h-full px-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary/20 border border-primary/40 flex items-center justify-center">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                SMART Testing Node
              </h1>
              <p className="text-xs text-muted-foreground font-mono">v2.0.0-demo</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse-glow" data-testid="status-indicator" />
            <span className="text-sm text-muted-foreground font-medium">
              System Online
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
