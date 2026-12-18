import express from "express";
import {
  createCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customerController.js";

const router = express.Router();

router.route("/").post(createCustomer).get(getAllCustomers);
router.route("/:id").get(getCustomerById).put(updateCustomer).delete(deleteCustomer);

export default router;