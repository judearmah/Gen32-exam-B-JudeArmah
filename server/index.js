import mongoose from "mongoose";
import { createApp } from "./app.js";
import Fabric from "./models/Fabric.js";

const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGO_URI;
const clientUrl = process.env.CLIENT_URL;
const app = createApp(Fabric, { clientUrl });

mongoose
    .connect(mongoUri)
    .then(() => {
        console.log("Database connected");
        app.listen(port, () => console.log("Server running on port " + port));
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    });
// Server entry point
