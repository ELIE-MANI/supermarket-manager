import express from "express";
import { AppDataSource } from "./config/database";

const app = express();

const PORT = Number(process.env.PORT) || 5000;

app.get("/", (_req, res) => {
    res.json({
        message:"Supermarket Manager API is running",
    });
});

AppDataSource.initialize()
.then(() =>{
    console.log("Database connection established successfully");
app.listen(PORT, () =>{
    console.log(`Server is running on port ${PORT}`);
});

})
.catch((error:any) => {
    console.error("Error during database connection initialization", error);
    process.exit(1); // Exit the process with an error code
});