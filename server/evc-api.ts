const EVC_API_BASE = process.env.EVC_API_BASE || "https://evc.de/services/api_resellercredits2.asp";
const EVC_API_ID = process.env.EVC_API_ID || "j34sbc93hb90";
const EVC_USERNAME = process.env.EVC_USERNAME || "";
const EVC_PASSWORD = process.env.EVC_PASSWORD || "";
const EVC_PROXY_SECRET = process.env.EVC_PROXY_SECRET || "";

interface EvcApiResponse {
  success: boolean;
  status: string;
  data?: any;
  message?: string;
}

const EVC_TIMEOUT_MS = 30000;

function sanitizeForLog(value: string): string {
  if (!value) return value;
  let out = value;
  if (EVC_PASSWORD) out = out.split(EVC_PASSWORD).join("***");
  if (EVC_USERNAME) out = out.split(EVC_USERNAME).join("***");
  return out;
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
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), EVC_TIMEOUT_MS);

  try {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (EVC_PROXY_SECRET) headers["x-proxy-auth"] = EVC_PROXY_SECRET;
    const response = await fetch(url, {
      signal: controller.signal,
      headers,
    });
    const elapsed = Date.now() - startedAt;
    const contentType = response.headers.get("content-type") || "";
    const rawBody = await response.text();

    if (!rawBody.trim().startsWith("{") && !rawBody.trim().startsWith("[")) {
      const snippet = rawBody.slice(0, 300).replace(/\s+/g, " ").trim();
      console.error(
        `[EVC] verb=${verb} non-JSON response status=${response.status} ` +
        `contentType=${contentType} elapsed=${elapsed}ms bodySnippet="${snippet}"`
      );
      return {
        success: false,
        status: "FAIL",
        message: `EVC service unreachable (HTTP ${response.status}, non-JSON response)`,
      };
    }

    try {
      return JSON.parse(rawBody) as EvcApiResponse;
    } catch (parseErr) {
      console.error(
        `[EVC] verb=${verb} JSON parse failed status=${response.status} ` +
        `elapsed=${elapsed}ms body="${sanitizeForLog(rawBody.slice(0, 300))}"`
      );
      return {
        success: false,
        status: "FAIL",
        message: "EVC returned malformed JSON",
      };
    }
  } catch (error: any) {
    const elapsed = Date.now() - startedAt;
    const isAbort = error?.name === "AbortError";
    const code = error?.cause?.code || error?.code || "unknown";
    console.error(
      `[EVC] verb=${verb} ${isAbort ? "TIMEOUT" : "FETCH ERROR"} ` +
      `elapsed=${elapsed}ms code=${code} message=${sanitizeForLog(String(error?.message || error))}`
    );
    return {
      success: false,
      status: "FAIL",
      message: isAbort
        ? `EVC service did not respond within ${EVC_TIMEOUT_MS / 1000}s`
        : "Failed to connect to EVC API",
    };
  } finally {
    clearTimeout(timeoutId);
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
