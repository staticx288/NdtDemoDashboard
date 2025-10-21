import { type Scenario } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, CheckCircle, XCircle, Ban, AlertTriangle, FileX, ShieldAlert } from "lucide-react";

interface ScenarioSelectorProps {
  scenarios: Scenario[];
  onSelectScenario: (scenario: Scenario) => void;
  "data-testid"?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  CheckCircle,
  XCircle,
  Ban,
  AlertTriangle,
  FileX,
  ShieldAlert,
};

export function ScenarioSelector({ scenarios, onSelectScenario, "data-testid": dataTestId }: ScenarioSelectorProps) {
  return (
    <div className="max-w-7xl mx-auto" data-testid={dataTestId}>
      <div className="mb-8">
        <h2 className="text-3xl font-semibold text-foreground mb-2">
          Select Test Scenario
        </h2>
        <p className="text-muted-foreground">
          Choose a scenario to demonstrate the SMART Testing Node workflow validation
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scenarios.map((scenario) => {
          const IconComponent = iconMap[scenario.icon] || CheckCircle;
          return (
            <Card
              key={scenario.id}
              className="p-6 hover-elevate active-elevate-2 cursor-pointer transition-all duration-150 hover:shadow-lg hover:-translate-y-1 border-card-border group"
              onClick={() => onSelectScenario(scenario)}
              data-testid={`scenario-card-${scenario.id}`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className={scenario.type === "success" ? "text-success" : "text-error"}>
                    <IconComponent className="w-10 h-10" />
                  </div>
                  <Badge
                    className={
                      scenario.type === "success"
                        ? "bg-success/15 text-success border-success/40"
                        : "bg-error/15 text-error border-error/40"
                    }
                    data-testid={`badge-${scenario.id}-type`}
                  >
                    {scenario.type === "success" ? "Success" : "Error"}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {scenario.name}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {scenario.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-border space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Contract:</span>
                    <span className="font-mono text-foreground">{scenario.contractId}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Operator:</span>
                    <span className="font-mono text-foreground">{scenario.operatorName}</span>
                  </div>
                </div>

                <button
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover-elevate active-elevate-2 transition-all group-hover:bg-primary/90"
                  data-testid={`button-start-${scenario.id}`}
                >
                  <Play className="w-4 h-4" />
                  Run Scenario
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
