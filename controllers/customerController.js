import mongoose from "mongoose";
import Customer from "../models/Customer.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/customers - register a customer
export const createCustomer = async (req, res) => {
  try {
    const customer = await Customer.create(req.body);
    res.status(201).json({ success: true, data: customer });
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/customers - retrieve all customers
export const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: customers.length, data: customers });
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/customers/:id - retrieve customer by ID
export const getCustomerById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid customer ID" });
    }
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }
    res.status(200).json({ success: true, data: customer });
  } catch (err) {
    handleError(err, res);
  }
};

// PUT /api/customers/:id - update customer details
export const updateCustomer = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid customer ID" });
    }
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }
    res.status(200).json({ success: true, data: customer });
  } catch (err) {
    handleError(err, res);
  }
};

// DELETE /api/customers/:id - delete a customer
export const deleteCustomer = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid customer ID" });
    }
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }
    res.status(200).json({ success: true, message: "Customer deleted successfully" });
  } catch (err) {
    handleError(err, res);
  }
};

function handleError(err, res) {
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(", ") });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "Email already registered" });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Server error" });
}