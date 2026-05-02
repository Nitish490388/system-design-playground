import express from "express";
import type { Request, Response } from "express";
import { rateLimiter } from "./rateLimiter.js";

const app = express();


app.use(rateLimiter);
app.use(express.json({}))
app.get("/", (req: Request, res: Response) => {
    res.status(200).json("Hello World");
});


app.listen(8000, () => {
    console.log("SERVER IS RUNNING AT 8000");
    
})