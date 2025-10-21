import { type ModuleState } from "@shared/schema";
import { CheckCircle2, XCircle, Circle, Loader2, DoorOpen, Camera, Shield, Wrench, Scale, FileText, ShieldCheck, Send } from "lucide-react";

interface WorkflowVisualizationProps {
  modules: ModuleState[];
  currentModule?: string;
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

export function WorkflowVisualization({ modules, currentModule, "data-testid": dataTestId }: WorkflowVisualizationProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-success" />;
      case "failed":
        return <XCircle className="w-5 h-5 text-error" />;
      case "active":
        return <Loader2 className="w-5 h-5 text-primary animate-spin" />;
      case "skipped":
        return <Circle className="w-5 h-5 text-muted-foreground/40" />;
      default:
        return <Circle className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "border-success bg-success/10";
      case "failed":
        return "border-error bg-error/10";
      case "active":
        return "border-primary bg-primary/10 animate-pulse-glow";
      case "skipped":
        return "border-muted-foreground/20 bg-muted/5";
      default:
        return "border-muted-foreground/40 bg-muted/10";
    }
  };

  return (
    <div className="bg-card border border-card-border rounded-xl p-6" data-testid={dataTestId}>
      <h3 className="text-lg font-semibold text-foreground mb-6">Workflow Progress</h3>
      
      <div className="relative">
        <div className="flex items-center justify-between">
          {modules.map((module, index) => {
            const IconComponent = moduleIconMap[module.name] || Circle;
            return (
              <div key={module.name} className="flex items-center flex-1">
                <div className="flex flex-col items-center gap-3 relative z-10">
                  <div
                    className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${getStatusColor(
                      module.status
                    )}`}
                    data-testid={`module-${module.name}-indicator`}
                  >
                    <IconComponent className="w-6 h-6 text-foreground" />
                    <div className="absolute -bottom-1 -right-1">
                      {getStatusIcon(module.status)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-medium text-foreground whitespace-nowrap">
                      {module.displayName}
                    </div>
                    {module.status === "active" && (
                      <div className="text-xs text-primary font-mono mt-1">Processing...</div>
                    )}
                    {module.status === "success" && module.endTime && (
                      <div className="text-xs text-success font-mono mt-1">Complete</div>
                    )}
                    {module.status === "failed" && (
                      <div className="text-xs text-error font-mono mt-1">Failed</div>
                    )}
                  </div>
                </div>
                
                {index < modules.length - 1 && (
                  <div className="flex-1 h-0.5 bg-border mx-2 relative top-[-24px]">
                    <div
                      className={`h-full transition-all duration-500 ${
                        module.status === "success"
                          ? "bg-success w-full"
                          : module.status === "active"
                          ? "bg-primary w-1/2"
                          : "bg-border w-0"
                      }`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
