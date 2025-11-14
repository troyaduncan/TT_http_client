# HTTP Test Case Execution Client

A TypeScript HTTP/HTTPS client for automated test case execution against charging system interfaces. Sends structured test parameters via tab-delimited POST requests and automatically retrieves trace logs.

## Features

- 🔄 **Dual Protocol Support** - Automatic HTTP/HTTPS detection
- 📋 **Tab-Delimited Communication** - Custom format using ASCII 9 separators
- ⚙️ **Flexible Configuration** - Global defaults with per-test overrides
- 📊 **Automatic Log Retrieval** - Fetches trace logs from response hyperlinks
- 🔒 **Type Safety** - Full TypeScript type definitions
- ⚡ **Promise-based API** - Modern async/await patterns

## Installation

```bash
npm install
```

## Building

```bash
# Compile TypeScript to JavaScript
npm run build

# Run compiled version
npm start

# Run TypeScript directly (development)
npm run dev
```

## Usage

### Basic Example

```typescript
import {
  TestCaseExecutionRestRequest,
  TestExecutionInterfaceConfig,
  TestCaseRequestParams,
} from "./src/http_client";

// Configure the interface
const config: TestExecutionInterfaceConfig = {
  hostId: "TM3VKQTB4",
  nTId: "TDuncan28",
  interfaceUrl: "http://10.88.5.53:1095/httpfe",
};

// Define test case parameters
const params: TestCaseRequestParams = {
  GlobalParameters: "brand=WHOLESALE accttype=N2 billcycle=2...",
  
  chargingParameters: {
    SubscriberNumber: "3160212731",
    SubscriberLocation: "44020",
    OtherPartyNumber: "4256496890",
    OtherParameters: "calltype=Gy\nimei=\nunits=77-1",
  },

  accountBefore: {
    Subscription: "plan=basic",
    BucketsCounters: "counter=50",
  },

  expectedResults: {
    AccountAfter: "balance=100",
    CallSetup: "success",
    smsNotification: "none",
  },
};

// Execute test case
try {
  const response = await TestCaseExecutionRestRequest(config, params);
  console.log(response);
} catch (error) {
  console.error("Test execution failed:", error);
}
```

### Overriding Configuration Per Test

You can override `hostId` and `nTId` at the test case level:

```typescript
const params: TestCaseRequestParams = {
  // ... other parameters
  
  hostId: "CustomHost123",  // Overrides config.hostId
  nTId: "CustomUser456",    // Overrides config.nTId
};
```

## API Reference

### Types

#### `TestExecutionInterfaceConfig`

Global configuration for the test execution interface.

```typescript
type TestExecutionInterfaceConfig = {
  hostId: string;        // Default host identifier
  nTId: string;          // Default NT identifier
  interfaceUrl: string;  // HTTP/HTTPS endpoint URL
};
```

#### `TestCaseRequestParams`

Test case input parameters.

```typescript
type TestCaseRequestParams = {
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

  hostId?: string;  // Optional override
  nTId?: string;    // Optional override
};
```

#### `TestexecutionResponse`

Parsed response from test execution.

```typescript
type TestexecutionResponse = {
  SubscriberNumber: string;
  AccountAfter: string;
  CallSetupResult: string;
  TestResult: string;
  TestLogs: string;
  result5: string;
  result6: string;
  traceLogslHyperlink: string;
  tracelogsfilename?: string;  // Auto-generated
  traceLogUrl?: string;        // Auto-generated
  traceLogs?: string;          // Auto-fetched
};
```

### Functions

#### `TestCaseExecutionRestRequest(config, params)`

Executes a test case against the configured interface.

**Parameters:**
- `config: TestExecutionInterfaceConfig` - Interface configuration
- `params: TestCaseRequestParams` - Test case parameters

**Returns:** `Promise<TestexecutionResponse>`

**Throws:** Rejects with error message if request fails

## Communication Protocol

### Request Format

The client sends a POST request with tab-delimited (`\t`) body containing:

1. GlobalParameters
2. SubscriberNumber
3. SubscriberLocation
4. OtherPartyNumber
5. OtherParameters
6. Subscription
7. BucketsCounters
8. AccountAfter
9. CallSetup
10. hostId (effective)
11. nTId (effective)
12. smsNotification

### Response Format

The server responds with tab-delimited data containing:

1. SubscriberNumber
2. AccountAfter
3. CallSetupResult
4. TestResult
5. TestLogs
6. result5
7. result6
8. traceLogslHyperlink

### Automatic Trace Log Retrieval

If the response includes a `traceLogslHyperlink`, the client:
1. Parses the URL to extract filename components
2. Constructs the full trace log URL
3. Fetches the log file via HTTP GET
4. Includes the log content in the `traceLogs` field

## Examples

See the `examples/` directory for complete working examples:

- `examples/basic-usage.ts` - Basic test case execution

## Project Structure

```
http_client/
├── src/
│   └── http_client.ts      # Main TypeScript source
├── examples/
│   └── basic-usage.ts      # Example usage
├── dist/                   # Compiled JavaScript output
├── package.json            # Project configuration
├── tsconfig.json           # TypeScript configuration
└── README.md              # This file
```

## Development

### Prerequisites

- Node.js 18+
- TypeScript 5.9+

### Scripts

```bash
npm run build   # Compile TypeScript
npm start       # Run compiled code
npm run dev     # Run with ts-node (no compilation)
```

## License

ISC

## Author

(Add author information)
