import express, { Request, Response } from "express";
import cors from "cors";
import {
  TestCaseExecutionRestRequest,
  TestExecutionInterfaceConfig,
  TestCaseRequestParams,
  TestexecutionResponse,
} from "../src/http_client";

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Default configuration (can be overridden per request)
const defaultConfig: TestExecutionInterfaceConfig = {
  hostId: "TM3VKQTB4",
  nTId: "TDuncan28",
  interfaceUrl: "http://10.88.5.53:1095/httpfe",
};

// Health check endpoint
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Get current configuration
app.get("/api/config", (req: Request, res: Response) => {
  res.json(defaultConfig);
});

// Execute test case
app.post("/api/execute", async (req: Request, res: Response) => {
  try {
    console.log("\n📥 Received test execution request");
    const { config, params } = req.body;

    // Validate request
    if (!params || !params.chargingParameters) {
      console.log("❌ Validation failed: Missing required parameters");
      return res.status(400).json({
        error: "Invalid request",
        message: "Missing required parameters",
      });
    }

    // Merge config with defaults
    const effectiveConfig: TestExecutionInterfaceConfig = {
      ...defaultConfig,
      ...config,
    };

    console.log("⚙️  Effective config:", effectiveConfig);
    console.log("📋 Subscriber:", params.chargingParameters.SubscriberNumber);
    console.log("🚀 Executing test case...");

    // Execute test case with timeout
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("Request timeout after 60 seconds")), 60000);
    });

    const response: TestexecutionResponse = await Promise.race([
      TestCaseExecutionRestRequest(effectiveConfig, params),
      timeoutPromise
    ]);

    console.log("✅ Test execution completed successfully");
    res.json({
      success: true,
      data: response,
    });
  } catch (error: any) {
    console.error("❌ Test execution error:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Test execution failed",
    });
  }
});

// Update configuration
app.post("/api/config", (req: Request, res: Response) => {
  try {
    const { hostId, nTId, interfaceUrl } = req.body;

    if (hostId) defaultConfig.hostId = hostId;
    if (nTId) defaultConfig.nTId = nTId;
    if (interfaceUrl) defaultConfig.interfaceUrl = interfaceUrl;

    res.json({
      success: true,
      config: defaultConfig,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API endpoint: http://localhost:${PORT}/api/execute`);
  console.log(`⚙️  Config endpoint: http://localhost:${PORT}/api/config\n`);
});
