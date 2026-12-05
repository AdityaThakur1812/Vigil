import dns from "node:dns/promises"
import ipaddr from "ipaddr.js"

export const validateMonitorUrl = async (value) => {

    let parsedUrl;

    try{
        parsedUrl = new URL(value);
    }catch{
        throw new Error("Please enter a valid URL");
    }

    if(!["http:","https:"].includes(parsedUrl.protocol)){
        throw new Error("Only HTTP and HTTPS URLs are supported");
    }

    if(parsedUrl.username || parsedUrl.password){
        throw new Error("URLs containing credentials are not allowed");
    }
    const hostname = parsedUrl.hostname.toLowerCase().replace(/\.$/, "");

    if(!hostname||
        hostname == "localhost" ||
        hostname.endsWith(".localhost") ||
        hostname.endsWith(".local") ||
        hostname.endsWith(".internal")
    ){
        throw new Error("Private or local addresses are not allowed");
    }
    let addresses;

    if(ipaddr.isValid(hostname)){
        addresses = [hostname];
    }else{
        try{
            const records = await dns.lookup(hostname,{all:true});
            addresses = records.map((record) => record.address);
        }catch{
            throw new Error("The URL hostname could not be resolved.");
        }
    }
    if(!addresses.length){
        throw new Error("The URL hostname could not be resolved.");
    }

    const hasPrivateAddress = addresses.some((address) => {
        const parsedAddress = ipaddr.parse(address);
        return parsedAddress.range() !=="unicast";
    });

    if(hasPrivateAddress){
        throw new Error(
            "URLs resolving to private or reserved IP addresses are not allowed.",
        );
    }
    return parsedUrl.toString();
}