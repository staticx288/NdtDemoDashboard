import { useEffect, useState } from "react";
import { type Broadcast } from "@shared/schema";
import { X, AlertTriangle, Info, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";

interface BroadcastAlertProps {
  broadcast: Broadcast;
  onDismiss: () => void;
  "data-testid"?: string;
}

export function BroadcastAlert({ broadcast, onDismiss, "data-testid": dataTestId }: BroadcastAlertProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);

    if (broadcast.type === "info" || broadcast.severity === "low") {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onDismiss, 300);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [broadcast, onDismiss]);

  const getSeverityConfig = () => {
    switch (broadcast.severity) {
      case "critical":
      case "emergency":
        return {
          icon: <AlertCircle className="w-5 h-5" />,
          bgColor: "bg-critical/20",
          borderColor: "border-critical",
          textColor: "text-critical",
        };
      case "high":
        return {
          icon: <AlertTriangle className="w-5 h-5" />,
          bgColor: "bg-error/20",
          borderColor: "border-error",
          textColor: "text-error",
        };
      case "medium":
        return {
          icon: <AlertTriangle className="w-5 h-5" />,
          bgColor: "bg-warning/20",
          borderColor: "border-warning",
          textColor: "text-warning",
        };
      default:
        return {
          icon: <Info className="w-5 h-5" />,
          bgColor: "bg-primary/20",
          borderColor: "border-primary",
          textColor: "text-primary",
        };
    }
  };

  const config = getSeverityConfig();

  return (
    <Card
      className={`p-4 border-2 ${config.borderColor} ${config.bgColor} transition-all duration-300 ${
        isVisible ? "animate-slide-in opacity-100" : "opacity-0 translate-x-full"
      }`}
      data-testid={dataTestId}
    >
      <div className="flex items-start gap-3">
        <div className={config.textColor}>{config.icon}</div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className={`text-xs font-medium uppercase tracking-wider ${config.textColor}`}>
              {broadcast.type === "alert" ? broadcast.severity : "Info"}
            </div>
            <button
              onClick={() => {
                setIsVisible(false);
                setTimeout(onDismiss, 300);
              }}
              className="hover-elevate active-elevate-2 rounded p-1"
              data-testid="button-dismiss-alert"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
          
          <p className="text-sm text-foreground">{broadcast.message}</p>
          
          <div className="text-xs text-muted-foreground font-mono mt-2">
            {broadcast.timestamp}
          </div>
        </div>
      </div>
    </Card>
  );
}
