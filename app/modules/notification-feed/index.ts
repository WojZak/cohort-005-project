import { ageLabel } from "./lib/age-label";

/**
 * How long ago a Notification arrived, in the Notification Feed's compact
 * style: "right now", then "5m", "3h", "45d". Seconds are rounded, so a
 * Notification reads "1m" from 59.5 seconds on.
 */
export function notificationAgeLabel(
  insertedAt: string,
  now: number = Date.now()
): string {
  return ageLabel(insertedAt, now);
}
