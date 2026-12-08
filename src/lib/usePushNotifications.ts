import { useEffect } from "react";
import { API_BASE, getToken } from "./api";

export function usePushNotifications() {
  useEffect(() => {
    async function setupPush() {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;

      try {
        // 1. Register Service Worker
        const register = await navigator.serviceWorker.register("/service-worker.js");

        // 2. Ask for permission
        const permission = await Notification.requestPermission();
        if (permission !== "granted") return;

        // 3. Subscribe to push
        const subscription = await register.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey:
            "BDT2VW5EZojZjbNUh7Z8z846Y51cZHtxoaCBX4Eyh9CUN_ANbppPBYCfDH2UikMF9d04g-Ezfo8NI3FHgvg4vm8",
        });

        // 4. Send to backend
        await fetch(`${API_BASE}/nurses/push-subscription`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({ subscription }),
        });

        console.log("✅ Push notifications registered successfully.");
      } catch (error) {
        console.error("Push setup failed:", error);
      }
    }

    setupPush();
  }, []);
}
