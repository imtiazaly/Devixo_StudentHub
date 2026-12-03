import Student from "../models/Student.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const ALLOWED_FIELDS = [
  "name",
  "email",
  "rollNumber",
  "phone",
  "course",
  "status",
];

const ALLOWED_SORT_FIELDS = [
  "name",
  "rollNumber",
  "email",
  "course",
  "status",
  "createdAt",
];

const pickStudentFields = (body) => {
  const data = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }
  return data;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createStudent = asyncHandler(async (req, res) => {
  const student = await Student.create({
    ...pickStudentFields(req.body),
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Student created successfully",
    data: { student },
  });
});

export const getStudents = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  const search = req.query.search?.trim();
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { name: regex },
      { email: regex },
      { rollNumber: regex },
      { course: regex },
    ];
  }

  if (
    req.query.status &&
    ["active", "inactive", "graduated"].includes(req.query.status)
  ) {
    filter.status = req.query.status;
  }

  const sortBy = ALLOWED_SORT_FIELDS.includes(req.query.sortBy)
    ? req.query.sortBy
    : "createdAt";
  const order = req.query.order === "asc" ? 1 : -1;

  const [students, total] = await Promise.all([
    Student.find(filter)
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit),
    Student.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      students,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

export const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id).populate(
    "createdBy",
    "name email",
  );

  if (!student) {
    throw new ApiError(404, "Student not found");
  }

  res.json({
    success: true,
    data: { student },
  });
});

export const updateStudent = asyncHandler(async (req, res) => {
  const updates = pickStudentFields(req.body);

  const student = await Student.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!student) {
    throw new ApiError(404, "Student not found");
  }

  res.json({
    success: true,
    message: "Student updated successfully",
    data: { student },
  });
});

export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);

  if (!student) {
    throw new ApiError(404, "Student not found");
  }

  res.json({
    success: true,
    message: "Student deleted successfully",
  });
});

export const getStudentStats = asyncHandler(async (req, res) => {
  const [total, active, inactive, graduated, recentRegistrations] =
    await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: "active" }),
      Student.countDocuments({ status: "inactive" }),
      Student.countDocuments({ status: "graduated" }),
      Student.find().sort({ createdAt: -1 }).limit(5),
    ]);

  res.json({
    success: true,
    data: {
      stats: { total, active, inactive, graduated },
      recentRegistrations,
    },
  });
});

export const getRegistrationTrends = asyncHandler(async (req, res) => {
  const days = Math.min(90, Math.max(7, parseInt(req.query.days, 10) || 30));

  const startDate = new Date();
  startDate.setUTCHours(0, 0, 0, 0);
  startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

  const raw = await Student.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const countByDate = new Map(raw.map((item) => [item._id, item.count]));
  const trends = [];

  for (let i = 0; i < days; i += 1) {
    const current = new Date(startDate);
    current.setUTCDate(startDate.getUTCDate() + i);
    const dateKey = current.toISOString().slice(0, 10);
    trends.push({
      date: dateKey,
      count: countByDate.get(dateKey) || 0,
    });
  }

  res.json({
    success: true,
    data: { days, trends },
  });
});
