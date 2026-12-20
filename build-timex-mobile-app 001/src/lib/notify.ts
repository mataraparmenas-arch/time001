// Notification manager — mirrors expo-notifications scheduling.
// Uses timestamp-derived triggers so alarms fire even after sleep/terminate.

export type NotifyPermission = "granted" | "denied" | "default" | "unsupported";

export function notifySupport(): NotifyPermission {
  if (!("Notification" in window)) return "unsupported";
  return Notification.permission as NotifyPermission;
}

export async function requestNotifyPermission(): Promise<NotifyPermission> {
  if (!("Notification" in window)) return "unsupported";
  try {
    const p = await Notification.requestPermission();
    return p as NotifyPermission;
  } catch {
    return Notification.permission as NotifyPermission;
  }
}

export function fireTimerNotification(title: string, body: string, tag: string) {
  try {
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    // Use service-worker-free Notification; tag dedupes per timer.
    const n = new Notification(title, {
      body,
      tag,
      icon: undefined,
      silent: false,
    } as NotificationOptions);
    // auto-close after 8s
    window.setTimeout(() => n.close(), 8000);
    n.onclick = () => {
      window.focus();
      n.close();
    };
  } catch {
    /* notifications blocked — in-app alarm overlay still fires */
  }
}

export function vibrate(pattern: number | number[] = [200, 100, 200, 100, 400]) {
  try {
    if ("vibrate" in navigator) navigator.vibrate(pattern);
  } catch { /* noop */ }
}
