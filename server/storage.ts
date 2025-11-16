import {
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Product methods
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  
  // Order methods
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStripeId(orderId: string, stripePaymentIntentId: string): Promise<Order>;
  
  // Order item methods
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product>;
  private orders: Map<string, Order>;
  private orderItems: Map<string, OrderItem>;

  constructor() {
    this.products = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.initializeSampleProducts();
  }

  private initializeSampleProducts() {
    const sampleProducts: InsertProduct[] = [
      {
        name: "Classic Diamond Solitaire",
        description: "A timeless diamond solitaire engagement ring featuring a brilliant-cut diamond set in white gold. Perfect for celebrating your special moment with elegance and sophistication.",
        price: "2499.00",
        category: "rings",
        metal: "white-gold",
        imageUrl: "/generated_images/Diamond_engagement_ring_product_92d3b0a3.png",
        stock: 8,
      },
      {
        name: "Delicate Gold Pendant",
        description: "An exquisite gold pendant necklace with a minimalist design. This elegant piece adds a touch of luxury to any outfit, perfect for everyday wear or special occasions.",
        price: "899.00",
        category: "necklaces",
        metal: "gold",
        imageUrl: "/generated_images/Gold_pendant_necklace_product_8f0dd573.png",
        stock: 12,
      },
      {
        name: "Silver Charm Bracelet",
        description: "A beautiful silver bracelet adorned with delicate charms. Each charm tells a story, making this piece perfect for commemorating life's precious moments.",
        price: "699.00",
        category: "bracelets",
        metal: "silver",
        imageUrl: "/generated_images/Silver_charm_bracelet_product_8c89b87c.png",
        stock: 15,
      },
      {
        name: "Pearl Drop Earrings",
        description: "Elegant pearl drop earrings set in gold. These classic earrings feature lustrous pearls that add sophistication and grace to any ensemble.",
        price: "549.00",
        category: "earrings",
        metal: "gold",
        imageUrl: "/generated_images/Pearl_drop_earrings_product_08ec7646.png",
        stock: 10,
      },
      {
        name: "Rose Gold Wedding Band",
        description: "A stunning rose gold wedding band with diamond accents. This romantic piece symbolizes eternal love with its warm tone and sparkling details.",
        price: "1899.00",
        category: "rings",
        metal: "rose-gold",
        imageUrl: "/generated_images/Rose_gold_wedding_band_d91b1522.png",
        stock: 6,
      },
      {
        name: "Layered Gold Necklaces",
        description: "A set of layered gold necklaces with varying lengths. Modern and versatile, this set creates a trendy layered look that's perfect for any style.",
        price: "1299.00",
        category: "necklaces",
        metal: "gold",
        imageUrl: "/generated_images/Layered_gold_necklaces_product_409296bf.png",
        stock: 9,
      },
      {
        name: "Diamond Stud Earrings",
        description: "Classic diamond stud earrings in white gold setting. These timeless earrings feature brilliant-cut diamonds that add sparkle and elegance to any look.",
        price: "1599.00",
        category: "earrings",
        metal: "white-gold",
        imageUrl: "/generated_images/Diamond_stud_earrings_product_3d40aaba.png",
        stock: 11,
      },
      {
        name: "Platinum Eternity Band",
        description: "An exquisite platinum eternity band featuring diamonds set all around. A symbol of endless love and commitment, perfect for anniversaries or as a wedding band.",
        price: "3299.00",
        category: "rings",
        metal: "platinum",
        imageUrl: "/generated_images/Diamond_engagement_ring_product_92d3b0a3.png",
        stock: 4,
      },
      {
        name: "Stained Glass Art Earrings",
        description: "Exquisite handcrafted earrings featuring colorful stained glass panels in jewel tones. Each piece is a miniature work of art with translucent glass creating beautiful light effects. Silver setting with Art Nouveau inspired design.",
        price: "449.00",
        category: "earrings",
        metal: "silver",
        imageUrl: "/generated_images/Stained_glass_earrings_product_21d5118c.png",
        stock: 7,
      },
    ];

    sampleProducts.forEach((product) => {
      const id = randomUUID();
      this.products.set(id, { ...product, id });
    });
  }

  // Product methods
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id };
    this.products.set(id, product);
    return product;
  }

  // Order methods
  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      status: "pending",
      createdAt: new Date(),
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrderStripeId(
    orderId: string,
    stripePaymentIntentId: string
  ): Promise<Order> {
    const order = this.orders.get(orderId);
    if (!order) {
      throw new Error("Order not found");
    }
    const updatedOrder = { ...order, stripePaymentIntentId };
    this.orders.set(orderId, updatedOrder);
    return updatedOrder;
  }

  // Order item methods
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values()).filter(
      (item) => item.orderId === orderId
    );
  }

  async createOrderItem(insertOrderItem: InsertOrderItem): Promise<OrderItem> {
    const id = randomUUID();
    const orderItem: OrderItem = { ...insertOrderItem, id };
    this.orderItems.set(id, orderItem);
    return orderItem;
  }
}

export const storage = new MemStorage();
