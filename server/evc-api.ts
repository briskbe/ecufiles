const EVC_API_BASE = "https://evc.de/services/api_resellercredits2.asp";
const EVC_API_ID = process.env.EVC_API_ID || "j34sbc93hb90";
const EVC_USERNAME = process.env.EVC_USERNAME || "";
const EVC_PASSWORD = process.env.EVC_PASSWORD || "";

interface EvcApiResponse {
  success: boolean;
  status: string;
  data?: any;
  message?: string;
}

async function callEvcApi(verb: string, params: Record<string, string> = {}): Promise<EvcApiResponse> {
  const urlParams = new URLSearchParams({
    apiid: EVC_API_ID,
    username: EVC_USERNAME,
    password: EVC_PASSWORD,
    verb,
    bPureJson: "1",
    ...params,
  });

  const url = `${EVC_API_BASE}?${urlParams.toString()}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("EVC API error:", error);
    return {
      success: false,
      status: "FAIL",
      message: "Failed to connect to EVC API",
    };
  }
}

export async function checkEvcCustomerExists(customerNumber: string): Promise<{ exists: boolean; message: string }> {
  const result = await callEvcApi("checkevccustomer", { customer: customerNumber });
  
  if (result.success && result.data?.value === true) {
    return { exists: true, message: "EVC customer exists" };
  }
  
  return { exists: false, message: result.data?.message || "Unknown EVC customer" };
}

export async function checkIsResellerCustomer(customerNumber: string): Promise<{ isCustomer: boolean; message: string }> {
  const result = await callEvcApi("checkcustomer", { customer: customerNumber });
  
  if (result.success && result.data?.value === true) {
    return { isCustomer: true, message: "Customer is linked to reseller" };
  }
  
  return { isCustomer: false, message: result.data?.message || "Customer is not linked to reseller" };
}

export async function addResellerCustomer(customerNumber: string): Promise<{ success: boolean; message: string }> {
  const result = await callEvcApi("addcustomer", { customer: customerNumber });
  
  if (result.success) {
    return { success: true, message: "Customer added successfully" };
  }
  
  return { success: false, message: result.message || "Failed to add customer" };
}

export async function getCustomerBalance(customerNumber: string): Promise<{ balance: number | null; message: string }> {
  const result = await callEvcApi("getcustomeraccount", { customer: customerNumber });
  
  if (result.success && result.data?.value !== undefined) {
    return { balance: Number(result.data.value), message: "Balance retrieved" };
  }
  
  return { balance: null, message: result.data?.message || "Failed to get balance" };
}

export async function addCreditsToCustomer(customerNumber: string, credits: number): Promise<{ success: boolean; message: string }> {
  const result = await callEvcApi("addcustomeraccount", { 
    customer: customerNumber, 
    credits: credits.toString() 
  });
  
  if (result.success) {
    return { success: true, message: `Added ${credits} credits successfully` };
  }
  
  return { success: false, message: result.message || "Failed to add credits" };
}

export async function getRecentPurchases(customerNumber: string, days: number = 30): Promise<{ purchases: any[]; message: string }> {
  const result = await callEvcApi("getrecentpurchases", { 
    customer: customerNumber, 
    lastndays: days.toString() 
  });
  
  if (result.success && Array.isArray(result.data)) {
    return { purchases: result.data, message: "Purchases retrieved" };
  }
  
  return { purchases: [], message: result.data?.message || "Failed to get purchases" };
}

export async function getRecentAccountChanges(customerNumber: string, days: number = 30): Promise<{ changes: any[]; message: string }> {
  const result = await callEvcApi("getrecentaccountchanges", { 
    customer: customerNumber, 
    lastndays: days.toString() 
  });
  
  if (result.success && Array.isArray(result.data)) {
    return { changes: result.data, message: "Account changes retrieved" };
  }
  
  return { changes: [], message: result.data?.message || "Failed to get account changes" };
}
