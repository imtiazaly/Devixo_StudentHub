import { Router } from "express";
import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getStudentStats,
  getRegistrationTrends,
} from "../controllers/studentController.js";
import { protect, authorize } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import {
  createStudentRules,
  updateStudentRules,
} from "../validators/studentValidator.js";

const router = Router();

router.use(protect);

router.get("/stats", getStudentStats);
router.get("/stats/registrations", getRegistrationTrends);
router.get("/", getStudents);
router.get("/:id", getStudentById);

router.post(
  "/",
  authorize("admin"),
  createStudentRules,
  validate,
  createStudent,
);
router.put(
  "/:id",
  authorize("admin"),
  updateStudentRules,
  validate,
  updateStudent,
);
router.delete("/:id", authorize("admin"), deleteStudent);

export default router;
