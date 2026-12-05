import { checkQueue } from "./checkQueue.js";
import Monitor from "../models/Monitor.js";
import { get } from "mongoose";

const getSchedulerId = (monitorId) => `monitor:${monitorId}`;

export const scheduleMonitor =async(monitor) => {
    const everyMs = monitor.intervalMinutes * 60 * 1000;
    await checkQueue.upsertJobScheduler(
        getSchedulerId(monitor._id),
        { every : everyMs},
        {
            name : "check",
            data : {monitorId : String(monitor._id)},
        },
    );
};

export const unscheduleMonitor= async (monitorId) =>{
    await checkQueue.removeJobScheduler(getSchedulerId(monitorId));
};

export const syncAllMonitors= async()=> {
    const activeMonitors= await Monitor.find({status : "active"});
    await Promise.all(activeMonitors.map((monitor) => scheduleMonitor(monitor)));
    console.log(`Scheduled ${activeMonitors.length} active monitor(s).`);
};