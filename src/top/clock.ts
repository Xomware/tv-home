import { TIME_ZONE } from "../config";

const date = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  weekday: "short",
  month: "short",
  day: "numeric",
});
const time = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" });

export const formatDate = (t: number) => date.format(t);
export const formatTime = (t: number) => time.format(t);
