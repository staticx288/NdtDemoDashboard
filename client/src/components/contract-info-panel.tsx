import { type SimulationState } from "@shared/schema";
import { FileText, Package, User, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";

interface ContractInfoPanelProps {
  contractInfo: NonNullable<SimulationState["contractInfo"]>;
  "data-testid"?: string;
}

export function ContractInfoPanel({ contractInfo, "data-testid": dataTestId }: ContractInfoPanelProps) {
  return (
    <Card className="p-6 border-card-border" data-testid={dataTestId}>
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <FileText className="w-5 h-5 text-primary" />
        Contract Information
      </h3>

      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <FileText className="w-4 h-4 text-muted-foreground mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground mb-1">Contract ID</div>
            <div className="text-sm font-mono text-foreground truncate" data-testid="text-contract-id">
              {contractInfo.contractId}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Package className="w-4 h-4 text-muted-foreground mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground mb-1">Part ID</div>
            <div className="text-sm font-mono text-foreground truncate" data-testid="text-part-id">
              {contractInfo.partId}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <User className="w-4 h-4 text-muted-foreground mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground mb-1">Operator</div>
            <div className="text-sm text-foreground" data-testid="text-operator-name">
              {contractInfo.operatorName}
            </div>
            <div className="text-xs font-mono text-muted-foreground" data-testid="text-operator-id">
              {contractInfo.operatorId}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground mb-1">Station</div>
            <div className="text-sm font-mono text-foreground" data-testid="text-station-id">
              {contractInfo.stationId}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Test Type: <span className="text-foreground font-medium">{contractInfo.testType}</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
