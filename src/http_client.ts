import http, { RequestOptions } from "http";
import https from "https";
import { URL } from "url";

/**
 * Type definition for the interface configuration (global defaults)
 */
export type TestExecutionInterfaceConfig = {
  hostId: string;
  nTId: string;
  interfaceUrl: string;
};

/**
 * Type definition for the request parameters (test case input)
 * hostId/nTId are optional overrides at the test case level
 */
export type TestCaseRequestParams = {
  GlobalParameters: string;

  chargingParameters: {
    SubscriberNumber: string;
    SubscriberLocation: string;
    OtherPartyNumber: string;
    OtherParameters?: string;
  };

  accountBefore: {
    Subscription?: string;
    BucketsCounters?: string;
  };

  expectedResults: {
    AccountAfter?: string;
    CallSetup?: string;
    smsNotification?: string;
  };

  hostId?: string; // optional override
  nTId?: string;   // optional override
};

/**
 * Type definition for the parsed response (test case execution output)
 */
export type TestexecutionResponse = {
  SubscriberNumber: string;
  AccountAfter: string;
  CallSetupResult: string;
  TestResult: string;
  TestLogs: string;
  result5: string;
  result6: string;
  traceLogslHyperlink: string;
  tracelogsfilename?: string;
  traceLogUrl?: string;
  traceLogs?: string;
};

/**
 * Fetch file via HTTP GET and return contents
 */
function fetchTraceLog(fileUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!fileUrl) return resolve("");

    try {
      const urlObj = new URL(fileUrl);
      const protocol = urlObj.protocol === "https:" ? https : http;

      protocol
        .get(fileUrl, (res) => {
          let data = "";
          res.setEncoding("utf8");

          res.on("data", (chunk) => {
            data += chunk;
          });

          res.on("end", () => resolve(data));
        })
        .on("error", (err) => {
          reject(`Error fetching trace log file: ${err.message}`);
        });
    } catch (err) {
      reject(`Invalid traceLogUrl: ${fileUrl}`);
    }
  });
}

/**
 * HTTP REST client for executing a test case
 */
export async function TestCaseExecutionRestRequest(
  config: TestExecutionInterfaceConfig,
  params: TestCaseRequestParams
): Promise<TestexecutionResponse> {
  // Validate required configuration
  if (!config.interfaceUrl) {
    throw new Error("Configuration error: interfaceUrl is required");
  }
  if (!config.hostId) {
    throw new Error("Configuration error: hostId is required");
  }
  if (!config.nTId) {
    throw new Error("Configuration error: nTId is required");
  }

  // Validate required parameters
  if (!params.chargingParameters) {
    throw new Error("Request error: chargingParameters is required");
  }
  if (!params.chargingParameters.SubscriberNumber) {
    throw new Error("Request error: chargingParameters.SubscriberNumber is required");
  }
  if (!params.chargingParameters.SubscriberLocation) {
    throw new Error("Request error: chargingParameters.SubscriberLocation is required");
  }
  if (!params.chargingParameters.OtherPartyNumber) {
    throw new Error("Request error: chargingParameters.OtherPartyNumber is required");
  }

  const urlObj = new URL(config.interfaceUrl);
  const isHttps = urlObj.protocol === "https:";

  // Determine effective hostId/nTId (request override > config default)
  const effectiveHostId = params.hostId ?? config.hostId;
  const effectiveNTId = params.nTId ?? config.nTId;

  // Build request body with ASCII 9 (tab separator)
  const bodyContent = [
    params.GlobalParameters || "",
    params.chargingParameters.SubscriberNumber || "",
    params.chargingParameters.SubscriberLocation || "",
    params.chargingParameters.OtherPartyNumber || "",
    params.chargingParameters.OtherParameters || "",
    params.accountBefore.Subscription || "",
    params.accountBefore.BucketsCounters || "",
    params.expectedResults.AccountAfter || "",
    params.expectedResults.CallSetup || "",
    effectiveHostId || "",
    effectiveNTId || "",
    params.expectedResults.smsNotification || "",
  ].join("\t");

  const options: RequestOptions = {
    hostname: urlObj.hostname,
    port: urlObj.port || (isHttps ? 443 : 80),
    path: urlObj.pathname + urlObj.search,
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
      "Content-Length": Buffer.byteLength(bodyContent),
    },
  };

  const protocol = isHttps ? https : http;

  return new Promise<TestexecutionResponse>((resolve, reject) => {
    console.log(`🌐 Sending request to ${urlObj.hostname}:${urlObj.port || (isHttps ? 443 : 80)}${urlObj.pathname}`);
    
    const req = protocol.request(options, (res) => {
      console.log(`📡 Response status: ${res.statusCode}`);
      let responseData = "";

      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        responseData += chunk;
      });

      res.on("end", async () => {
        console.log("Raw Response:", responseData);

        const tokens = responseData.split("\t");

        const responseToken: TestexecutionResponse = {
          SubscriberNumber: tokens[0] || "",
          AccountAfter: tokens[1] || "",
          CallSetupResult: tokens[2] || "",
          TestResult: tokens[3] || "",
          TestLogs: tokens[4] || "",
          result5: tokens[5] || "",
          result6: tokens[6] || "",
          traceLogslHyperlink: tokens[7] || "",
        };

        // If hyperlink is available, build filename, URL, and fetch logs
        if (responseToken.traceLogslHyperlink) {
          const parts = responseToken.traceLogslHyperlink.split("/");
          if (parts.length >= 7) {
            responseToken.tracelogsfilename =
              parts[5] + "-" + parts[6] + "-SDP.txt";
          } else {
            responseToken.tracelogsfilename = "unknown-SDP.txt";
          }

          let baseUrl = responseToken.traceLogslHyperlink;
          if (!baseUrl.endsWith("/")) {
            baseUrl += "/";
          }

          responseToken.traceLogUrl =
            baseUrl + responseToken.tracelogsfilename;

          try {
            responseToken.traceLogs = await fetchTraceLog(
              responseToken.traceLogUrl
            );
          } catch (err) {
            responseToken.traceLogs = `Error retrieving logs: ${err}`;
          }
        }

        console.log("Parsed Response:", responseToken);
        resolve(responseToken);
      });
    });

    req.on("error", (err) => {
      console.error("❌ Request error:", err.message);
      reject(`Request error: ${err.message}`);
    });

    req.on("timeout", () => {
      console.error("⏱️  Request timeout");
      req.destroy();
      reject("Request timeout");
    });

    // Set timeout to 30 seconds
    req.setTimeout(30000);

    console.log("📤 Sending body content...");
    req.write(bodyContent);
    req.end();
  });
}
