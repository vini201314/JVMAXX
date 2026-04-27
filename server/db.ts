import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, products, purchases, bannedUsers, userProfiles, adminSettings,
  InsertProduct, InsertPurchase, InsertBannedUser, InsertUserProfile, InsertAdminSetting 
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Products
export async function getProducts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).orderBy(desc(products.createdAt));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createProduct(product: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(product);
  return result;
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(products).where(eq(products.id, id));
}

// Purchases
export async function createPurchase(purchase: InsertPurchase) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(purchases).values(purchase);
}

export async function getPurchases() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(purchases).orderBy(desc(purchases.createdAt));
}

export async function getPurchasesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(purchases).where(eq(purchases.userId, userId));
}

// User Profiles
export async function createUserProfile(profile: InsertUserProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(userProfiles).values(profile);
}

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserProfilePurchaseCount(userId: number, count: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(userProfiles).set({ purchaseCount: count }).where(eq(userProfiles.userId, userId));
}

export async function getTopBuyers(limit: number = 100) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(userProfiles).orderBy(desc(userProfiles.purchaseCount)).limit(limit);
}

// Banned Users
export async function banUser(userId: number, reason?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(bannedUsers).values({ userId, reason });
}

export async function unbanUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(bannedUsers).where(eq(bannedUsers.userId, userId));
}

export async function isBanned(userId: number) {
  const db = await getDb();
  if (!db) return false;
  const result = await db.select().from(bannedUsers).where(eq(bannedUsers.userId, userId)).limit(1);
  return result.length > 0;
}

export async function getBannedUser(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(bannedUsers).where(eq(bannedUsers.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function searchUsers(query: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select({
    id: userProfiles.id,
    userId: userProfiles.userId,
    customId: userProfiles.customId,
    discordNick: userProfiles.discordNick,
  }).from(userProfiles).limit(10);
}

// Admin Settings
export async function getAdminSetting(key: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(adminSettings).where(eq(adminSettings.key, key)).limit(1);
  return result.length > 0 ? result[0].value : undefined;
}

export async function setAdminSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(adminSettings).values({ key, value }).onDuplicateKeyUpdate({
    set: { value },
  });
}
