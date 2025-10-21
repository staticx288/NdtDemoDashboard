import { z } from "zod";

export type TestStatus = "pending" | "active" | "success" | "failed" | "blocked";
export type ModuleStatus = "pending" | "active" | "success" | "failed" | "skipped";
export type AlertSeverity = "low" | "medium" | "high" | "critical" | "emergency";

export const ScenarioSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.enum(["success", "error"]),
  icon: z.string(),
  contractId: z.string(),
  partId: z.string(),
  operatorName: z.string(),
  operatorId: z.string(),
  stationId: z.string(),
});

export type Scenario = z.infer<typeof ScenarioSchema>;

export const LogEntrySchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  module: z.string(),
  message: z.string(),
  type: z.enum(["info", "success", "error", "warning"]),
  icon: z.string(),
  indent: z.number(),
});

export type LogEntry = z.infer<typeof LogEntrySchema>;

export const LedgerEntrySchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  module: z.string(),
  action: z.string(),
  smartId: z.string(),
  contractId: z.string(),
  hashSignature: z.string(),
});

export type LedgerEntry = z.infer<typeof LedgerEntrySchema>;

export const BroadcastSchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  type: z.enum(["info", "alert"]),
  severity: z.custom<AlertSeverity>(),
  message: z.string(),
});

export type Broadcast = z.infer<typeof BroadcastSchema>;

export const ModuleStateSchema = z.object({
  name: z.string(),
  displayName: z.string(),
  icon: z.string(),
  status: z.custom<ModuleStatus>(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
});

export type ModuleState = z.infer<typeof ModuleStateSchema>;

export const SimulationStateSchema = z.object({
  scenarioId: z.string(),
  status: z.custom<TestStatus>(),
  currentModule: z.string().optional(),
  modules: z.array(ModuleStateSchema),
  logs: z.array(LogEntrySchema),
  ledgerEntries: z.array(LedgerEntrySchema),
  broadcasts: z.array(BroadcastSchema),
  metrics: z.object({
    ledgerCount: z.number(),
    broadcastCount: z.number(),
    alertCount: z.number(),
    duration: z.number(),
  }),
  contractInfo: z.object({
    contractId: z.string(),
    partId: z.string(),
    operatorName: z.string(),
    operatorId: z.string(),
    stationId: z.string(),
    testType: z.string(),
  }).optional(),
});

export type SimulationState = z.infer<typeof SimulationStateSchema>;

export const WebSocketMessageSchema = z.object({
  type: z.enum(["state", "log", "ledger", "broadcast", "moduleUpdate", "complete"]),
  data: z.any(),
});

export type WebSocketMessage = z.infer<typeof WebSocketMessageSchema>;

export const scenarios: Scenario[] = [
  {
    id: "complete-success",
    name: "Complete Success",
    description: "Full workflow with all validations passing",
    type: "success",
    icon: "CheckCircle",
    contractId: "SC-2025-001-LP",
    partId: "PART-ABC-12345",
    operatorName: "John Technician",
    operatorId: "USR-TECH-001",
    stationId: "LP-Station-A2",
  },
  {
    id: "wrong-contract-type",
    name: "Wrong Contract Type",
    description: "RT contract at LP station - capability mismatch",
    type: "error",
    icon: "XCircle",
    contractId: "SC-2025-002-RT",
    partId: "PART-XYZ-67890",
    operatorName: "Jane Technician",
    operatorId: "USR-TECH-002",
    stationId: "LP-Station-A2",
  },
  {
    id: "missing-certifications",
    name: "Missing Certifications",
    description: "Operator lacks required certifications",
    type: "error",
    icon: "Ban",
    contractId: "SC-2025-003-LP",
    partId: "PART-DEF-11111",
    operatorName: "Bob Novice",
    operatorId: "USR-TECH-003",
    stationId: "LP-Station-A2",
  },
  {
    id: "wrong-part",
    name: "Wrong Part",
    description: "Part verification failure - mismatch detected",
    type: "error",
    icon: "AlertTriangle",
    contractId: "SC-2025-004-LP",
    partId: "PART-WRONG-88888",
    operatorName: "Carol Expert",
    operatorId: "USR-TECH-004",
    stationId: "LP-Station-A2",
  },
  {
    id: "missing-standards",
    name: "Missing Standards",
    description: "Station missing required SmartContracts",
    type: "error",
    icon: "FileX",
    contractId: "SC-2025-005-LP",
    partId: "PART-GHI-22222",
    operatorName: "Dave Qualified",
    operatorId: "USR-TECH-005",
    stationId: "LP-Station-A2",
  },
  {
    id: "safety-token-failure",
    name: "Safety Token Failure",
    description: "Operator missing required safety tokens",
    type: "error",
    icon: "ShieldAlert",
    contractId: "SC-2025-006-LP",
    partId: "PART-JKL-33333",
    operatorName: "Eve Uncertified",
    operatorId: "USR-TECH-006",
    stationId: "LP-Station-A2",
  },
];
