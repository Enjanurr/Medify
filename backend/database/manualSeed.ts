// database/manualSeed.ts
import { ConnectDb, User } from "./database";
import bcrypt from "bcrypt";

async function manualSeed() {
  await ConnectDb();
  
  // Clear all users
  await User.deleteMany({});
  console.log("🧹 Cleared all users");

  const salt = await bcrypt.genSalt(10);

  // Create doctors
  const doctors = [
    { 
      username: "Dr. Maria Santos", 
      email: "maria@hospital.com", 
      password: await bcrypt.hash("doctor123", salt), 
      role: "doctor", 
      profile: { specialty: "Cardiology" },
      isOnline: false,
      lastSeen: new Date(),
      unreadCount: 0
    },
    { 
      username: "Dr. Juan Reyes", 
      email: "juan@hospital.com", 
      password: await bcrypt.hash("doctor123", salt), 
      role: "doctor", 
      profile: { specialty: "Pediatrics" },
      isOnline: false,
      lastSeen: new Date(),
      unreadCount: 0
    },
  ];

  // Create patients
  const patients = [
    { 
      username: "Juan Dela Cruz", 
      email: "juan@email.com", 
      password: await bcrypt.hash("patient123", salt), 
      role: "patient", 
      profile: { age: 45 },
      isOnline: false,
      lastSeen: new Date(),
      unreadCount: 0
    },
    { 
      username: "Maria Reyes", 
      email: "maria@email.com", 
      password: await bcrypt.hash("patient123", salt), 
      role: "patient", 
      profile: { age: 32 },
      isOnline: false,
      lastSeen: new Date(),
      unreadCount: 0
    },
    { 
      username: "Pedro Santos", 
      email: "pedro@email.com", 
      password: await bcrypt.hash("patient123", salt), 
      role: "patient", 
      profile: { age: 58 },
      isOnline: false,
      lastSeen: new Date(),
      unreadCount: 0
    },
  ];

  const allUsers = [...doctors, ...patients];
  const created = await User.insertMany(allUsers);
  
  console.log(`✅ Created ${created.length} users`);
  console.log(`   👨‍⚕️ ${doctors.length} doctors`);
  console.log(`   🧑‍🤝‍🧑 ${patients.length} patients`);
  
  console.log("\n🔑 Login Credentials:");
  console.log("  Doctors (password: doctor123):");
  doctors.forEach(d => console.log(`    ${d.email}`));
  console.log("  Patients (password: patient123):");
  patients.forEach(p => console.log(`    ${p.email}`));

  process.exit(0);
}

manualSeed().catch(console.error);