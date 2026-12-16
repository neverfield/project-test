import { useEffect } from 'react';
import { useAppDispatch } from '../store/hooks';
import { changeHour } from './settingsSlice';

const CHECK_INTERVAL_MS = 60_000;

export function useAutoNightMode(
  getCurrentHour: () => number = () => new Date().getHours()
): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let lastHour = getCurrentHour();
    dispatch(changeHour(lastHour));

    const timerId = window.setInterval(() => {
      const nextHour = getCurrentHour();
      if (nextHour !== lastHour) {
        lastHour = nextHour;
        dispatch(changeHour(nextHour));
      }
    }, CHECK_INTERVAL_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [dispatch, getCurrentHour]);
}
