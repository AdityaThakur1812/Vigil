import Monitor from "../models/Monitor.js";
import Incident from "../models/Incident.js"

export const FAILURE_THRESOLD = 3;

export const processCheckResult = async (monitor,result) => {
    const now = new Date();

    if(result.status === "up"){
        await Monitor.updateOne(
            { _id : monitor._id },
            {
                $set: {
                    currentStatus: "up",
                    lastCheckedAt : now,
                    consecutiveFailures : 0,
                },
            },
        );

        const openIncident = await Incident.findOne({
            monitor : monitor._id,
            resolvedAt : null,
        });

        if(!openIncident){
            return { type : null};
        }

        openIncident.resolvedAt = now;
        openIncident.durationMs = now - openIncident.startedAt;

        await openIncident.save();

        return {type : "recovered" , incident : openIncident};
    }

    const updatedMonitor = await Monitor.findOneAndUpdate(
        {_id : monitor._id},
        {
            $set: {lastCheckedAt:now},
            $inc: {consecutiveFailures : 1},
        },
        { returnDocument: "after" },
    );

    if(!updatedMonitor){
        return { type : null};
    }

    if(updatedMonitor.consecutiveFailures < FAILURE_THRESOLD){
        return {type : null};
    }

    await Monitor.updateOne(
        {_id : monitor._id},
        { $set : {currentStatus : "down"}},
    );

    const existingIncident = await Incident.findOne({
        monitor : monitor._id,
        resolvedAt : null,
    });

    if(existingIncident){
        return {type :null};
    }

    const incident = await Incident.create({
        monitor : monitor._id,
        user : monitor.user,
        startedAt : now,
        reason: result.error|| "Unknown error",
    });

    return { type: "down", incident};
};