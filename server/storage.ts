import {
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type ColorVariant,
  type InsertColorVariant,
  type SiteSettings,
  type InsertSiteSettings,
  type CustomOrder,
  type InsertCustomOrder,
  type UpdateCustomOrderStatus,
  type ContactMessage,
  type InsertContactMessage,
  users,
  products,
  orders,
  orderItems,
  categories,
  colorVariants,
  siteSettings,
  customOrders,
  contactMessages,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, or, like, sql } from "drizzle-orm";

export interface ProductFilters {
  category?: string;
  color?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'name';
}

export interface Pagination {
  page: number;
  limit: number;
}

export interface ProductsResult {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export interface UserFilters {
  search?: string;
  adminStatus?: 'all' | '1' | '0';
}

export interface UsersResult {
  users: Omit<User, 'passwordHash'>[];
  total: number;
  page: number;
  totalPages: number;
}

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(userData: UpsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  getUsers(filters?: UserFilters, pagination?: Pagination): Promise<UsersResult>;
  updateUserAdmin(id: string, isAdmin: number): Promise<User>;
  deleteUser(id: string): Promise<void>;
  
  // Category methods
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
  
  // Product methods
  getProducts(filters?: ProductFilters, pagination?: Pagination): Promise<ProductsResult>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductBySlug(slug: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  
  // Order methods
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByUserId(userId: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStripeId(orderId: string, stripePaymentIntentId: string): Promise<Order>;
  
  // Order item methods
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem>;
  
  // Site settings methods
  getSiteSettings(): Promise<SiteSettings | null>;
  updateSiteSettings(settings: Partial<InsertSiteSettings>): Promise<SiteSettings>;
  
  // Custom order methods
  getCustomOrders(status?: string): Promise<CustomOrder[]>;
  getCustomOrder(id: string): Promise<CustomOrder | undefined>;
  createCustomOrder(customOrder: InsertCustomOrder): Promise<CustomOrder>;
  updateCustomOrderStatus(id: string, update: UpdateCustomOrderStatus): Promise<CustomOrder>;
  
  // Contact message methods
  getContactMessages(): Promise<ContactMessage[]>;
  getContactMessage(id: string): Promise<ContactMessage | undefined>;
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  markContactMessageRead(id: string): Promise<ContactMessage>;
  deleteContactMessage(id: string): Promise<void>;
  
  // Color variant methods
  getColorVariants(): Promise<ColorVariant[]>;
  getColorVariant(id: string): Promise<ColorVariant | undefined>;
  createColorVariant(variant: InsertColorVariant): Promise<ColorVariant>;
  updateColorVariant(id: string, variant: Partial<InsertColorVariant>): Promise<ColorVariant>;
  deleteColorVariant(id: string): Promise<void>;
  isColorVariantInUse(slug: string): Promise<boolean>;
}

// Sample products for seeding
const sampleProducts: InsertProduct[] = [
      {
        name: "Classic Diamond Solitaire",
        slug: "classic-diamond-solitaire",
        description: "A timeless diamond solitaire engagement ring featuring a brilliant-cut diamond set in white gold. Perfect for celebrating your special moment with elegance and sophistication.",
        price: "2499.00",
        category: "rings",
        colors: ["clear"],
        imageUrl: "/generated_images/Diamond_engagement_ring_product_92d3b0a3.png",
        stock: 8,
      },
      {
        name: "Delicate Gold Pendant",
        slug: "delicate-gold-pendant",
        description: "An exquisite gold pendant necklace with a minimalist design. This elegant piece adds a touch of luxury to any outfit, perfect for everyday wear or special occasions.",
        price: "899.00",
        category: "necklaces",
        colors: ["amber"],
        imageUrl: "/generated_images/Gold_pendant_necklace_product_8f0dd573.png",
        stock: 12,
      },
      {
        name: "Silver Charm Bracelet",
        slug: "silver-charm-bracelet",
        description: "A beautiful silver bracelet adorned with delicate charms. Each charm tells a story, making this piece perfect for commemorating life's precious moments.",
        price: "699.00",
        category: "bracelets",
        colors: ["blue"],
        imageUrl: "/generated_images/Silver_charm_bracelet_product_8c89b87c.png",
        stock: 15,
      },
      {
        name: "Pearl Drop Earrings",
        slug: "pearl-drop-earrings",
        description: "Elegant pearl drop earrings set in gold. These classic earrings feature lustrous pearls that add sophistication and grace to any ensemble.",
        price: "549.00",
        category: "earrings",
        colors: ["clear"],
        imageUrl: "/generated_images/Pearl_drop_earrings_product_08ec7646.png",
        stock: 10,
      },
      {
        name: "Rose Gold Wedding Band",
        slug: "rose-gold-wedding-band",
        description: "A stunning rose gold wedding band with diamond accents. This romantic piece symbolizes eternal love with its warm tone and sparkling details.",
        price: "1899.00",
        category: "rings",
        colors: ["pink"],
        imageUrl: "/generated_images/Rose_gold_wedding_band_d91b1522.png",
        stock: 6,
      },
      {
        name: "Layered Gold Necklaces",
        slug: "layered-gold-necklaces",
        description: "A set of layered gold necklaces with varying lengths. Modern and versatile, this set creates a trendy layered look that's perfect for any style.",
        price: "1299.00",
        category: "necklaces",
        colors: ["amber"],
        imageUrl: "/generated_images/Layered_gold_necklaces_product_409296bf.png",
        stock: 9,
      },
      {
        name: "Diamond Stud Earrings",
        slug: "diamond-stud-earrings",
        description: "Classic diamond stud earrings in white gold setting. These timeless earrings feature brilliant-cut diamonds that add sparkle and elegance to any look.",
        price: "1599.00",
        category: "earrings",
        colors: ["clear"],
        imageUrl: "/generated_images/Diamond_stud_earrings_product_3d40aaba.png",
        stock: 11,
      },
      {
        name: "Platinum Eternity Band",
        slug: "platinum-eternity-band",
        description: "An exquisite platinum eternity band featuring diamonds set all around. A symbol of endless love and commitment, perfect for anniversaries or as a wedding band.",
        price: "3299.00",
        category: "rings",
        colors: ["clear"],
        imageUrl: "/generated_images/Diamond_engagement_ring_product_92d3b0a3.png",
        stock: 4,
      },
      {
        name: "Stained Glass Art Earrings",
        slug: "stained-glass-art-earrings",
        description: "Exquisite handcrafted earrings featuring colorful stained glass panels in jewel tones. Each piece is a miniature work of art with translucent glass creating beautiful light effects. Silver setting with Art Nouveau inspired design.",
        price: "449.00",
        category: "earrings",
        colors: ["multi"],
        imageUrl: "/generated_images/Stained_glass_earrings_product_21d5118c.png",
        stock: 7,
      },
];

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  async getUsers(filters?: UserFilters, pagination?: Pagination): Promise<UsersResult> {
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 10;
    const offset = (page - 1) * limit;

    // Build WHERE conditions
    const conditions = [];

    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      conditions.push(
        or(
          like(users.email, searchTerm),
          like(users.firstName, searchTerm),
          like(users.lastName, searchTerm)
        )
      );
    }

    if (filters?.adminStatus && filters.adminStatus !== 'all') {
      conditions.push(eq(users.isAdmin, parseInt(filters.adminStatus)));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count
    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(whereClause);
    
    const total = Number(countResult?.count || 0);
    const totalPages = Math.ceil(total / limit);

    // Get paginated results
    const userRows = await db
      .select()
      .from(users)
      .where(whereClause)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);

    // Strip password hashes from results
    const safeUsers = userRows.map(({ passwordHash, ...user }) => user);

    return {
      users: safeUsers,
      total,
      page,
      totalPages,
    };
  }

  async updateUserAdmin(id: string, isAdmin: number): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ isAdmin, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    if (!updated) {
      throw new Error("User not found");
    }
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  async updateCategory(id: string, categoryData: Partial<InsertCategory>): Promise<Category> {
    const [category] = await db
      .update(categories)
      .set(categoryData)
      .where(eq(categories.id, id))
      .returning();
    if (!category) {
      throw new Error("Category not found");
    }
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    const result = await db.delete(categories).where(eq(categories.id, id)).returning();
    if (result.length === 0) {
      throw new Error("Category not found");
    }
  }

  // Product methods
  async getProducts(filters?: ProductFilters, pagination?: Pagination): Promise<ProductsResult> {
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 12;
    const offset = (page - 1) * limit;

    // Build WHERE conditions
    const conditions = [];
    
    if (filters?.category && filters.category !== 'all') {
      conditions.push(eq(products.category, filters.category));
    }
    
    if (filters?.color && filters.color !== 'all') {
      conditions.push(sql`${filters.color} = ANY(${products.colors})`);
    }
    
    if (filters?.search) {
      conditions.push(
        or(
          like(products.name, `%${filters.search}%`),
          like(products.description, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.minPrice !== undefined) {
      conditions.push(gte(sql`CAST(${products.price} AS DECIMAL)`, filters.minPrice.toString()));
    }
    
    if (filters?.maxPrice !== undefined) {
      conditions.push(lte(sql`CAST(${products.price} AS DECIMAL)`, filters.maxPrice.toString()));
    }

    // Build the query
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count
    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(whereClause);
    
    const total = Number(countResult.count);
    const totalPages = Math.ceil(total / limit);

    // Determine sort order
    const sortOrder = filters?.sort === 'newest' 
      ? desc(products.createdAt) 
      : products.name;

    // Get paginated products
    const productsList = await db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(sortOrder)
      .limit(limit)
      .offset(offset);

    return {
      products: productsList,
      total,
      page,
      totalPages,
    };
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProductBySlug(slug: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.slug, slug));
    return product;
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(insertProduct).returning();
    return product;
  }

  async updateProduct(id: string, productData: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db
      .update(products)
      .set(productData)
      .where(eq(products.id, id))
      .returning();
    if (!product) {
      throw new Error("Product not found");
    }
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    if (result.length === 0) {
      throw new Error("Product not found");
    }
  }

  // Order methods
  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrdersByUserId(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(insertOrder).returning();
    return order;
  }

  async updateOrderStripeId(
    orderId: string,
    stripePaymentIntentId: string
  ): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ paymentId: stripePaymentIntentId })
      .where(eq(orders.id, orderId))
      .returning();
    if (!order) {
      throw new Error("Order not found");
    }
    return order;
  }

  // Order item methods
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async createOrderItem(insertOrderItem: InsertOrderItem): Promise<OrderItem> {
    const [orderItem] = await db.insert(orderItems).values(insertOrderItem).returning();
    return orderItem;
  }

  // Site settings methods
  async getSiteSettings(): Promise<SiteSettings | null> {
    const [settings] = await db.select().from(siteSettings).limit(1);
    return settings || null;
  }

  async updateSiteSettings(settingsData: Partial<InsertSiteSettings>): Promise<SiteSettings> {
    const existingSettings = await this.getSiteSettings();
    
    // Filter out undefined values and empty strings to prevent nulling existing fields
    const cleanedData = Object.fromEntries(
      Object.entries(settingsData).filter(([key, value]) => {
        if (value === undefined) return false;
        // Also filter out empty strings for string fields
        if (typeof value === 'string' && value.trim() === '') return false;
        return true;
      })
    ) as Partial<InsertSiteSettings>;
    
    if (existingSettings) {
      const [updated] = await db
        .update(siteSettings)
        .set({
          ...cleanedData,
          updatedAt: new Date(),
        })
        .where(eq(siteSettings.id, existingSettings.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(siteSettings)
        .values(cleanedData)
        .returning();
      return created;
    }
  }

  // Custom order methods
  async getCustomOrders(status?: string): Promise<CustomOrder[]> {
    if (status) {
      return await db
        .select()
        .from(customOrders)
        .where(eq(customOrders.status, status))
        .orderBy(desc(customOrders.createdAt));
    }
    return await db
      .select()
      .from(customOrders)
      .orderBy(desc(customOrders.createdAt));
  }

  async getCustomOrder(id: string): Promise<CustomOrder | undefined> {
    const [customOrder] = await db
      .select()
      .from(customOrders)
      .where(eq(customOrders.id, id));
    return customOrder;
  }

  async createCustomOrder(customOrder: InsertCustomOrder): Promise<CustomOrder> {
    const [created] = await db
      .insert(customOrders)
      .values(customOrder)
      .returning();
    return created;
  }

  async updateCustomOrderStatus(id: string, update: UpdateCustomOrderStatus): Promise<CustomOrder> {
    const [updated] = await db
      .update(customOrders)
      .set({
        status: update.status,
        adminNotes: update.adminNotes,
        updatedAt: new Date(),
      })
      .where(eq(customOrders.id, id))
      .returning();
    if (!updated) {
      throw new Error("Custom order not found");
    }
    return updated;
  }

  // Contact message methods
  async getContactMessages(): Promise<ContactMessage[]> {
    return await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
  }

  async getContactMessage(id: string): Promise<ContactMessage | undefined> {
    const [message] = await db
      .select()
      .from(contactMessages)
      .where(eq(contactMessages.id, id));
    return message;
  }

  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const [created] = await db
      .insert(contactMessages)
      .values(message)
      .returning();
    return created;
  }

  async markContactMessageRead(id: string): Promise<ContactMessage> {
    const [updated] = await db
      .update(contactMessages)
      .set({ isRead: 1 })
      .where(eq(contactMessages.id, id))
      .returning();
    if (!updated) {
      throw new Error("Contact message not found");
    }
    return updated;
  }

  async deleteContactMessage(id: string): Promise<void> {
    await db.delete(contactMessages).where(eq(contactMessages.id, id));
  }

  // Color variant methods
  async getColorVariants(): Promise<ColorVariant[]> {
    return await db
      .select()
      .from(colorVariants)
      .orderBy(colorVariants.name);
  }

  async getColorVariant(id: string): Promise<ColorVariant | undefined> {
    const [variant] = await db
      .select()
      .from(colorVariants)
      .where(eq(colorVariants.id, id));
    return variant;
  }

  async createColorVariant(variant: InsertColorVariant): Promise<ColorVariant> {
    const normalizedVariant = {
      ...variant,
      hexValue: variant.hexValue?.trim() || null,
    };
    const [created] = await db
      .insert(colorVariants)
      .values(normalizedVariant)
      .returning();
    return created;
  }

  async updateColorVariant(id: string, variantData: Partial<InsertColorVariant>): Promise<ColorVariant> {
    const normalizedData = {
      ...variantData,
      ...(variantData.hexValue !== undefined && {
        hexValue: variantData.hexValue?.trim() || null,
      }),
    };
    const [updated] = await db
      .update(colorVariants)
      .set(normalizedData)
      .where(eq(colorVariants.id, id))
      .returning();
    if (!updated) {
      throw new Error("Color variant not found");
    }
    return updated;
  }

  async deleteColorVariant(id: string): Promise<void> {
    const result = await db.delete(colorVariants).where(eq(colorVariants.id, id)).returning();
    if (result.length === 0) {
      throw new Error("Color variant not found");
    }
  }

  async isColorVariantInUse(slug: string): Promise<boolean> {
    const [result] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(sql`${slug} = ANY(${products.colors})`);
    return Number(result?.count || 0) > 0;
  }

  // Initialize sample products if database is empty
  async seedProducts() {
    const { total } = await this.getProducts();
    if (total === 0) {
      for (const product of sampleProducts) {
        await this.createProduct(product);
      }
    }
  }
}

export const storage = new DatabaseStorage();
