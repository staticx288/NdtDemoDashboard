import { WebSocket } from "ws";
import type {
  SimulationState,
  ModuleState,
  LogEntry,
  LedgerEntry,
  Broadcast,
  Scenario,
} from "@shared/schema";
import { scenarios } from "@shared/schema";
import { randomUUID } from "crypto";

export class SimulationEngine {
  private scenario: Scenario;
  private ws: WebSocket;
  private state: SimulationState;
  private isRunning: boolean = false;
  private startTime: number = 0;

  constructor(scenarioId: string, ws: WebSocket) {
    const scenario = scenarios.find((s) => s.id === scenarioId);
    if (!scenario) {
      throw new Error(`Scenario not found: ${scenarioId}`);
    }

    this.scenario = scenario;
    this.ws = ws;
    this.state = this.initializeState();
  }

  private initializeState(): SimulationState {
    const modules: ModuleState[] = [
      { name: "gatekeeper", displayName: "Gatekeeper", icon: "DoorOpen", status: "pending" },
      { name: "vision", displayName: "Vision", icon: "Camera", status: "pending" },
      { name: "safety", displayName: "Safety", icon: "Shield", status: "pending" },
      { name: "maintenance", displayName: "Maintenance", icon: "Wrench", status: "pending" },
      { name: "compliance", displayName: "Compliance", icon: "Scale", status: "pending" },
      { name: "standards", displayName: "Standards", icon: "FileText", status: "pending" },
      { name: "guardian", displayName: "Guardian", icon: "ShieldCheck", status: "pending" },
      { name: "handoff", displayName: "Handoff", icon: "Send", status: "pending" },
    ];

    return {
      scenarioId: this.scenario.id,
      status: "pending",
      modules,
      logs: [],
      ledgerEntries: [],
      broadcasts: [],
      metrics: {
        ledgerCount: 0,
        broadcastCount: 0,
        alertCount: 0,
        duration: 0,
      },
      contractInfo: {
        contractId: this.scenario.contractId,
        partId: this.scenario.partId,
        operatorName: this.scenario.operatorName,
        operatorId: this.scenario.operatorId,
        stationId: this.scenario.stationId,
        testType: this.scenario.contractId.includes("RT") ? "RT" : "LP",
      },
    };
  }

  private send(type: string, data: any) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, data }));
    }
  }

  private addLog(module: string, message: string, type: "info" | "success" | "error" | "warning", iconName: string, indent: number = 0) {
    const log: LogEntry = {
      id: randomUUID(),
      timestamp: new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }) + "." + String(Date.now() % 1000).padStart(3, "0"),
      module,
      message,
      type,
      icon: iconName,
      indent,
    };
    this.state.logs.push(log);
    this.send("log", log);
  }

  private addLedger(module: string, action: string) {
    const entry: LedgerEntry = {
      id: randomUUID(),
      timestamp: new Date().toISOString(),
      module,
      action,
      smartId: this.scenario.operatorId,
      contractId: this.scenario.contractId,
      hashSignature: `hash_${String(this.state.ledgerEntries.length).padStart(6, "0")}`,
    };
    this.state.ledgerEntries.push(entry);
    this.state.metrics.ledgerCount++;
    this.send("ledger", entry);
    this.addLog("Ledger", `Logged: ${module}.${action} by ${this.scenario.operatorId} for ${this.scenario.contractId}`, "info", "BookOpen", 0);
  }

  private addBroadcast(message: string, type: "info" | "alert", severity: "low" | "medium" | "high" | "critical" | "emergency" = "low") {
    const broadcast: Broadcast = {
      id: randomUUID(),
      timestamp: new Date().toLocaleTimeString(),
      type,
      severity,
      message,
    };
    this.state.broadcasts.push(broadcast);
    this.state.metrics.broadcastCount++;
    if (type === "alert") {
      this.state.metrics.alertCount++;
    }
    this.send("broadcast", broadcast);
    this.addLog("InfoBroadcast", message, type === "alert" ? "error" : "info", type === "alert" ? "AlertCircle" : "Radio", 0);
  }

  private updateModule(name: string, updates: Partial<ModuleState>) {
    const module = this.state.modules.find((m) => m.name === name);
    if (module) {
      Object.assign(module, updates);
      this.send("moduleUpdate", { ...module, ...updates });
    }
  }

  private async sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async run() {
    this.isRunning = true;
    this.startTime = Date.now();
    this.state.status = "active";
    this.send("state", this.state);

    switch (this.scenario.id) {
      case "complete-success":
        await this.runCompleteSuccess();
        break;
      case "wrong-contract-type":
        await this.runWrongContractType();
        break;
      case "missing-certifications":
        await this.runMissingCertifications();
        break;
      case "wrong-part":
        await this.runWrongPart();
        break;
      case "missing-standards":
        await this.runMissingStandards();
        break;
      case "safety-token-failure":
        await this.runSafetyTokenFailure();
        break;
    }

    const duration = (Date.now() - this.startTime) / 1000;
    this.state.metrics.duration = duration;

    this.send("complete", {
      status: this.state.status,
      duration,
    });
  }

  private async runCompleteSuccess() {
    this.addBroadcast(`Beginning three-point validation for ${this.scenario.contractId}`, "info");
    this.addLedger("Gatekeeper", "validation_started");

    await this.sleep(500);
    this.updateModule("gatekeeper", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Gatekeeper", `Processing handoff for ${this.scenario.contractId}`, "info", "DoorOpen", 0);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying SmartContract ${this.scenario.contractId}`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `SmartContract valid for ${this.scenario.stationId}`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying operator ${this.scenario.operatorName} (${this.scenario.operatorId})`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `Operator authorized with certifications: ['NDT_Level_2', 'LP_Certified', 'hazmat_certified']`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying required SmartContracts for ${this.scenario.contractId}`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `All required SmartContracts present: ['MN-LP-A (maintenance)', 'MN-TOOL-CAL (maintenance)', 'SF-PPE-STD (safety)', 'SF-LP-C (safety)', 'LP-Checklist-Red (compliance)', 'SP-LP-PROCESS-2 (compliance)', 'ST-ASTM-E165 (standards)', 'ST-ISO-9001 (standards)']`, "success", "CheckCircle", 1);

    await this.sleep(300);
    this.addLog("Gatekeeper", "ALLOW: All validations passed", "success", "CheckCircle", 1);
    this.updateModule("gatekeeper", { status: "success", endTime: new Date().toISOString() });

    this.addBroadcast(`All validations passed for ${this.scenario.contractId} - proceeding to vision verification`, "info");
    this.addLedger("Gatekeeper", "validation_passed");

    await this.sleep(600);
    this.addBroadcast(`Beginning QR scan and part verification for ${this.scenario.partId}`, "info");
    this.addLedger("Vision", "qr_scan_started");

    this.updateModule("vision", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Vision", `Scanning QR code for ${this.scenario.contractId}`, "info", "Camera", 0);
    await this.sleep(500);
    this.addLog("Vision", `QR code valid - Part ID: ${this.scenario.partId}`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Vision", `Verifying part ${this.scenario.partId} against reference images`, "info", "Camera", 0);
    await this.sleep(600);
    this.addLog("Vision", "Part verified - Match confidence: 95.00%", "success", "CheckCircle", 1);
    this.updateModule("vision", { status: "success", endTime: new Date().toISOString() });

    this.addBroadcast(`Part ${this.scenario.partId} successfully verified - proceeding to safety validation`, "info");
    this.addLedger("Vision", "verification_complete");

    await this.sleep(500);
    this.addBroadcast(`Test started on Part ${this.scenario.partId} by ${this.scenario.operatorName}`, "info");
    this.addBroadcast(`Executing safety protocol validation for ${this.scenario.contractId}`, "info");

    this.updateModule("safety", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Safety", `Executing SmartSafety contract for ${this.scenario.contractId}`, "info", "Shield", 0);

    await this.sleep(400);
    this.addLog("Safety", "Checking: PPE_REQUIRED", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("Safety", "PPE compliance verified via SF-PPE-STD contract", "success", "CheckCircle", 2);

    await this.sleep(400);
    this.addLog("Safety", "Checking: HAZMAT_CLEARANCE", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("Safety", "HAZMAT clearance verified via SF-LP-C contract", "success", "CheckCircle", 2);

    await this.sleep(300);
    this.addLog("Safety", "All safety requirements satisfied", "success", "CheckCircle", 1);
    this.updateModule("safety", { status: "success", endTime: new Date().toISOString() });

    this.addBroadcast(`All safety requirements validated for ${this.scenario.contractId}`, "info");
    this.addLedger("SafetyNode", "safety_validated");

    await this.sleep(500);
    this.addBroadcast(`Validating equipment and calibration for ${this.scenario.contractId}`, "info");

    this.updateModule("maintenance", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Maintenance", `Executing SmartMaintenance contract for ${this.scenario.contractId}`, "info", "Wrench", 0);

    await this.sleep(400);
    this.addLog("Maintenance", "Validating: pre_test_calibration", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("Maintenance", "Equipment calibration verified via MN-LP-A contract", "success", "CheckCircle", 2);

    await this.sleep(400);
    this.addLog("Maintenance", "Validating: environmental_conditions", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("Maintenance", "Environmental conditions validated via maintenance sensors", "success", "CheckCircle", 2);

    await this.sleep(400);
    this.addLog("Maintenance", "Validating: tool_readiness", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("Maintenance", "Tools calibrated and ready per MN-TOOL-CAL contract", "success", "CheckCircle", 2);

    await this.sleep(300);
    this.addLog("Maintenance", "All maintenance requirements satisfied", "success", "CheckCircle", 1);
    this.updateModule("maintenance", { status: "success", endTime: new Date().toISOString() });

    this.addBroadcast(`All equipment maintenance requirements validated for ${this.scenario.contractId}`, "info");
    this.addLedger("MaintenanceNode", "maintenance_validated");

    await this.sleep(500);
    this.addBroadcast(`Validating testing compliance procedures for ${this.scenario.contractId}`, "info");

    this.updateModule("compliance", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Compliance", `Executing SmartCompliance contract for ${this.scenario.contractId}`, "info", "Scale", 0);

    await this.sleep(400);
    this.addLog("Compliance", "Validating: must_complete_before_test", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("Compliance", "Pre-test requirements completion verified via LP-Checklist-Red", "success", "CheckCircle", 2);

    await this.sleep(400);
    this.addLog("Compliance", "Validating: require_acknowledgement", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("Compliance", "Operator acknowledgement confirmed via SP-LP-PROCESS-2", "success", "CheckCircle", 2);

    await this.sleep(300);
    this.addLog("Compliance", "All compliance conditions met", "success", "CheckCircle", 1);
    this.updateModule("compliance", { status: "success", endTime: new Date().toISOString() });

    this.addBroadcast(`All testing compliance conditions validated for ${this.scenario.contractId}`, "info");
    this.addLedger("ComplianceNode", "compliance_validated");

    await this.sleep(500);
    this.addBroadcast(`Validating industry standards for ${this.scenario.contractId}`, "info");

    this.updateModule("standards", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Standards", `Executing SmartStandards contract for ${this.scenario.contractId}`, "info", "FileText", 0);

    await this.sleep(400);
    this.addLog("Standards", "Validating: ASTM_E165", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("Standards", "ASTM E165 liquid penetrant standard verified via ST-ASTM-E165", "success", "CheckCircle", 2);

    await this.sleep(400);
    this.addLog("Standards", "Validating: ISO_9001", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("Standards", "ISO 9001 quality management verified via ST-ISO-9001", "success", "CheckCircle", 2);

    await this.sleep(300);
    this.addLog("Standards", "All standards requirements satisfied", "success", "CheckCircle", 1);
    this.updateModule("standards", { status: "success", endTime: new Date().toISOString() });

    this.addBroadcast(`All industry standards validated for ${this.scenario.contractId}`, "info");
    this.addLedger("StandardsNode", "standards_validated");

    await this.sleep(800);
    this.addLog("Test Execution", "Performing liquid penetrant test...", "info", "Microscope", 0);
    this.addBroadcast(`Liquid penetrant testing initiated for part ${this.scenario.partId}`, "info");
    await this.sleep(1200);
    this.addLog("Test Execution", "Test completed successfully", "success", "CheckCircle", 1);
    this.addBroadcast(`Liquid penetrant test completed successfully for part ${this.scenario.partId}`, "info");
    this.addLedger("TestExecution", "test_completed");

    await this.sleep(500);
    this.addBroadcast(`Quality assurance validation in progress for ${this.scenario.contractId}`, "info");

    this.addLog("QA", `Executing SmartQA contract for ${this.scenario.contractId}`, "info", "Target", 0);
    await this.sleep(400);
    this.addLog("QA", "Validating: test_procedure_adherence", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("QA", "Test procedure followed correctly", "success", "CheckCircle", 2);

    await this.sleep(400);
    this.addLog("QA", "Validating: result_accuracy", "info", "Search", 1);
    await this.sleep(300);
    this.addLog("QA", "Test results within acceptable parameters", "success", "CheckCircle", 2);

    await this.sleep(300);
    this.addLog("QA", "All QA validations passed", "success", "CheckCircle", 1);

    this.addBroadcast(`Quality assurance validation completed for ${this.scenario.contractId}`, "info");
    this.addLedger("QANode", "qa_validated");

    await this.sleep(500);
    this.addBroadcast(`Guardian performing final verification for ${this.scenario.contractId}`, "info");

    this.updateModule("guardian", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Guardian", `Authorizing handoff for ${this.scenario.contractId}`, "info", "Shield", 0);

    await this.sleep(400);
    this.addLog("Guardian", `Verifying all signoffs for ${this.scenario.contractId}`, "info", "Shield", 0);
    await this.sleep(500);
    this.addLog("Guardian", "All required signoffs received: ['Safety', 'Maintenance', 'Compliance', 'Standards', 'QA']", "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Guardian", `Creating local backup for ${this.scenario.contractId}`, "info", "Save", 0);
    await this.sleep(400);
    this.addLog("Guardian", `Local backup saved: test_results_${this.scenario.contractId}.json`, "success", "CheckCircle", 1);
    this.addLog("Guardian", "Handoff authorized - all validations complete", "success", "CheckCircle", 1);
    this.updateModule("guardian", { status: "success", endTime: new Date().toISOString() });

    this.addBroadcast(`Test completed on Part ${this.scenario.partId}. Results validated.`, "info");
    this.addLedger("Guardian", "handoff_authorized");

    await this.sleep(500);
    this.addBroadcast(`Initiating dual-direction data transfer for ${this.scenario.contractId}`, "info");

    this.updateModule("handoff", { status: "active", startTime: new Date().toISOString() });
    this.addLog("HandoffNode", `Executing dual transfer for ${this.scenario.contractId}`, "info", "Send", 0);

    await this.sleep(400);
    this.addLog("HandoffNode", "Transferring test results to Business Hub", "info", "Send", 1);
    await this.sleep(600);
    this.addLog("HandoffNode", "Business Hub transfer complete", "success", "CheckCircle", 2);

    await this.sleep(400);
    this.addLog("HandoffNode", `Reading routing trigger from ${this.scenario.contractId}`, "info", "FileText", 0);
    await this.sleep(300);
    this.addLog("HandoffNode", "Next destination: MT-Station-B1", "info", "MapPin", 1);
    this.addLog("HandoffNode", "Transferring handoff to MT-Station-B1", "info", "Send", 1);
    await this.sleep(600);
    this.addLog("HandoffNode", "MT-Station-B1 transfer complete", "success", "CheckCircle", 2);
    this.updateModule("handoff", { status: "success", endTime: new Date().toISOString() });

    this.addBroadcast(`Test completed. Data transferred to Business Hub and MT-Station-B1. Part ready for pickup.`, "info");
    this.addBroadcast(`Next Station Alert: Part ${this.scenario.partId} incoming from ${this.scenario.stationId}. SmartContract ${this.scenario.contractId} ready for execution.`, "info");
    this.addLedger("HandoffNode", "transfer_complete");

    this.state.status = "success";
  }

  private async runWrongContractType() {
    this.addBroadcast(`Attempting validation for RT contract ${this.scenario.contractId} at LP station`, "info");

    await this.sleep(500);
    this.updateModule("gatekeeper", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Gatekeeper", `Processing handoff for ${this.scenario.contractId}`, "info", "DoorOpen", 0);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying SmartContract ${this.scenario.contractId}`, "info", "Lock", 0);
    await this.sleep(500);
    this.addLog("Gatekeeper", `SmartContract not valid for ${this.scenario.stationId}`, "error", "XCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying operator ${this.scenario.operatorName} (${this.scenario.operatorId})`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `Operator authorized with certifications: ['NDT_Level_2', 'RT_Certified', 'pre_test_calibration']`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", "Verifying station capability for RT", "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", "All required SmartContracts present and loaded", "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", "BLOCK: Validation failed", "error", "XCircle", 1);
    this.updateModule("gatekeeper", { status: "failed", endTime: new Date().toISOString() });

    for (let i = 1; i < this.state.modules.length; i++) {
      this.updateModule(this.state.modules[i].name, { status: "skipped" });
    }

    this.addBroadcast(`RT contract ${this.scenario.contractId} cannot be executed at LP station`, "alert", "high");
    this.addBroadcast(`Contract ${this.scenario.contractId} rejected - station capability mismatch`, "info");

    this.state.status = "failed";
  }

  private async runMissingCertifications() {
    await this.sleep(500);
    this.updateModule("gatekeeper", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Gatekeeper", `Processing handoff for ${this.scenario.contractId}`, "info", "DoorOpen", 0);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying SmartContract ${this.scenario.contractId}`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `SmartContract valid for ${this.scenario.stationId}`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying operator ${this.scenario.operatorName} (${this.scenario.operatorId})`, "info", "Lock", 0);
    await this.sleep(500);
    this.addLog("Gatekeeper", `Operator missing required certifications: ['pre_test_calibration', 'environmental_conditions', 'radiation_safety']`, "error", "XCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", "Verifying station capability for LP", "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", "All required SmartContracts present and loaded", "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", "BLOCK: Validation failed", "error", "XCircle", 1);
    this.updateModule("gatekeeper", { status: "failed", endTime: new Date().toISOString() });

    for (let i = 1; i < this.state.modules.length; i++) {
      this.updateModule(this.state.modules[i].name, { status: "skipped" });
    }

    this.state.status = "blocked";
  }

  private async runWrongPart() {
    this.addBroadcast(`Beginning three-point validation for ${this.scenario.contractId}`, "info");

    await this.sleep(500);
    this.updateModule("gatekeeper", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Gatekeeper", `Processing handoff for ${this.scenario.contractId}`, "info", "DoorOpen", 0);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying SmartContract ${this.scenario.contractId}`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `SmartContract valid for ${this.scenario.stationId}`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying operator ${this.scenario.operatorName} (${this.scenario.operatorId})`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `Operator authorized with certifications: ['NDT_Level_3', 'LP_Certified', 'pre_test_calibration']`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", "Verifying station capability for LP", "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", "All required SmartContracts present and loaded", "success", "CheckCircle", 1);

    await this.sleep(300);
    this.addLog("Gatekeeper", "ALLOW: All validations passed", "success", "CheckCircle", 1);
    this.updateModule("gatekeeper", { status: "success", endTime: new Date().toISOString() });

    await this.sleep(600);
    this.updateModule("vision", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Vision", `Scanning QR code for ${this.scenario.contractId}`, "info", "Camera", 0);
    await this.sleep(500);
    this.addLog("Vision", `QR code valid - Part ID: ${this.scenario.partId}`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Vision", `Verifying part ${this.scenario.partId} against reference images`, "info", "Camera", 0);
    await this.sleep(600);
    this.addLog("Vision", `Part verification failed - Expected: PART-EXPECTED-99999, Got: ${this.scenario.partId}`, "error", "XCircle", 1);
    this.updateModule("vision", { status: "failed", endTime: new Date().toISOString() });

    for (let i = 2; i < this.state.modules.length; i++) {
      this.updateModule(this.state.modules[i].name, { status: "skipped" });
    }

    this.state.status = "failed";
  }

  private async runMissingStandards() {
    await this.sleep(500);
    this.updateModule("gatekeeper", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Gatekeeper", `Processing handoff for ${this.scenario.contractId}`, "info", "DoorOpen", 0);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying SmartContract ${this.scenario.contractId}`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `SmartContract valid for ${this.scenario.stationId}`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying operator ${this.scenario.operatorName} (${this.scenario.operatorId})`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `Operator authorized with certifications: ['NDT_Level_2', 'LP_Certified', 'pre_test_calibration']`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", "Verifying station capability for LP", "info", "Lock", 0);
    await this.sleep(500);
    this.addLog("Gatekeeper", "Missing required SmartContracts", "error", "XCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", "BLOCK: Validation failed", "error", "XCircle", 1);
    this.updateModule("gatekeeper", { status: "failed", endTime: new Date().toISOString() });

    for (let i = 1; i < this.state.modules.length; i++) {
      this.updateModule(this.state.modules[i].name, { status: "skipped" });
    }

    this.state.status = "blocked";
  }

  private async runSafetyTokenFailure() {
    await this.sleep(500);
    this.updateModule("gatekeeper", { status: "active", startTime: new Date().toISOString() });
    this.addLog("Gatekeeper", `Processing handoff for ${this.scenario.contractId}`, "info", "DoorOpen", 0);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying SmartContract ${this.scenario.contractId}`, "info", "Lock", 0);
    await this.sleep(300);
    this.addLog("Gatekeeper", `SmartContract valid for ${this.scenario.stationId}`, "success", "CheckCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", `Verifying operator ${this.scenario.operatorName} (${this.scenario.operatorId})`, "info", "Lock", 0);
    await this.sleep(500);
    this.addLog("Gatekeeper", `Operator missing required safety tokens: ['SafetyCertified']`, "error", "XCircle", 1);

    await this.sleep(400);
    this.addLog("Gatekeeper", "BLOCK: Validation failed", "error", "XCircle", 1);
    this.updateModule("gatekeeper", { status: "failed", endTime: new Date().toISOString() });

    for (let i = 1; i < this.state.modules.length; i++) {
      this.updateModule(this.state.modules[i].name, { status: "skipped" });
    }

    this.addBroadcast(`Operator ${this.scenario.operatorName} missing required safety tokens (PPE compliance)`, "alert", "high");

    this.state.status = "blocked";
  }

  stop() {
    this.isRunning = false;
  }
}
