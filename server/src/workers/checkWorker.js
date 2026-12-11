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
        await Monitor.updateOne(
            {_id : monitor._id},
            {
                $set : {
                    currentStatus : "down",
                    lastCheckedAt : now,
                },
                $inc: {consecutiveFailures: 1},
            },
        );
    }
    console.log(
        `[check] ${monitor.name} (${monitor.url}) -> ${result.status}` + ` |${result.statusCode ?? "no response"} | ${result.responseTimeMs}ms`,
    );
};

const startWorker = async() => {
    await connectDB();
    const worker= new Worker("checks" , processCheckJob, {
        connection,
        concurrency: 5,
    });
    worker.on("failed", (job,error) => {
        console.error(`[worker] job ${job?.id} failed:` , error.message);
    });
    await syncAllMonitors();
    console.log("Vigil check worker in running. Waiting for jobs...");

    const shutdown= async() => {
        console.log("Shutting down worker....");
        await worker.close();
        process.exit(0);
    }

    process.on("SIGINT" ,shutdown);
    process.on("SIGTERM" , shutdown);

    
}
startWorker();