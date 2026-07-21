// database/seed.ts
import { ConnectDb, User } from "./database";
import bcrypt from "bcrypt";

async function seed() {
  await ConnectDb();
  await User.deleteMany({});

  const salt = await bcrypt.genSalt(10);

  const doctors = [
    { username: "Dr. Maria Santos", email: "maria@hospital.com", password: await bcrypt.hash("doctor123", salt), role: "doctor", profile: { specialty: "Cardiology" } },
    { username: "Dr. Juan Reyes", email: "juan@hospital.com", password: await bcrypt.hash("doctor123", salt), role: "doctor", profile: { specialty: "Pediatrics" } },
    { username: "Dr. Ana Garcia", email: "ana@hospital.com", password: await bcrypt.hash("doctor123", salt), role: "doctor", profile: { specialty: "Dermatology" } },
  ];

  const patients = [
    { username: "Juan Dela Cruz", email: "juan@email.com", password: await bcrypt.hash("patient123", salt), role: "patient", profile: { age: 45 } },
    { username: "Maria Reyes", email: "maria@email.com", password: await bcrypt.hash("patient123", salt), role: "patient", profile: { age: 32 } },
    { username: "Pedro Santos", email: "pedro@email.com", password: await bcrypt.hash("patient123", salt), role: "patient", profile: { age: 58 } },
  ];

  await User.insertMany([...doctors, ...patients]);
  console.log("✅ Database seeded!");
  console.log("\n🔑 Login:");
  console.log("  Doctors: doctor123");
  console.log("  Patients: patient123");
  process.exit();
}

seed();