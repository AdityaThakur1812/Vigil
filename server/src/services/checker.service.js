import { validateMonitorUrl } from "./monitor.service.js";

// How long we wait for a website to answer before calling it "down".
const REQUEST_TIMEOUT_MS =10000;

export const performCheck= async (monitor) =>{
    const startTime = performance.now();
    try{
        await validateMonitorUrl(monitor.url);

    const response = await fetch(monitor.url,{
        method: "GET",
        redirect : "manual",
        signal : AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers : {
            "User-Agent" : "Vigil-Monitor/1.0"
        },
    });

    await response.body?.cancel();

    const responseTimeMs = Math.round(performance.now() - startTime);
    const isUp = response.status < 400;

    return{
        status : isUp?"up" : "down",
        statusCode: response.status,responseTimeMs,
        error : isUp ? null : `HTTP ${response.status}`,
    };
    }catch(error){
        const responseTimeMs= Math.round(performance.now() - startTime);

        const message = 
        error.name=== "TimeoutError"?
        `Request timed out after ${REQUEST_TIMEOUT_MS / 1000} seconds` : error.cause?.code || error.message;

        return{
            status : "down",
            statusCode: null,
            responseTimeMs,
            error :message,
        };
    }
};

