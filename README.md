# HTTP Test Case Execution Client

A full-stack TypeScript application for automated test case execution against charging system interfaces. Features a React frontend with Express backend, sending structured test parameters via tab-delimited POST requests and automatically retrieving trace logs.

## Features

- 🔄 **Dual Protocol Support** - Automatic HTTP/HTTPS detection
- 📋 **Tab-Delimited Communication** - Custom format using ASCII 9 separators
- ⚙️ **Flexible Configuration** - Global defaults with per-test overrides
- 📊 **Automatic Log Retrieval** - Fetches trace logs from response hyperlinks
- 🔒 **Type Safety** - Full TypeScript type definitions
- ⚡ **Promise-based API** - Modern async/await patterns
- 🎨 **React UI** - Modern web interface for test execution
- 🚀 **Express API** - RESTful backend server

## Installation

```bash
# Install root dependencies
npm install

# Install client dependencies
npm run install:client
```

## Quick Start

### Option 1: Run the Full Application (Frontend + Backend)

```bash
# Terminal 1 - Start backend server
npm run server

# Terminal 2 - Start React frontend
npm run client
```

Then open http://localhost:3000 in your browser.

### Option 2: Use as Library

```bash
# Run the example
npx ts-node examples/basic-usage.ts
```

## Usage

### Web Interface

1. **Start the backend server:**
   ```bash
   npm run server
   ```
   Server runs on http://localhost:3001

2. **Start the frontend:**
   ```bash
   npm run client
   ```
   Frontend runs on http://localhost:3000

3. **Configure and Execute:**
   - Open http://localhost:3000
   - Configure Host ID, NT ID, and Interface URL
   - Fill in charging parameters
   - Click "Execute Test Case"
   - View results including trace logs

### API Endpoints

#### `GET /api/health`
Health check endpoint.

#### `GET /api/config`
Get current configuration.

#### `POST /api/execute`
Execute a test case. See API Reference below for request/response format.

#### `POST /api/config`
Update default configuration.

### Library Usage Example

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
│   └── http_client.ts      # Core HTTP client library
├── server/
│   └── index.ts            # Express backend API
├── client/                 # React frontend
│   ├── src/
│   │   ├── App.tsx        # Main React component
│   │   ├── App.css        # Styles
│   │   └── main.tsx       # React entry point
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── examples/
│   └── basic-usage.ts     # Example usage
├── dist/                  # Compiled output
├── package.json
├── tsconfig.json
└── README.md
```

## Development

### Prerequisites

- Node.js 18+
- TypeScript 5.9+

### Scripts

```bash
npm run server          # Start Express backend (port 3001)
npm run client          # Start React frontend (port 3000)
npm run build           # Build TypeScript library
npm run build:client    # Build React frontend for production
npm run dev             # Run example with ts-node
npm run install:client  # Install client dependencies
```

## License

ISC

## Author

Troy Duncan
