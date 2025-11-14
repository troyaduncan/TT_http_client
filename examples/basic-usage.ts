import {
  TestCaseExecutionRestRequest,
  TestExecutionInterfaceConfig,
  TestCaseRequestParams,
} from "../src/http_client";

// Example config
const testExecutionInterfaceConfig: TestExecutionInterfaceConfig = {
  hostId: "TM3VKQTB4",
  nTId: "TDuncan28",
  interfaceUrl: "http://10.88.5.53:1095/httpfe",
};

// Example usage
(async () => {
  const requestParams: TestCaseRequestParams = {
    GlobalParameters:
      "brand=WHOLESALE accttype=N2 billcycle=2 eda=bledapcluster14 edawait=20 tps=5 occ=caf2-system.dlb0.appgroup1.t-mobile.com air=cairbl001 plan= createacct= pcrf=npcbe2de2.epc.mnc310.mcc310.3gppnetwork.org multiline= addon= offers= onv= tether= starterstash= sc=366 sob= pam= ma= ua1= offerlink= sko=67 skt=68 imsi= imei= scp=12063133019 ringdur=0 acrtimer= annctimer=0 subsno=20611 otherno=4256496890 loc=310260/12063138/216155161164 napwait=10 qos= opid=5500 sdptraceandsms=csdpbl103",

    chargingParameters: {
      SubscriberNumber: "3160212731",
      SubscriberLocation: "44020",
      OtherPartyNumber: "4256496890",
      OtherParameters: "calltype=Gy\nimei=\nunits=77-1\nocc=",
    },

    accountBefore: {
      // Optional
    },

    expectedResults: {
      smsNotification: "none", // optional
    },

    // Override NTID at the test case level (optional)
    // nTId: "AltTester01",
  };

  try {
    const response = await TestCaseExecutionRestRequest(
      testExecutionInterfaceConfig,
      requestParams
    );
    console.log("\n=== Final Returned Object ===");
    console.log(response);
  } catch (err) {
    console.error(err);
  }
})();
