import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
  roomNumber: { type: Number, required: true, unique: true },
  roomType: {
    type: String,
    required: true,
    enum: ["Single", "Double", "Deluxe"],
  },
  pricePerNight: { type: Number, required: true, min: 0 },
  capacity: { type: Number, required: true, min: 1 },
  amenities: { type: [String], default: [] },
  status: {
    type: String,
    enum: ["Available", "Maintenance"],
    default: "Available",
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Room", roomSchema);