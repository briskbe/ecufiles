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

const playNotificationChime = () => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(1108, audioContext.currentTime + 0.1);
    oscillator.frequency.setValueAtTime(1320, audioContext.currentTime + 0.2);
    
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  } catch (e) {
    console.log("Audio not supported:", e);
  }
};

export function useFileOrderUpdates(
  onOrderUpdate?: (update: OrderUpdate) => void
) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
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
    
    // Don't create new connection if already connected
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/customer`;
    
    const connect = () => {
      try {
        console.log("Customer WebSocket connecting for user:", user.id);
        wsRef.current = new WebSocket(wsUrl);

        wsRef.current.onopen = () => {
          console.log("Customer WebSocket connected, authenticating...");
          wsRef.current?.send(
            JSON.stringify({ type: "auth", companyId: user.id })
          );
        };

        wsRef.current.onmessage = (event) => {
          try {
            const data: OrderUpdate = JSON.parse(event.data);
            console.log("Customer WebSocket message received:", data);

            if (data.type === "order_completed") {
              playNotificationChime();
              
              toast({
                title: "File Ready!",
                description: `Your tuning file for ${data.vehicleMake} ${data.vehicleModel} is ready for download.`,
                duration: 10000,
              });

              queryClient.invalidateQueries({ queryKey: ["/api/files"] });
              
              onOrderUpdateRef.current?.(data);
            } else if (data.type === "order_status_updated") {
              queryClient.invalidateQueries({ queryKey: ["/api/files"] });
              onOrderUpdateRef.current?.(data);
            } else if (data.type === "connected") {
              console.log("Customer WebSocket authenticated for company:", data.companyId);
            }
          } catch (error) {
            console.error("Failed to parse WebSocket message:", error);
          }
        };

        wsRef.current.onclose = () => {
          console.log("Customer WebSocket disconnected, reconnecting in 5s...");
          reconnectTimeoutRef.current = setTimeout(() => {
            if (user && !user.isAdmin) {
              connect();
            }
          }, 5000);
        };

        wsRef.current.onerror = (error) => {
          console.error("Customer WebSocket error:", error);
        };
      } catch (error) {
        console.error("Failed to create WebSocket connection:", error);
      }
    };
    
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [user, toast, queryClient]);

  return {
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  };
}
