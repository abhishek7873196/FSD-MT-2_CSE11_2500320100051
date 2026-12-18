import mongoose from "mongoose";

const customerSchema = new mongoose.Schema({
  customerName: { type: String, required: [true, "Customer name is required"], trim: true },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
  },
  phone: {
    type: String,
    required: [true, "Phone number is required"],
    match: [/^[0-9]{10}$/, "Phone must be a 10 digit number"],
  },
  address: { type: String, required: [true, "Address is required"], trim: true },
  idProofType: {
    type: String,
    required: [true, "ID proof type is required"],
    enum: {
      values: ["Aadhaar", "Passport", "Driving Licence"],
      message: "ID proof must be Aadhaar, Passport or Driving Licence",
    },
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Customer", customerSchema);