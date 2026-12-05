import "../config/env.js";
import {Worker} from "bullmq";
import connection from "../queues/connection.js";
import connectDB from "../config/db.js";
import Monitor from "../models/Monitor.js";
import Check from "../models/Check.js"
import { performCheck } from "../services/checker.service.js";
import { syncAllMonitors } from "../queues/scheduler.js";

const processCheckJob= async(job) => {
    const monitor = await Monitor.findById(job.data.monitorId);

    if(!monitor || monitor.status !== "active"){
        return;
    }

    const result = await performCheck(monitor);

    await Check.create({
        monitor : monitor._id,
        ...result,
    });

    const now =new Date();

    if(result.status=== "up"){
        await Monitor.updateOne(
            {_id : monitor._id},
            {
                $set : {
                    currentStatus : "up",
                    lastCheckedAt : now,
                    consecutiveFailures : 0,
                },
            },
        );
    }else{
        
    }
}