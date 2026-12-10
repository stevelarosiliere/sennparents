import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Senn High School's calendar publishes hourly (REFRESH-INTERVAL PT1H).
crons.interval("sync school calendar", { hours: 1 }, internal.schoolCalendar.sync, {});

export default crons;
