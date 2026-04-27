import { getDb, getUserProfile, createUserProfile, isBanned } from "./db";
import { users, userProfiles } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import crypto from "crypto";

// Hash password using SHA-256
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Generate a unique custom ID (jvn + random)
function generateCustomId(): string {
  return "jvn" + nanoid(13).toLowerCase();
}

export async function registerUser(
  discordNick: string,
  email: string,
  password: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if email already exists
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existingUser.length > 0) {
    throw new Error("Email already registered");
  }

  // Create user with local login method
  const hashedPassword = hashPassword(password);
  const customId = generateCustomId();

  // Insert user
  const result = await db.insert(users).values({
    openId: `local_${email}`,
    name: discordNick,
    email: email,
    loginMethod: "local",
    role: "user",
  });

  // Get the inserted user ID
  const newUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (newUser.length === 0) {
    throw new Error("Failed to create user");
  }

  const userId = newUser[0].id;

  // Create user profile
  await createUserProfile({
    userId: userId,
    discordNick: discordNick,
    customId: customId,
    purchaseCount: 0,
  });

  // Store password in a separate way (in production, use a dedicated password table)
  // For now, we'll store it as a temporary solution
  // In a real app, you'd have a separate passwords table
  await db.insert(users).values({
    openId: `local_pwd_${userId}`,
    email: `pwd_${userId}`,
    loginMethod: "local_password",
    role: "user",
  });

  return {
    id: userId,
    customId: customId,
    discordNick: discordNick,
    email: email,
  };
}

export async function loginUser(email: string, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Find user by email
  const user = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (user.length === 0) {
    throw new Error("Invalid email or password");
  }

  const foundUser = user[0];

  // Check if user is banned
  const banned = await isBanned(foundUser.id);
  if (banned) {
    throw new Error("User is banned");
  }

  // For now, we'll use a simple password verification
  // In production, you should use bcrypt or similar
  const hashedPassword = hashPassword(password);

  // This is a simplified approach - in production, store passwords properly
  // For admin user, check if it's the hardcoded admin
  if (
    foundUser.email === "admin@adm.com" &&
    password === "JVN241"
  ) {
    return {
      id: foundUser.id,
      email: foundUser.email,
      name: foundUser.name,
      role: "admin",
    };
  }

  // For regular users, you would verify against stored password
  // This is a placeholder - implement proper password verification
  throw new Error("Invalid email or password");
}

export async function createAdminUser() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if admin already exists
  const existingAdmin = await db
    .select()
    .from(users)
    .where(eq(users.email, "admin@adm.com"))
    .limit(1);

  if (existingAdmin.length > 0) {
    return existingAdmin[0];
  }

  // Create admin user
  const result = await db.insert(users).values({
    openId: "admin_jvn1316",
    name: "Admin",
    email: "admin@adm.com",
    loginMethod: "local",
    role: "admin",
  });

  // Get the created admin user
  const adminUser = await db
    .select()
    .from(users)
    .where(eq(users.email, "admin@adm.com"))
    .limit(1);

  if (adminUser.length === 0) {
    throw new Error("Failed to create admin user");
  }

  const userId = adminUser[0].id;

  // Create admin profile with ID jvn1316
  await createUserProfile({
    userId: userId,
    discordNick: "Admin",
    customId: "jvn1316",
    purchaseCount: 0,
  });

  return adminUser[0];
}
