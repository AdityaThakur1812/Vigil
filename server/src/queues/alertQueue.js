import {Queue} from "bullmq";
import connection from "../connection.js"

export const alertQueue = new Queue("alerts",{
    connection,

    defaultJobOptions : {
        
    }
})