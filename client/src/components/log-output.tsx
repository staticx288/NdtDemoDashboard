import { useEffect, useRef } from "react";
import { type LogEntry } from "@shared/schema";
import { Terminal, CheckCircle, XCircle, AlertTriangle, Info, DoorOpen, Camera, Shield, Wrench, Scale, FileText, ShieldCheck, Send, BookOpen, Radio, Microscope, Lock, Search, AlertCircle, Target, Save, MapPin } from "lucide-react";

interface LogOutputProps {
  logs: LogEntry[];
  isSimulating: boolean;
  "data-testid"?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  CheckCircle,
  XCircle,
  AlertTriangle,
  AlertCircle,
  Info,
  DoorOpen,
  Camera,
  Shield,
  Wrench,
  Scale,
  FileText,
  ShieldCheck,
  Send,
  BookOpen,
  Radio,
  Microscope,
  Lock,
  Search,
  Target,
  Save,
  MapPin,
};

export function LogOutput({ logs, isSimulating, "data-testid": dataTestId }: LogOutputProps) {
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const getLogColor = (type: string) => {
    switch (type) {
      case "success":
        return "text-success";
      case "error":
        return "text-error";
      case "warning":
        return "text-warning";
      default:
        return "text-muted-foreground";
    }
  };

  const getIconComponent = (iconName: string) => {
    const IconComponent = iconMap[iconName];
    if (!IconComponent) return null;
    return <IconComponent className="w-3.5 h-3.5 inline-block mr-1" />;
  };

  return (
    <div className="bg-card border border-card-border rounded-xl overflow-hidden" data-testid={dataTestId}>
      <div className="px-6 py-4 border-b border-card-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Terminal className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">System Log Output</h3>
        </div>
        {isSimulating && (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
            <span className="text-xs text-primary font-medium">Live</span>
          </div>
        )}
      </div>

      <div className="bg-background/50 p-6 h-[600px] overflow-y-auto font-mono text-sm">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Terminal className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Waiting for simulation to start...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {logs.map((log) => (
              <div
                key={log.id}
                className={`${getLogColor(log.type)} animate-in fade-in duration-200`}
                style={{ paddingLeft: `${log.indent * 12}px` }}
                data-testid={`log-entry-${log.type}`}
              >
                {getIconComponent(log.icon)}
                <span className="opacity-60 text-xs mr-2">{log.timestamp}</span>
                <span>{log.message}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        )}
      </div>
    </div>
  );
}
