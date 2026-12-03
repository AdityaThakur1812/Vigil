import IORedis from "ioredis"
import env from "./env.js"

const redisConnection = new IORedis(env.REDIS_URL,{
    maxRetriesPerRequest : null,
});

redisConnection.on("connect",()=>{
    console.log("Redis Connected.")
});

redisConnection.on("error",(error)=>{
    console.error("redis error: " , error.message);
});

export default redisConnection;