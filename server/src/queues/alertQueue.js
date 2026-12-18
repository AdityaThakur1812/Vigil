import {Queue} from "bullmq";
import connection from "./connection.js"

export const alertQueue = new Queue("alerts",{
    connection,

    defaultJobOptions : {
        attempts : 5,
        backoff : {
            type : "exponential",
            delay: 5000,
        },
        removeOnComplete: {count : 100},
        removeOnFail : {count : 500},
    },
});

export const addAlertJob = async (type,incidentId) => {
    await alertQueue.add(
        "send-alert",
        {type , incidentId: String(incidentId)},
    );
};