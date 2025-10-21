import { type SimulationState } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { BookOpen, Radio, AlertTriangle, Clock } from "lucide-react";

interface MetricsDisplayProps {
  metrics: SimulationState["metrics"];
  status: SimulationState["status"];
  "data-testid"?: string;
}

export function MetricsDisplay({ metrics, status, "data-testid": dataTestId }: MetricsDisplayProps) {
  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds.toFixed(1)}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs.toFixed(0)}s`;
  };

  const getStatusColor = () => {
    switch (status) {
      case "success":
        return "text-success";
      case "failed":
      case "blocked":
        return "text-error";
      case "active":
        return "text-primary";
      default:
        return "text-muted-foreground";
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "success":
        return "Complete";
      case "failed":
        return "Failed";
      case "blocked":
        return "Blocked";
      case "active":
        return "Processing";
      default:
        return "Pending";
    }
  };

  return (
    <Card className="p-6 border-card-border" data-testid={dataTestId}>
      <h3 className="text-lg font-semibold text-foreground mb-4">Metrics</h3>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Ledger Entries</span>
          </div>
          <span className="text-lg font-semibold font-mono text-foreground" data-testid="metric-ledger-count">
            {metrics.ledgerCount}
          </span>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center">
              <Radio className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Broadcasts</span>
          </div>
          <span className="text-lg font-semibold font-mono text-foreground" data-testid="metric-broadcast-count">
            {metrics.broadcastCount}
          </span>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-critical/20 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-critical" />
            </div>
            <span className="text-sm text-muted-foreground">Alerts</span>
          </div>
          <span className="text-lg font-semibold font-mono text-foreground" data-testid="metric-alert-count">
            {metrics.alertCount}
          </span>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center">
              <Clock className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Duration</span>
          </div>
          <span className="text-lg font-semibold font-mono text-foreground" data-testid="metric-duration">
            {formatDuration(metrics.duration)}
          </span>
        </div>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            <span className={`text-sm font-semibold uppercase tracking-wider ${getStatusColor()}`} data-testid="text-status">
              {getStatusText()}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
