import { useState, useEffect, useRef } from "react";
import { scenarios, type Scenario, type SimulationState, type LogEntry, type Broadcast } from "@shared/schema";
import { Header } from "@/components/header";
import { ScenarioSelector } from "@/components/scenario-selector";
import { WorkflowVisualization } from "@/components/workflow-visualization";
import { LogOutput } from "@/components/log-output";
import { ContractInfoPanel } from "@/components/contract-info-panel";
import { ModuleStatusGrid } from "@/components/module-status-grid";
import { MetricsDisplay } from "@/components/metrics-display";
import { BroadcastAlert } from "@/components/broadcast-alert";
import { CheckCircle, XCircle, Ban, AlertTriangle, FileX, ShieldAlert } from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  CheckCircle,
  XCircle,
  Ban,
  AlertTriangle,
  FileX,
  ShieldAlert,
};

export default function Dashboard() {
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationState, setSimulationState] = useState<SimulationState | null>(null);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const handleStartSimulation = async (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setIsSimulating(true);
    setBroadcasts([]);

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "start", scenarioId: scenario.id }));
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);

      switch (message.type) {
        case "state":
          setSimulationState(message.data);
          break;
        case "log":
          setSimulationState((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              logs: [...prev.logs, message.data],
            };
          });
          break;
        case "ledger":
          setSimulationState((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              ledgerEntries: [...prev.ledgerEntries, message.data],
              metrics: {
                ...prev.metrics,
                ledgerCount: prev.metrics.ledgerCount + 1,
              },
            };
          });
          break;
        case "broadcast":
          setBroadcasts((prev) => [...prev, message.data]);
          setSimulationState((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              broadcasts: [...prev.broadcasts, message.data],
              metrics: {
                ...prev.metrics,
                broadcastCount: prev.metrics.broadcastCount + 1,
                alertCount:
                  message.data.type === "alert"
                    ? prev.metrics.alertCount + 1
                    : prev.metrics.alertCount,
              },
            };
          });
          break;
        case "moduleUpdate":
          setSimulationState((prev) => {
            if (!prev) return null;
            const updatedModules = prev.modules.map((m) =>
              m.name === message.data.name ? { ...m, ...message.data } : m
            );
            return {
              ...prev,
              modules: updatedModules,
              currentModule: message.data.status === "active" ? message.data.name : prev.currentModule,
            };
          });
          break;
        case "complete":
          setSimulationState((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              status: message.data.status,
              metrics: {
                ...prev.metrics,
                duration: message.data.duration,
              },
            };
          });
          setIsSimulating(false);
          break;
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      setIsSimulating(false);
    };

    ws.onclose = () => {
      setIsSimulating(false);
    };
  };

  const handleReset = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    setSelectedScenario(null);
    setIsSimulating(false);
    setSimulationState(null);
    setBroadcasts([]);
  };

  const ScenarioIcon = selectedScenario ? iconMap[selectedScenario.icon] || CheckCircle : CheckCircle;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="px-8 py-6">
        {!selectedScenario ? (
          <ScenarioSelector
            scenarios={scenarios}
            onSelectScenario={handleStartSimulation}
            data-testid="scenario-selector"
          />
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ScenarioIcon className={`w-8 h-8 ${selectedScenario.type === "success" ? "text-success" : "text-error"}`} />
                <div>
                  <h2 className="text-2xl font-semibold text-foreground">
                    {selectedScenario.name}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedScenario.description}
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                disabled={isSimulating}
                className="px-6 py-3 rounded-lg bg-destructive text-destructive-foreground font-medium hover-elevate active-elevate-2 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                data-testid="button-reset"
              >
                Reset Simulation
              </button>
            </div>

            {simulationState && (
              <>
                <WorkflowVisualization
                  modules={simulationState.modules}
                  currentModule={simulationState.currentModule}
                  data-testid="workflow-visualization"
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-6">
                    <LogOutput
                      logs={simulationState.logs}
                      isSimulating={isSimulating}
                      data-testid="log-output"
                    />
                  </div>

                  <div className="space-y-6">
                    {simulationState.contractInfo && (
                      <ContractInfoPanel
                        contractInfo={simulationState.contractInfo}
                        data-testid="contract-info"
                      />
                    )}

                    <MetricsDisplay
                      metrics={simulationState.metrics}
                      status={simulationState.status}
                      data-testid="metrics-display"
                    />

                    <ModuleStatusGrid
                      modules={simulationState.modules}
                      data-testid="module-status-grid"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
        {broadcasts.map((broadcast) => (
          <BroadcastAlert
            key={broadcast.id}
            broadcast={broadcast}
            onDismiss={() => setBroadcasts((prev) => prev.filter((b) => b.id !== broadcast.id))}
            data-testid={`alert-${broadcast.severity}`}
          />
        ))}
      </div>
    </div>
  );
}
