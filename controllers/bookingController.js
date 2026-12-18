import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import Customer from "../models/Customer.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
const MS_PER_DAY = 1000 * 60 * 60 * 24;

export const createBooking = async (req, res) => {
  try {
    const { customerId, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    if (!isValidId(customerId) || !isValidId(roomId)) {
      return res.status(400).json({ success: false, message: "Invalid customer ID or room ID" });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    if (isNaN(checkIn) || isNaN(checkOut)) {
      return res.status(400).json({ success: false, message: "Invalid check-in or check-out date" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (checkIn < today) {
      return res.status(400).json({ success: false, message: "Check-in date cannot be in the past" });
    }
    if (checkOut <= checkIn) {
      return res
        .status(400)
        .json({ success: false, message: "Check-out date must be after check-in date" });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    if (room.status !== "Available") {
      return res
        .status(400)
        .json({ success: false, message: "Room is under maintenance and cannot be booked" });
    }
    if (numberOfGuests > room.capacity) {
      return res.status(400).json({
        success: false,
        message: `Room capacity is ${room.capacity} guests`,
      });
    }

    const overlap = await Booking.findOne({
      roomId,
      bookingStatus: "Confirmed",
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn },
    });
    if (overlap) {
      return res
        .status(409)
        .json({ success: false, message: "Room is already booked for the selected dates" });
    }

    const nights = Math.ceil((checkOut - checkIn) / MS_PER_DAY);
    const totalAmount = nights * room.pricePerNight;

    const booking = await Booking.create({
      customerId,
      roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      totalAmount,
    });

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    handleError(err, res);
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("customerId", "customerName email phone")
      .populate("roomId", "roomNumber roomType pricePerNight")
      .sort({ bookingDate: -1 });
    res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    handleError(err, res);
  }
};

export const getBookingById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid booking ID" });
    }
    const booking = await Booking.findById(req.params.id)
      .populate("customerId", "customerName email phone")
      .populate("roomId", "roomNumber roomType pricePerNight");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }
    res.status(200).json({ success: true, data: booking });
  } catch (err) {
    handleError(err, res);
  }
};

export const getBookingsByCustomer = async (req, res) => {
  try {
    if (!isValidId(req.params.customerId)) {
      return res.status(400).json({ success: false, message: "Invalid customer ID" });
    }
    const bookings = await Booking.find({ customerId: req.params.customerId })
      .populate("roomId", "roomNumber roomType pricePerNight")
      .sort({ bookingDate: -1 });
    res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    handleError(err, res);
  }
};

export const cancelBooking = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid booking ID" });
    }
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }
    if (booking.bookingStatus === "Cancelled") {
      return res
        .status(400)
        .json({ success: false, message: "Booking is already cancelled" });
    }
    booking.bookingStatus = "Cancelled";
    await booking.save();
    res.status(200).json({ success: true, message: "Booking cancelled", data: booking });
  } catch (err) {
    handleError(err, res);
  }
};

function handleError(err, res) {
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(", ") });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Server error" });
}