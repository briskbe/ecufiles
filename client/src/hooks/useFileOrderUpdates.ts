import { useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface OrderUpdate {
  type: "order_completed" | "order_status_updated" | "connected";
  orderId?: number;
  vehicleMake?: string;
  vehicleModel?: string;
  status?: string;
  companyId?: number;
}

type OrderUpdateCallback = (update: OrderUpdate) => void;

// Module-level shared WebSocket state
let sharedWs: WebSocket | null = null;
let reconnectTimeout: NodeJS.Timeout | null = null;
let subscriberCount = 0;
let currentCompanyId: number | null = null;
const listeners = new Set<OrderUpdateCallback>();

export const playNotificationChime = () => {
  console.log("playNotificationChime called");
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Play a loud, attention-grabbing 3-note chime
    const playNote = (freq: number, startTime: number, duration: number) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + startTime);
      
      // Louder volume (0.8 instead of 0.3)
      gainNode.gain.setValueAtTime(0.8, audioContext.currentTime + startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.1, audioContext.currentTime + startTime + duration);
      
      oscillator.start(audioContext.currentTime + startTime);
      oscillator.stop(audioContext.currentTime + startTime + duration);
    };
    
    // Play ascending chime: C5, E5, G5
    playNote(523, 0, 0.2);      // C5
    playNote(659, 0.15, 0.2);   // E5
    playNote(784, 0.3, 0.4);    // G5 (longer)
    
  } catch (e) {
    console.log("Audio not supported:", e);
  }
};

const connect = (companyId: number) => {
  if (sharedWs?.readyState === WebSocket.OPEN || sharedWs?.readyState === WebSocket.CONNECTING) {
    return;
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${protocol}//${window.location.host}/ws/customer`;

  try {
    console.log("Customer WebSocket connecting for company:", companyId);
    sharedWs = new WebSocket(wsUrl);
    currentCompanyId = companyId;

    sharedWs.onopen = () => {
      console.log("Customer WebSocket connected, authenticating...");
      sharedWs?.send(JSON.stringify({ type: "auth", companyId }));
    };

    sharedWs.onmessage = (event) => {
      try {
        const data: OrderUpdate = JSON.parse(event.data);
        console.log("Customer WebSocket message received:", data);

        // Notify all listeners
        listeners.forEach(callback => {
          try {
            callback(data);
          } catch (e) {
            console.error("Listener callback error:", e);
          }
        });
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
      }
    };

    sharedWs.onclose = () => {
      console.log("Customer WebSocket disconnected");
      sharedWs = null;
      if (subscriberCount > 0 && currentCompanyId) {
        console.log("Reconnecting in 5s...");
        reconnectTimeout = setTimeout(() => connect(currentCompanyId!), 5000);
      }
    };

    sharedWs.onerror = (error) => {
      console.error("Customer WebSocket error:", error);
      sharedWs?.close();
    };
  } catch (error) {
    console.error("Failed to create WebSocket connection:", error);
  }
};

const disconnect = () => {
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout);
    reconnectTimeout = null;
  }
  if (sharedWs) {
    sharedWs.close();
    sharedWs = null;
  }
  currentCompanyId = null;
};

export function useFileOrderUpdates(
  onOrderUpdate?: (update: OrderUpdate) => void
) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const onOrderUpdateRef = useRef(onOrderUpdate);
  
  // Keep callback ref updated
  useEffect(() => {
    onOrderUpdateRef.current = onOrderUpdate;
  }, [onOrderUpdate]);

  useEffect(() => {
    // Only connect for authenticated non-admin users
    if (!user || user.isAdmin) {
      return;
    }

    // Create internal listener that handles query invalidation only
    // Sound/toast is handled by consumer callback
    const internalListener: OrderUpdateCallback = (data) => {
      console.log("Customer WebSocket internal listener received:", data);
      if (data.type === "order_completed" || data.type === "order_status_updated") {
        queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      }
      
      // Call external callback if provided
      console.log("Calling external callback:", !!onOrderUpdateRef.current);
      onOrderUpdateRef.current?.(data);
    };

    // Subscribe
    listeners.add(internalListener);
    subscriberCount++;

    // Connect if this is the first subscriber
    if (subscriberCount === 1) {
      connect(user.id);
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
    isConnected: sharedWs?.readyState === WebSocket.OPEN,
  };
}

// Export a simpler hook just for badge counts (doesn't show toast/sound)
export function useOrderCompletionBadge() {
  const { user } = useAuth();
  const callbackRef = useRef<((update: OrderUpdate) => void) | null>(null);

  useEffect(() => {
    if (!user || user.isAdmin) return;

    const listener: OrderUpdateCallback = (data) => {
      if (data.type === "order_completed") {
        callbackRef.current?.(data);
      }
    };

    listeners.add(listener);
    subscriberCount++;

    if (subscriberCount === 1) {
      connect(user.id);
    }

    return () => {
      listeners.delete(listener);
      subscriberCount--;

      if (subscriberCount === 0) {
        disconnect();
      }
    };
  }, [user]);

  const setCallback = useCallback((cb: (update: OrderUpdate) => void) => {
    callbackRef.current = cb;
  }, []);

  return { setCallback };
}
