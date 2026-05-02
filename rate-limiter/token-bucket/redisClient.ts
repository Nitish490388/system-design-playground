import {createClient} from "redis";

const client = createClient();

client.on("error", (err) => {
    console.error("Redis error", err);
});

(async () => {
    await client.connect();
    console.log("Redis Connected");
})();

export default client;