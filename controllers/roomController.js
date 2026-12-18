import mongoose from "mongoose";
import Room from "../models/Room.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/rooms - add a new room
export const createRoom = async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, data: room });
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/rooms - retrieve all rooms
export const getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find().sort({ roomNumber: 1 });
    res.status(200).json({ success: true, count: rooms.length, data: rooms });
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/rooms/:id - retrieve room by ID
export const getRoomById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid room ID" });
    }
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    res.status(200).json({ success: true, data: room });
  } catch (err) {
    handleError(err, res);
  }
};

// PUT /api/rooms/:id - update room details
export const updateRoom = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid room ID" });
    }
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    res.status(200).json({ success: true, data: room });
  } catch (err) {
    handleError(err, res);
  }
};

// DELETE /api/rooms/:id - delete a room
export const deleteRoom = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid room ID" });
    }
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    res.status(200).json({ success: true, message: "Room deleted successfully" });
  } catch (err) {
    handleError(err, res);
  }
};

// Shared error handler
function handleError(err, res) {
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(", ") });
  }
  if (err.code === 11000) {
    return res
      .status(409)
      .json({ success: false, message: "Room number already exists" });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Server error" });
}