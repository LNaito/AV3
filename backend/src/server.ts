import express from "express";
import cors from "cors";
import aeronavesRoutes from "../routes/aeronaves.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/aeronaves", aeronavesRoutes);

app.listen(3000, () => console.log("Server running on port 3000"));
