import { site } from "@/content/site";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** `10:40` in Sanjay's time zone. */
export function localTime(): string {
  return clock.format(new Date());
}

/** `GMT+5:30` */
export const zoneOffset =
  new Intl.DateTimeFormat("en-GB", { timeZone: site.timeZone, timeZoneName: "shortOffset" })
    .formatToParts(0)
    .find((part) => part.type === "timeZoneName")?.value ?? "";
