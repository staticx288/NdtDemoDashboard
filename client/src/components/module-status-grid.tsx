import { type ModuleState } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { CheckCircle2, XCircle, Circle, Loader2, DoorOpen, Camera, Shield, Wrench, Scale, FileText, ShieldCheck, Send } from "lucide-react";

interface ModuleStatusGridProps {
  modules: ModuleState[];
  "data-testid"?: string;
}

const moduleIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  gatekeeper: DoorOpen,
  vision: Camera,
  safety: Shield,
  maintenance: Wrench,
  compliance: Scale,
  standards: FileText,
  guardian: ShieldCheck,
  handoff: Send,
};

export function ModuleStatusGrid({ modules, "data-testid": dataTestId }: ModuleStatusGridProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-success" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-error" />;
      case "active":
        return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
      case "skipped":
        return <Circle className="w-4 h-4 text-muted-foreground/40" />;
      default:
        return <Circle className="w-4 h-4 text-muted-foreground/60" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "success":
        return "Complete";
      case "failed":
        return "Failed";
      case "active":
        return "Processing";
      case "skipped":
        return "Skipped";
      default:
        return "Pending";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "text-success";
      case "failed":
        return "text-error";
      case "active":
        return "text-primary";
      case "skipped":
        return "text-muted-foreground/60";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <Card className="p-6 border-card-border" data-testid={dataTestId}>
      <h3 className="text-lg font-semibold text-foreground mb-4">Module Status</h3>

      <div className="grid grid-cols-2 gap-3">
        {modules.map((module) => {
          const IconComponent = moduleIconMap[module.name] || Circle;
          return (
            <div
              key={module.name}
              className="p-3 rounded-lg bg-muted/20 hover-elevate transition-all"
              data-testid={`module-status-${module.name}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <IconComponent className="w-4 h-4 text-foreground" />
                <span className="text-xs font-medium text-foreground">
                  {module.displayName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(module.status)}
                <span className={`text-xs font-medium ${getStatusColor(module.status)}`}>
                  {getStatusText(module.status)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
