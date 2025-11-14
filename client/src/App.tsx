import { useState } from 'react';
import './App.css';

interface TestConfig {
  hostId: string;
  nTId: string;
  interfaceUrl: string;
}

interface ChargingParams {
  SubscriberNumber: string;
  SubscriberLocation: string;
  OtherPartyNumber: string;
  OtherParameters: string;
}

interface TestResponse {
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
}

function App() {
  const [config, setConfig] = useState<TestConfig>({
    hostId: 'TM3VKQTB4',
    nTId: 'TDuncan28',
    interfaceUrl: 'http://10.88.5.53:1095/httpfe'
  });

  const [chargingParams, setChargingParams] = useState<ChargingParams>({
    SubscriberNumber: '8081259975',
    SubscriberLocation: '44020',
    OtherPartyNumber: '4256496890',
    OtherParameters: 'calltype=Gy\\nimei=\\nunits=77-1\\nocc='
  });

  const [globalParams, setGlobalParams] = useState<string>(
    'brand=WHOLESALE accttype=N2 billcycle=2 eda=bledapcluster14 edawait=20 tps=5 occ=caf2-system.dlb0.appgroup1.t-mobile.com air=cairbl001 plan= createacct= pcrf=npcbe2de2.epc.mnc310.mcc310.3gppnetwork.org multiline= addon= offers= onv= tether= starterstash= sc=366 sob= pam= ma= ua1= offerlink= sko=67 skt=68 imsi= imei= scp=12063133019 ringdur=0 acrtimer= annctimer=0 subsno=20611 otherno=4256496890 loc=310260/12063138/216155161164 napwait=10 qos= opid=5500 sdptraceandsms=csdpbl103'
  );

  const [response, setResponse] = useState<TestResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExecute = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          config,
          params: {
            GlobalParameters: globalParams,
            chargingParameters: chargingParams,
            accountBefore: {},
            expectedResults: {
              smsNotification: 'none'
            }
          }
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Request failed');
      }

      setResponse(data.data);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🧪 HTTP Test Execution Client</h1>
        <p>Execute test cases against charging system interfaces</p>
      </header>

      <div className="container">
        {/* Configuration Section */}
        <section className="card">
          <h2>Configuration</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Host ID</label>
              <input
                type="text"
                value={config.hostId}
                onChange={(e) => setConfig({ ...config, hostId: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>NT ID</label>
              <input
                type="text"
                value={config.nTId}
                onChange={(e) => setConfig({ ...config, nTId: e.target.value })}
              />
            </div>
            <div className="form-group full-width">
              <label>Interface URL</label>
              <input
                type="text"
                value={config.interfaceUrl}
                onChange={(e) => setConfig({ ...config, interfaceUrl: e.target.value })}
              />
            </div>
          </div>
        </section>

        {/* Charging Parameters */}
        <section className="card">
          <h2>Charging Parameters</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Subscriber Number</label>
              <input
                type="text"
                value={chargingParams.SubscriberNumber}
                onChange={(e) => setChargingParams({ ...chargingParams, SubscriberNumber: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Subscriber Location</label>
              <input
                type="text"
                value={chargingParams.SubscriberLocation}
                onChange={(e) => setChargingParams({ ...chargingParams, SubscriberLocation: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Other Party Number</label>
              <input
                type="text"
                value={chargingParams.OtherPartyNumber}
                onChange={(e) => setChargingParams({ ...chargingParams, OtherPartyNumber: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Other Parameters</label>
              <textarea
                value={chargingParams.OtherParameters}
                onChange={(e) => setChargingParams({ ...chargingParams, OtherParameters: e.target.value })}
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Global Parameters */}
        <section className="card">
          <h2>Global Parameters</h2>
          <textarea
            className="global-params"
            value={globalParams}
            onChange={(e) => setGlobalParams(e.target.value)}
            rows={4}
          />
        </section>

        {/* Execute Button */}
        <button
          className="execute-btn"
          onClick={handleExecute}
          disabled={loading}
        >
          {loading ? '⏳ Executing...' : '▶️ Execute Test Case'}
        </button>

        {/* Error Display */}
        {error && (
          <div className="error-box">
            <strong>❌ Error:</strong> {error}
          </div>
        )}

        {/* Response Display */}
        {response && (
          <section className="card response-card">
            <h2>Test Results</h2>
            <div className="result-grid">
              <div className="result-item">
                <label>Subscriber Number</label>
                <div className="result-value">{response.SubscriberNumber}</div>
              </div>
              <div className="result-item">
                <label>Account After</label>
                <div className="result-value">{response.AccountAfter}</div>
              </div>
              <div className="result-item">
                <label>Call Setup Result</label>
                <div className="result-value">{response.CallSetupResult}</div>
              </div>
              <div className="result-item">
                <label>Test Result</label>
                <div className={`result-value ${response.TestResult === 'PASS' ? 'success' : 'failure'}`}>
                  {response.TestResult}
                </div>
              </div>
              <div className="result-item full-width">
                <label>Test Logs</label>
                <pre className="result-value">{response.TestLogs}</pre>
              </div>
              {response.traceLogslHyperlink && (
                <div className="result-item full-width">
                  <label>Trace Log Link</label>
                  <a href={response.traceLogslHyperlink} target="_blank" rel="noopener noreferrer" className="result-value link">
                    {response.traceLogslHyperlink}
                  </a>
                </div>
              )}
              {response.traceLogs && (
                <div className="result-item full-width">
                  <label>Trace Logs</label>
                  <pre className="result-value trace-logs">{response.traceLogs}</pre>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;
