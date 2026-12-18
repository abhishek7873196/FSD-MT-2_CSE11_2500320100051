import express from "express";
import {
  createRoom,
  getAllRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
} from "../controllers/roomController.js";

const router = express.Router();

router.route("/").post(createRoom).get(getAllRooms);
router.route("/:id").get(getRoomById).put(updateRoom).delete(deleteRoom);

export default router;