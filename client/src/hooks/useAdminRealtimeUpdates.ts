import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";

export type AdminEventType = 
  | "connected"
  | "new_order" 
  | "new_ticket"
  | "new_ticket_message"
  | "ticket_reply"
  | "payment_received"
  | "order_status_changed"
  | "credits_updated"
  | "online_users_updated";

export interface AdminEvent {
  type: AdminEventType;
  orderId?: number;
  ticketId?: number;
  companyId?: number;
  vehicle?: string;
  service?: string;
  company?: string;
  subject?: string;
  amount?: number;
  status?: string;
  message?: string;
  totalConnections?: number;
  uniqueCompanies?: number;
  companyIds?: number[];
}

type AdminEventCallback = (event: AdminEvent) => void;

// Module-level shared Socket.IO state for admin namespace
let sharedSocket: Socket | null = null;
let subscriberCount = 0;
const listeners = new Set<AdminEventCallback>();

const connect = () => {
  if (sharedSocket?.connected) {
    return;
  }

  console.log("[Admin Realtime] Connecting to /admin namespace...");
  sharedSocket = io("/admin", {
    transports: ["websocket", "polling"],
    withCredentials: true,
  });

  sharedSocket.on("connect", () => {
    console.log("[Admin Realtime] Connected successfully!");
  });

  sharedSocket.on("connected", (data: any) => {
    console.log("[Admin Realtime] Server confirmed connection:", data);
    // Notify listeners of connection
    const event: AdminEvent = { type: "connected" };
    listeners.forEach(callback => {
      try {
        callback(event);
      } catch (e) {
        console.error("[Admin Realtime] Listener callback error:", e);
      }
    });
  });

  sharedSocket.on("notification", (data: any) => {
    console.log("[Admin Realtime] Notification received:", data);
    // Notify all listeners
    listeners.forEach(callback => {
      try {
        callback(data as AdminEvent);
      } catch (e) {
        console.error("[Admin Realtime] Listener callback error:", e);
      }
    });
  });

  sharedSocket.on("disconnect", (reason) => {
    console.log("[Admin Realtime] Disconnected:", reason);
  });

  sharedSocket.on("connect_error", (error) => {
    console.error("[Admin Realtime] Connection error:", error);
  });
};

const disconnect = () => {
  if (sharedSocket) {
    console.log("[Admin Realtime] Disconnecting...");
    sharedSocket.disconnect();
    sharedSocket = null;
  }
};

/**
 * Hook for admin real-time updates with automatic query invalidation.
 * Uses a shared Socket.IO connection to the /admin namespace.
 * 
 * @param onEvent - Optional callback for custom event handling (sound, toast, etc.)
 * @param eventTypes - Optional filter for specific event types
 */
export function useAdminRealtimeUpdates(
  onEvent?: (event: AdminEvent) => void,
  eventTypes?: AdminEventType[]
) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const onEventRef = useRef(onEvent);
  const eventTypesRef = useRef(eventTypes);
  
  // Keep callback refs updated
  useEffect(() => {
    onEventRef.current = onEvent;
    eventTypesRef.current = eventTypes;
  }, [onEvent, eventTypes]);

  useEffect(() => {
    // Only connect for authenticated admin users
    if (!user?.isAdmin) {
      return;
    }

    // Create internal listener that handles query invalidation for all event types
    const internalListener: AdminEventCallback = (data) => {
      console.log("[Admin Realtime] Internal listener received:", data);
      
      // Filter by event types if specified
      if (eventTypesRef.current && !eventTypesRef.current.includes(data.type)) {
        return;
      }
      
      // New order events - invalidate orders queries
      if (data.type === "new_order" || data.type === "order_status_changed") {
        queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/orders-with-company"] });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/orders/pending-count"] });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/file-services"] });
        if (data.orderId) {
          queryClient.invalidateQueries({ queryKey: [`/api/admin/orders/${data.orderId}`] });
        }
      }
      
      // Ticket events - invalidate ticket queries
      if (data.type === "new_ticket" || data.type === "new_ticket_message" || data.type === "ticket_reply") {
        queryClient.invalidateQueries({ queryKey: ["/api/admin/tickets"] });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
        if (data.ticketId) {
          queryClient.invalidateQueries({ queryKey: [`/api/admin/tickets/${data.ticketId}`] });
          queryClient.invalidateQueries({ queryKey: [`/api/tickets/${data.ticketId}`] });
          queryClient.invalidateQueries({ queryKey: [`/api/tickets/${data.ticketId}/messages`] });
          queryClient.invalidateQueries({ queryKey: [`/api/tickets/${data.ticketId}/full`] });
        }
      }
      
      // Payment events - invalidate company and credit queries
      if (data.type === "payment_received" || data.type === "credits_updated") {
        queryClient.invalidateQueries({ queryKey: ["/api/admin/companies"] });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
        queryClient.invalidateQueries({ queryKey: ["/api/admin/credit-transactions"] });
        if (data.companyId) {
          queryClient.invalidateQueries({ queryKey: [`/api/admin/companies/${data.companyId}`] });
        }
      }
      
      // Online users events - invalidate online users query
      if (data.type === "online_users_updated") {
        queryClient.invalidateQueries({ queryKey: ["/api/admin/online-users"] });
      }
      
      // Call external callback if provided
      if (onEventRef.current) {
        onEventRef.current(data);
      }
    };

    // Subscribe
    listeners.add(internalListener);
    subscriberCount++;

    // Connect if this is the first subscriber
    if (subscriberCount === 1) {
      connect();
    }

    return () => {
      // Unsubscribe
      listeners.delete(internalListener);
      subscriberCount--;

      // Disconnect if no more subscribers
      if (subscriberCount === 0) {
        disconnect();
      }
    };
  }, [user, queryClient]);

  return {
    isConnected: sharedSocket?.connected ?? false,
  };
}

/**
 * Hook specifically for admin orders page real-time updates.
 */
export function useAdminOrdersRealtime(onNewOrder?: (event: AdminEvent) => void) {
  return useAdminRealtimeUpdates(onNewOrder, ["new_order", "order_status_changed"]);
}

/**
 * Hook specifically for admin tickets page real-time updates.
 */
export function useAdminTicketsRealtime(onTicketEvent?: (event: AdminEvent) => void) {
  return useAdminRealtimeUpdates(onTicketEvent, ["new_ticket", "new_ticket_message", "ticket_reply"]);
}

/**
 * Hook specifically for admin dashboard real-time updates.
 */
export function useAdminDashboardRealtime(onDashboardEvent?: (event: AdminEvent) => void) {
  return useAdminRealtimeUpdates(onDashboardEvent);
}

/**
 * Hook specifically for admin ticket detail page.
 */
export function useAdminTicketDetailRealtime(
  ticketId: number,
  onTicketReply?: (event: AdminEvent) => void
) {
  return useAdminRealtimeUpdates((event) => {
    // Only call callback if this is for the current ticket
    if (event.ticketId === ticketId && onTicketReply) {
      onTicketReply(event);
    }
  }, ["ticket_reply", "new_ticket_message"]);
}

/**
 * Hook specifically for admin companies page real-time updates.
 */
export function useAdminCompaniesRealtime(onCompanyEvent?: (event: AdminEvent) => void) {
  return useAdminRealtimeUpdates(onCompanyEvent, ["payment_received", "credits_updated"]);
}
