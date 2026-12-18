import "dotenv/config";
import express from "express";
import connectDB from "./config/db.js";
import roomRoutes from "./routes/roomRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => res.send("Hotel Booking API running"));
app.use("/api/rooms", roomRoutes);
app.use("/api/customers", customerRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});