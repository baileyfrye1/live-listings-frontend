import { Bell } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

type Notification = {
  id: number;
  message: string;
  read: boolean;
};

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    if (typeof window === "undefined" || !isLoggedIn) {
      return;
    }

    const socket = new WebSocket("ws://localhost:8080/ws");

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "property_views_notification") {
          setNotifications((prev) => [
            {
              id: Date.now(),
              message: `${data.payload.address} now has ${data.payload.views} views`,
              read: false,
            },
            ...prev,
          ]);
        }

        if (data.type === "price_drop_notification") {
          setNotifications((prev) => [
            {
              id: Date.now(),
              message: data.payload.message,
              read: false,
            },
            ...prev,
          ]);
        }
      } catch {
        // ignore malformed messages
      }
    };

    return () => socket.close();
  }, [isLoggedIn]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read),
    [notifications],
  );

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowNotifications((prev) => !prev)}
        className="relative rounded-full border border-neutral-200 bg-white px-3 py-2 text-neutral-600 shadow-sm cursor-pointer"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {showNotifications && (
        <div className="fixed right-6 top-20 z-30 w-[320px] rounded-2xl border border-neutral-200 bg-white/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600">
              Unread
            </h4>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs text-blue-600"
              >
                Mark all read
              </button>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="text-xs text-neutral-400"
              >
                Close
              </button>
            </div>
          </div>
          <div className="mt-3 space-y-2 text-sm">
            {unreadNotifications.length === 0 && (
              <p className="text-neutral-500">You are all caught up.</p>
            )}
            {unreadNotifications.map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-neutral-200/70 bg-white/90 p-3"
              >
                {n.message}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed bottom-6 right-6 z-30 flex w-[320px] flex-col gap-3">
        {notifications.slice(0, 3).map((n) => (
          <div
            key={n.id}
            className="rounded-2xl border border-neutral-200 bg-white/95 p-4 text-sm shadow-[0_20px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl"
          >
            {n.message}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
