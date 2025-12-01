import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull().unique(),
  passwordHash: varchar("password_hash"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAdmin: integer("is_admin").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().optional().or(z.literal("")),
  lastName: z.string().optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type SignupData = z.infer<typeof signupSchema>;
export type LoginCredentials = z.infer<typeof loginSchema>;

// Categories table
export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  createdAt: true,
});

export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;

// Color variants table - for dynamic color management
export const colorVariants = pgTable("color_variants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  hexValue: varchar("hex_value", { length: 7 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertColorVariantSchema = createInsertSchema(colorVariants).omit({
  id: true,
  createdAt: true,
}).extend({
  name: z.string().min(1, "Name is required").max(50),
  slug: z.string().min(1, "Slug is required").max(50).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  hexValue: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color (e.g., #FF5733)").optional().or(z.literal("")),
});

export type InsertColorVariant = z.infer<typeof insertColorVariantSchema>;
export type ColorVariant = typeof colorVariants.$inferSelect;

// Products table
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(), // rings, necklaces, bracelets, earrings
  colors: text("colors").array().notNull().default([]), // array of color slugs available for this product
  imageUrl: text("image_url").notNull(),
  images: text("images").array().default([]),
  stock: integer("stock").notNull().default(10),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
});

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"), // Link to authenticated user (nullable for guest checkout)
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  shippingAddress: text("shipping_address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code").notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, processing, completed
  paymentId: text("payment_id"), // Square payment ID
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  status: true,
}).extend({
  userId: z.string().nullable().optional(),
});

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// Order items table
export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull(),
  productId: varchar("product_id").notNull(),
  productName: text("product_name").notNull(),
  productPrice: decimal("product_price", { precision: 10, scale: 2 }).notNull(),
  selectedColor: text("selected_color"), // The color slug chosen by customer
  quantity: integer("quantity").notNull(),
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
});

export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type OrderItem = typeof orderItems.$inferSelect;

// Custom order requests table
export const customOrders = pgTable("custom_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"), // Optional - link to authenticated user
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  description: text("description").notNull(),
  referenceImages: text("reference_images").array().default([]),
  metalPreference: text("metal_preference"),
  gemstonePreference: text("gemstone_preference"),
  budgetRange: text("budget_range"),
  timeline: text("timeline"),
  status: text("status").notNull().default("pending"), // pending, reviewing, quoted, accepted, in_progress, completed, declined
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCustomOrderSchema = createInsertSchema(customOrders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
  adminNotes: true,
}).extend({
  customerName: z.string().min(1, "Name is required").max(100),
  customerEmail: z.string().email("Valid email is required"),
  customerPhone: z.string().max(20).optional().or(z.literal("")),
  description: z.string().min(10, "Please provide a description of at least 10 characters").max(5000),
  referenceImages: z.array(z.string().url()).max(10).optional(),
  metalPreference: z.string().max(100).optional().or(z.literal("")),
  gemstonePreference: z.string().max(100).optional().or(z.literal("")),
  budgetRange: z.string().max(100).optional().or(z.literal("")),
  timeline: z.string().max(200).optional().or(z.literal("")),
  userId: z.string().optional().nullable(),
});

export const updateCustomOrderStatusSchema = z.object({
  status: z.enum(["pending", "reviewing", "quoted", "accepted", "in_progress", "completed", "declined"]),
  adminNotes: z.string().max(5000).optional(),
});

export type InsertCustomOrder = z.infer<typeof insertCustomOrderSchema>;
export type CustomOrder = typeof customOrders.$inferSelect;
export type UpdateCustomOrderStatus = z.infer<typeof updateCustomOrderStatusSchema>;

// Cart item type (client-side only, not persisted)
export const cartItemSchema = z.object({
  product: z.object({
    id: z.string(),
    name: z.string(),
    price: z.string(),
    imageUrl: z.string(),
    category: z.string(),
  }),
  selectedColor: z.string(), // The color slug chosen by the customer
  quantity: z.number().int().positive(),
});

export type CartItem = z.infer<typeof cartItemSchema>;

// Site settings table (single row for global settings)
export const siteSettings = pgTable("site_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  heroImageUrl: text("hero_image_url"),
  heroTitle: text("hero_title"),
  heroSubtitle: text("hero_subtitle"),
  logoUrl: text("logo_url"),
  faviconUrl: text("favicon_url"),
  siteTitle: text("site_title"),
  siteDescription: text("site_description"),
  aboutHeroTitle: text("about_hero_title"),
  aboutHeroSubtitle: text("about_hero_subtitle"),
  aboutStoryContent: text("about_story_content"),
  aboutStoryImageUrl: text("about_story_image_url"),
  aboutCraftsmanshipContent: text("about_craftsmanship_content"),
  aboutCraftsmanshipImageUrl: text("about_craftsmanship_image_url"),
  aboutEthicalContent: text("about_ethical_content"),
  privacyStatement: text("privacy_statement"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSiteSettingsSchema = createInsertSchema(siteSettings).omit({
  id: true,
  updatedAt: true,
}).extend({
  heroImageUrl: z.string().url().max(2000).optional().or(z.literal("")),
  heroTitle: z.string().max(200).optional().or(z.literal("")),
  heroSubtitle: z.string().max(500).optional().or(z.literal("")),
  logoUrl: z.string().url().max(2000).optional().or(z.literal("")),
  faviconUrl: z.string().url().max(2000).optional().or(z.literal("")),
  siteTitle: z.string().max(100).optional().or(z.literal("")),
  siteDescription: z.string().max(300).optional().or(z.literal("")),
  aboutHeroTitle: z.string().max(200).optional().or(z.literal("")),
  aboutHeroSubtitle: z.string().max(500).optional().or(z.literal("")),
  aboutStoryContent: z.string().max(10000).optional().or(z.literal("")),
  aboutStoryImageUrl: z.string().url().max(2000).optional().or(z.literal("")),
  aboutCraftsmanshipContent: z.string().max(10000).optional().or(z.literal("")),
  aboutCraftsmanshipImageUrl: z.string().url().max(2000).optional().or(z.literal("")),
  aboutEthicalContent: z.string().max(10000).optional().or(z.literal("")),
  privacyStatement: z.string().max(50000).optional().or(z.literal("")),
});

export type InsertSiteSettings = z.infer<typeof insertSiteSettingsSchema>;
export type SiteSettings = typeof siteSettings.$inferSelect;

// Contact messages table
export const contactMessages = pgTable("contact_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  isRead: integer("is_read").default(0), // 0 = unread, 1 = read
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({
  id: true,
  createdAt: true,
  isRead: true,
}).extend({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters").max(200),
  message: z.string().min(10, "Message must be at least 10 characters").max(5000),
});

export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
export type ContactMessage = typeof contactMessages.$inferSelect;
