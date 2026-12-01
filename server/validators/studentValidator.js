import { body } from "express-validator";

const requiredOrOptional = (chain, isUpdate, message) =>
  isUpdate ? chain.optional() : chain.notEmpty().withMessage(message);

const buildStudentRules = (isUpdate = false) => [
  requiredOrOptional(body("name").trim(), isUpdate, "Student name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),

  requiredOrOptional(body("email").trim(), isUpdate, "Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  requiredOrOptional(
    body("rollNumber").trim(),
    isUpdate,
    "Roll number is required",
  )
    .isLength({ min: 2, max: 30 })
    .withMessage("Roll number must be between 2 and 30 characters"),

  body("phone")
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage("Phone number cannot exceed 20 characters"),

  requiredOrOptional(
    body("course").trim(),
    isUpdate,
    "Course / Department is required",
  )
    .isLength({ min: 2, max: 100 })
    .withMessage("Course must be between 2 and 100 characters"),

  body("status")
    .optional()
    .isIn(["active", "inactive", "graduated"])
    .withMessage("Status must be active, inactive, or graduated"),
];

export const createStudentRules = buildStudentRules(false);
export const updateStudentRules = buildStudentRules(true);
