import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function safeJsonParse(res: Response): Promise<unknown> {
  const contentType = res.headers.get("content-type");
  const text = await res.text();
  
  if (!text || text.trim() === "") {
    throw new Error("Server returned an empty response. Please try again.");
  }
  
  if (!contentType?.includes("application/json")) {
    if (text.toLowerCase().includes("service unavailable") || text.toLowerCase().includes("<!doctype")) {
      throw new Error("Server is temporarily unavailable. Please refresh and try again.");
    }
    throw new Error("Server returned an unexpected response. Please try again.");
  }
  
  try {
    return JSON.parse(text);
  } catch (e) {
    if (text.toLowerCase().includes("service unavailable")) {
      throw new Error("Server is temporarily unavailable. Please refresh and try again.");
    }
    throw new Error("Server returned an invalid response. Please try again.");
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export function getQueryFn<T>(options: {
  on401: UnauthorizedBehavior;
}): QueryFunction<T> {
  return async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (options.on401 === "returnNull" && res.status === 401) {
      return null as T;
    }

    await throwIfResNotOk(res);
    return await safeJsonParse(res) as T;
  };
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
