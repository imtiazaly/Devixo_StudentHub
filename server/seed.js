import "dotenv/config";
import dns from "dns";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Student from "./models/Student.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const FIRST_NAMES = [
  "Ali",
  "Ahmed",
  "Ayesha",
  "Fatima",
  "Hassan",
  "Hussain",
  "Zainab",
  "Usman",
  "Bilal",
  "Sara",
  "Hira",
  "Hamza",
  "Omar",
  "Mariam",
  "Saad",
  "Sana",
  "Talha",
  "Noor",
  "Ibrahim",
  "Amina",
];

const LAST_NAMES = [
  "Khan",
  "Raza",
  "Malik",
  "Ahmed",
  "Siddiqui",
  "Sheikh",
  "Qureshi",
  "Butt",
  "Chaudhry",
  "Farooq",
  "Tariq",
  "Javed",
  "Iqbal",
  "Nawaz",
  "Aslam",
];

const COURSES = [
  "Computer Science",
  "Software Engineering",
  "Data Science",
  "Artificial Intelligence",
  "Cyber Security",
  "Information Technology",
  "Business Administration",
  "Electrical Engineering",
];

const STATUSES = ["active", "active", "active", "inactive", "graduated"];

const TOTAL_STUDENTS = 1050;

const seedStudents = async () => {
  await connectDB();

  let owner = await User.findOne();
  if (!owner) {
    owner = await User.create({
      name: "Admin User",
      email: "admin@studenthub.com",
      password: "password123",
      role: "admin",
    });
    console.log("Created default admin: admin@studenthub.com / password123");
  }

  const now = Date.now();
  const students = Array.from({ length: TOTAL_STUDENTS }, (_, index) => {
    const num = index + 1;
    const first = FIRST_NAMES[index % FIRST_NAMES.length];
    const last =
      LAST_NAMES[Math.floor(index / FIRST_NAMES.length) % LAST_NAMES.length];
    const course = COURSES[index % COURSES.length];
    const status = STATUSES[index % STATUSES.length];
    const createdAt = new Date(now - index * 3600 * 1000);

    return {
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${num}@studenthub.edu`,
      rollNumber: `STU-2026-${String(num).padStart(4, "0")}`,
      phone: `0300-${String(1000000 + num).slice(0, 7)}`,
      course,
      status,
      createdBy: owner._id,
      createdAt,
      updatedAt: createdAt,
    };
  });

  await Student.deleteMany({});
  await Student.insertMany(students);

  console.log(`Seeded ${students.length} students successfully.`);
  await mongoose.connection.close();
};

seedStudents().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
