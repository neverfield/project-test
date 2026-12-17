export const NIGHT_MODE_POLL_INTERVAL_MS = 60_000;

export function isNightHour(hour: number): boolean {
  return hour >= 21 || hour <= 7;
}

export function startAutoNightModePoller(
  onHourChange: (hour: number) => void,
  options: {
    getCurrentHour?: () => number;
    initialHour?: number;
    syncImmediately?: boolean;
    intervalMs?: number;
  } = {}
): () => void {
  const getCurrentHour =
    options.getCurrentHour ?? (() => new Date().getHours());
  const intervalMs = options.intervalMs ?? NIGHT_MODE_POLL_INTERVAL_MS;
  let lastHour = options.initialHour ?? 0;

  const checkHour = () => {
    const currentHour = getCurrentHour();
    if (currentHour !== lastHour) {
      lastHour = currentHour;
      onHourChange(currentHour);
    }
  };

  if (options.syncImmediately) {
    checkHour();
  }

  const timerId = window.setInterval(checkHour, intervalMs);
  return () => {
    window.clearInterval(timerId);
  };
}
