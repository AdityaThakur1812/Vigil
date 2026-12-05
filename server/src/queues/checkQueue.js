import {Queue} from "bullmq";
import connection from "./connection.js";

export const checkQueue= new Queue("checks" , {
    connection,
    defaultJobOptions: {
        removeOnComplete : {count :100},
        removeOnFail : {count : 500},
    },
});