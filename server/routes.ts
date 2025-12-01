import type { Express } from "express";
import { createServer, type Server } from "http";
import { SquareClient, SquareEnvironment } from "square";
import { v4 as uuidv4 } from "uuid";
import multer from "multer";
import { JSDOM } from "jsdom";
import createDOMPurify from "dompurify";
import { storage } from "./storage";
import { insertOrderSchema, insertOrderItemSchema, insertProductSchema, insertCategorySchema, insertColorVariantSchema, insertSiteSettingsSchema, insertCustomOrderSchema, updateCustomOrderStatusSchema, insertContactMessageSchema } from "@shared/schema";
import { z } from "zod";
import { setupAuth, isAuthenticated, isAdmin } from "./auth";

const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window as any);

// Configure DOMPurify to prevent reverse tabnabbing
DOMPurify.addHook('afterSanitizeAttributes', (node: any) => {
  if (node.tagName === 'A' && node.hasAttribute('target')) {
    node.setAttribute('rel', 'noopener noreferrer');
  }
});

// Helper function to sanitize HTML content from rich text editors
function sanitizeRichTextContent(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'ol', 'ul', 'li', 'a'],
    ALLOWED_ATTR: ['href', 'target', 'rel']
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'));
    }
  },
});

// Initialize Square client
const squareAccessToken = process.env.SQUARE_ACCESS_TOKEN;
const squareEnvironment = process.env.SQUARE_ENVIRONMENT === 'production' 
  ? SquareEnvironment.Production 
  : SquareEnvironment.Sandbox;

console.log('[Square] Initializing with environment:', process.env.SQUARE_ENVIRONMENT || 'sandbox (default)');
console.log('[Square] Access token present:', !!squareAccessToken);
console.log('[Square] Access token starts with:', squareAccessToken?.substring(0, 20) + '...');

const squareClient = squareAccessToken
  ? new SquareClient({
      token: squareAccessToken,
      environment: squareEnvironment,
    })
  : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize auth
  await setupAuth(app);

  // Seed products on startup
  await storage.seedProducts();


  // Admin Category Management (Protected)
  app.get("/api/admin/categories", isAdmin, async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching categories: " + error.message });
    }
  });

  app.post("/api/admin/categories", isAdmin, async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.json(category);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid category data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating category: " + error.message });
    }
  });

  app.put("/api/admin/categories/:id", isAdmin, async (req, res) => {
    try {
      const categoryData = insertCategorySchema.partial().parse(req.body);
      const category = await storage.updateCategory(req.params.id, categoryData);
      res.json(category);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid category data", errors: error.errors });
      }
      if (error.message === "Category not found") {
        return res.status(404).json({ message: "Category not found" });
      }
      res.status(500).json({ message: "Error updating category: " + error.message });
    }
  });

  app.delete("/api/admin/categories/:id", isAdmin, async (req, res) => {
    try {
      await storage.deleteCategory(req.params.id);
      res.json({ message: "Category deleted successfully" });
    } catch (error: any) {
      if (error.message === "Category not found") {
        return res.status(404).json({ message: "Category not found" });
      }
      res.status(500).json({ message: "Error deleting category: " + error.message });
    }
  });

  // Image Upload (Protected)
  app.post("/api/admin/upload-image", isAdmin, (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ message: "File size exceeds 10MB limit" });
          }
          return res.status(400).json({ message: `Upload error: ${err.message}` });
        }
        return res.status(400).json({ message: err.message || "File upload failed" });
      }
      next();
    });
  }, async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      const apiKey = process.env.IMGBB_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ message: "ImgBB API key not configured" });
      }

      const base64Image = req.file.buffer.toString('base64');
      
      const formData = new URLSearchParams();
      formData.append('key', apiKey);
      formData.append('image', base64Image);

      const response = await fetch('https://api.imgbb.com/1/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        const errorMsg = data.error?.message || "Failed to upload image to ImgBB";
        console.error("ImgBB upload error:", data);
        return res.status(500).json({ message: errorMsg });
      }

      res.json({ url: data.data.url });
    } catch (error: any) {
      console.error("Image upload error:", error);
      res.status(500).json({ message: error.message || "Failed to upload image" });
    }
  });

  // Site Settings endpoints
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSiteSettings();
      res.json(settings);
    } catch (error: any) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Error fetching settings: " + error.message });
    }
  });

  app.put("/api/admin/settings", isAdmin, async (req, res) => {
    try {
      const settingsData = insertSiteSettingsSchema.partial().parse(req.body);
      
      // Sanitize HTML content from rich text editors
      if (settingsData.aboutStoryContent) {
        settingsData.aboutStoryContent = sanitizeRichTextContent(settingsData.aboutStoryContent);
      }
      if (settingsData.aboutCraftsmanshipContent) {
        settingsData.aboutCraftsmanshipContent = sanitizeRichTextContent(settingsData.aboutCraftsmanshipContent);
      }
      if (settingsData.aboutEthicalContent) {
        settingsData.aboutEthicalContent = sanitizeRichTextContent(settingsData.aboutEthicalContent);
      }
      
      const settings = await storage.updateSiteSettings(settingsData);
      res.json(settings);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid settings data", errors: error.errors });
      }
      res.status(500).json({ message: "Error updating settings: " + error.message });
    }
  });

  // Admin Product Management (Protected)
  app.post("/api/admin/products", isAdmin, async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      // Sanitize HTML content from rich text editor
      if (productData.description) {
        productData.description = sanitizeRichTextContent(productData.description);
      }
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating product: " + error.message });
    }
  });

  app.put("/api/admin/products/:id", isAdmin, async (req, res) => {
    try {
      const productData = insertProductSchema.partial().parse(req.body);
      // Sanitize HTML content from rich text editor
      if (productData.description) {
        productData.description = sanitizeRichTextContent(productData.description);
      }
      const product = await storage.updateProduct(req.params.id, productData);
      res.json(product);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      if (error.message === "Product not found") {
        return res.status(404).json({ message: "Product not found" });
      }
      res.status(500).json({ message: "Error updating product: " + error.message });
    }
  });

  app.delete("/api/admin/products/:id", isAdmin, async (req, res) => {
    try {
      await storage.deleteProduct(req.params.id);
      res.json({ message: "Product deleted successfully" });
    } catch (error: any) {
      if (error.message === "Product not found") {
        return res.status(404).json({ message: "Product not found" });
      }
      res.status(500).json({ message: "Error deleting product: " + error.message });
    }
  });

  // Get all categories (Public)
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching categories: " + error.message });
    }
  });

  // Get all products with filtering and pagination (Public)
  app.get("/api/products", async (req, res) => {
    try {
      const {
        category,
        color,
        search,
        minPrice,
        maxPrice,
        sort,
        page = '1',
        limit = '12'
      } = req.query;

      const filters = {
        category: category as string | undefined,
        color: color as string | undefined,
        search: search as string | undefined,
        minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
        sort: sort === 'newest' ? 'newest' as const : undefined,
      };

      const pagination = {
        page: parseInt(page as string, 10),
        limit: parseInt(limit as string, 10),
      };

      const result = await storage.getProducts(filters, pagination);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching products: " + error.message });
    }
  });

  // Get single product by slug
  app.get("/api/products/slug/:slug", async (req, res) => {
    try {
      const product = await storage.getProductBySlug(req.params.slug);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching product: " + error.message });
    }
  });

  // Get single product by ID
  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching product: " + error.message });
    }
  });

  // Get Square application ID and location ID for frontend
  app.get("/api/square/config", async (req, res) => {
    const appId = process.env.SQUARE_APPLICATION_ID;
    let locationId = process.env.SQUARE_LOCATION_ID;
    const environment = process.env.SQUARE_ENVIRONMENT || 'sandbox';
    
    if (!appId) {
      return res.status(500).json({ 
        message: "Square is not configured. Please set SQUARE_APPLICATION_ID." 
      });
    }
    
    // If location ID not provided, try to fetch it from Square API
    if (!locationId && squareClient) {
      try {
        const locationsResponse = await squareClient.locations.list();
        if (locationsResponse.locations && locationsResponse.locations.length > 0) {
          locationId = locationsResponse.locations[0].id;
        }
      } catch (error) {
        console.error("Failed to fetch Square locations:", error);
      }
    }
    
    if (!locationId) {
      return res.status(500).json({ 
        message: "Square location not found. Please set SQUARE_LOCATION_ID or ensure your Square account has a location." 
      });
    }
    
    res.json({ appId, locationId, environment });
  });

  // Process Square payment
  app.post("/api/square/process-payment", async (req, res) => {
    try {
      if (!squareClient) {
        return res.status(500).json({ 
          success: false,
          message: "Square is not configured. Please set SQUARE_ACCESS_TOKEN." 
        });
      }

      const { sourceId, items, verificationToken } = req.body;
      
      if (!sourceId) {
        return res.status(400).json({ success: false, message: "Payment source ID is required" });
      }
      
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: "Cart items are required" });
      }

      // SECURITY: Calculate total server-side from actual product prices
      let totalCents = 0;
      for (const item of items) {
        if (!item.productId || !item.quantity || item.quantity <= 0) {
          return res.status(400).json({ success: false, message: "Invalid cart item" });
        }
        
        const product = await storage.getProduct(item.productId);
        if (!product) {
          return res.status(400).json({ success: false, message: `Product not found: ${item.productId}` });
        }
        
        // Convert price to cents (product.price is stored as decimal string)
        const priceCents = Math.round(parseFloat(product.price) * 100);
        totalCents += priceCents * item.quantity;
      }
      
      if (totalCents <= 0) {
        return res.status(400).json({ success: false, message: "Invalid order total" });
      }

      // Always fetch location from Square API to ensure it matches the access token's environment
      let locationId: string | undefined;
      try {
        const locationsResponse = await squareClient.locations.list();
        console.log('[Square] Fetched locations:', locationsResponse.locations?.map(l => ({ id: l.id, name: l.name })));
        if (locationsResponse.locations && locationsResponse.locations.length > 0) {
          locationId = locationsResponse.locations[0].id;
          console.log('[Square] Using location ID:', locationId);
        }
      } catch (error) {
        console.error("[Square] Failed to fetch locations:", error);
      }
      
      if (!locationId) {
        return res.status(500).json({ success: false, message: "Could not fetch Square location. Please check your access token." });
      }

      // Create payment with Square using server-calculated amount
      const payment = await squareClient.payments.create({
        sourceId, // Payment token from frontend
        idempotencyKey: uuidv4(), // Unique key for each payment
        amountMoney: {
          amount: BigInt(totalCents), // Amount in cents, calculated server-side
          currency: "USD",
        },
        locationId,
        autocomplete: true, // Auto-complete payment immediately
        verificationToken, // For SCA/3DS verification if provided
      });

      // Handle BigInt serialization for JSON response
      const serializedPayment = JSON.parse(
        JSON.stringify(payment, (key, value) =>
          typeof value === 'bigint' ? Number(value) : value
        )
      );

      res.json({ 
        success: true, 
        paymentId: serializedPayment?.id,
        totalCents, // Return the server-calculated total for order creation
        payment: serializedPayment 
      });
    } catch (error: any) {
      console.error('Square payment error:', error);
      const errorMessage = error.result?.errors?.[0]?.detail || error.message;
      res.status(500).json({ 
        success: false,
        message: "Payment failed: " + errorMessage 
      });
    }
  });

  // Create order
  app.post("/api/orders", async (req: any, res) => {
    try {
      // Get user ID if authenticated
      const userId = req.user?.id || null;
      
      // Validate order data
      const orderData = insertOrderSchema.parse({
        userId,
        customerName: req.body.customerName,
        customerEmail: req.body.customerEmail,
        customerPhone: req.body.customerPhone,
        shippingAddress: req.body.shippingAddress,
        city: req.body.city,
        state: req.body.state,
        zipCode: req.body.zipCode,
        total: req.body.total,
        paymentId: req.body.paymentId, // Square payment ID
      });

      // Create the order
      const order = await storage.createOrder(orderData);

      // Create order items
      if (req.body.items && Array.isArray(req.body.items)) {
        for (const item of req.body.items) {
          const orderItemData = insertOrderItemSchema.parse({
            orderId: order.id,
            productId: item.productId,
            productName: item.productName,
            productPrice: item.productPrice,
            selectedColor: item.selectedColor || null,
            quantity: item.quantity,
          });
          await storage.createOrderItem(orderItemData);
        }
      }

      res.json(order);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid order data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating order: " + error.message });
    }
  });

  // Get order by ID
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching order: " + error.message });
    }
  });

  // Get order items
  app.get("/api/orders/:id/items", async (req, res) => {
    try {
      const orderItems = await storage.getOrderItems(req.params.id);
      res.json(orderItems);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching order items: " + error.message });
    }
  });

  // Get user orders (Protected)
  app.get("/api/user/orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const orders = await storage.getOrdersByUserId(userId);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching orders: " + error.message });
    }
  });

  // Custom Order Routes
  
  // Public: Submit a custom order request (no authentication required)
  app.post("/api/custom-orders", async (req: any, res) => {
    try {
      const validatedData = insertCustomOrderSchema.parse(req.body);
      
      // Sanitize the description HTML
      const sanitizedDescription = sanitizeRichTextContent(validatedData.description);
      
      // If user is authenticated, attach their ID
      const customOrderData = {
        ...validatedData,
        description: sanitizedDescription,
        userId: req.user?.id || null,
      };
      
      const customOrder = await storage.createCustomOrder(customOrderData);
      res.status(201).json(customOrder);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid custom order data", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating custom order: " + error.message });
    }
  });

  // Public: Upload images for custom order (using ImgBB)
  app.post("/api/custom-orders/upload-image", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      const imgbbApiKey = process.env.IMGBB_API_KEY;
      if (!imgbbApiKey) {
        return res.status(500).json({ message: "Image hosting not configured" });
      }

      const base64Image = req.file.buffer.toString('base64');

      const formData = new URLSearchParams();
      formData.append('key', imgbbApiKey);
      formData.append('image', base64Image);

      const response = await fetch('https://api.imgbb.com/1/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!result.success) {
        return res.status(500).json({ message: "Failed to upload image to hosting service" });
      }

      res.json({ url: result.data.url });
    } catch (error: any) {
      res.status(500).json({ message: "Error uploading image: " + error.message });
    }
  });

  // Admin: Get all custom orders
  app.get("/api/admin/custom-orders", isAdmin, async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const customOrders = await storage.getCustomOrders(status);
      res.json(customOrders);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching custom orders: " + error.message });
    }
  });

  // Admin: Get a single custom order
  app.get("/api/admin/custom-orders/:id", isAdmin, async (req, res) => {
    try {
      const customOrder = await storage.getCustomOrder(req.params.id);
      if (!customOrder) {
        return res.status(404).json({ message: "Custom order not found" });
      }
      res.json(customOrder);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching custom order: " + error.message });
    }
  });

  // Admin: Update custom order status
  app.patch("/api/admin/custom-orders/:id", isAdmin, async (req, res) => {
    try {
      const validatedData = updateCustomOrderStatusSchema.parse(req.body);
      const customOrder = await storage.updateCustomOrderStatus(req.params.id, validatedData);
      res.json(customOrder);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid update data", errors: error.errors });
      }
      res.status(500).json({ message: "Error updating custom order: " + error.message });
    }
  });

  // Contact messages routes
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(validatedData);
      res.status(201).json({ success: true, message: "Your message has been sent. We'll get back to you soon!" });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid form data", errors: error.errors });
      }
      res.status(500).json({ message: "Error sending message: " + error.message });
    }
  });

  // Admin: Get all contact messages
  app.get("/api/admin/contact-messages", isAdmin, async (req, res) => {
    try {
      const messages = await storage.getContactMessages();
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching contact messages: " + error.message });
    }
  });

  // Admin: Mark contact message as read
  app.patch("/api/admin/contact-messages/:id/read", isAdmin, async (req, res) => {
    try {
      const message = await storage.markContactMessageRead(req.params.id);
      res.json(message);
    } catch (error: any) {
      res.status(500).json({ message: "Error updating message: " + error.message });
    }
  });

  // Admin: Delete contact message
  app.delete("/api/admin/contact-messages/:id", isAdmin, async (req, res) => {
    try {
      await storage.deleteContactMessage(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting message: " + error.message });
    }
  });

  // Admin: Get all users with filtering and pagination
  app.get("/api/admin/users", isAdmin, async (req, res) => {
    try {
      const { search, admin, page, limit } = req.query;
      
      // Validate admin filter
      const adminStatus = admin as string | undefined;
      if (adminStatus && !['all', '0', '1'].includes(adminStatus)) {
        return res.status(400).json({ message: "Invalid admin filter. Must be 'all', '0', or '1'." });
      }
      
      // Validate pagination params
      const pageNum = page ? parseInt(page as string) : 1;
      const limitNum = limit ? parseInt(limit as string) : 10;
      
      if (isNaN(pageNum) || pageNum < 1) {
        return res.status(400).json({ message: "Invalid page number." });
      }
      if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
        return res.status(400).json({ message: "Invalid limit. Must be between 1 and 100." });
      }
      
      const result = await storage.getUsers(
        { search: search as string | undefined, adminStatus: (adminStatus || 'all') as 'all' | '0' | '1' },
        { page: pageNum, limit: limitNum }
      );
      
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching users: " + error.message });
    }
  });

  // Admin: Update user admin status
  app.patch("/api/admin/users/:id/admin", isAdmin, async (req: any, res) => {
    try {
      const { isAdmin: newAdminStatus } = req.body;
      
      // Validate that isAdmin is strictly 0 or 1
      if (newAdminStatus !== 0 && newAdminStatus !== 1) {
        return res.status(400).json({ message: "Invalid admin status value. Must be 0 or 1." });
      }
      
      // Prevent admin from removing their own admin status
      if (req.params.id === req.user.id && newAdminStatus === 0) {
        return res.status(400).json({ message: "You cannot remove your own admin privileges" });
      }
      
      const user = await storage.updateUserAdmin(req.params.id, newAdminStatus);
      const { passwordHash, ...safeUser } = user;
      res.json(safeUser);
    } catch (error: any) {
      res.status(500).json({ message: "Error updating user: " + error.message });
    }
  });

  // Admin: Delete user
  app.delete("/api/admin/users/:id", isAdmin, async (req: any, res) => {
    try {
      // Prevent admin from deleting themselves
      if (req.params.id === req.user.id) {
        return res.status(400).json({ message: "You cannot delete your own account" });
      }
      
      await storage.deleteUser(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting user: " + error.message });
    }
  });

  // Color Variants Routes
  
  // Public: Get all color variants
  app.get("/api/color-variants", async (req, res) => {
    try {
      const variants = await storage.getColorVariants();
      res.json(variants);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching color variants: " + error.message });
    }
  });

  // Admin: Get all color variants
  app.get("/api/admin/color-variants", isAdmin, async (req, res) => {
    try {
      const variants = await storage.getColorVariants();
      res.json(variants);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching color variants: " + error.message });
    }
  });

  // Admin: Create color variant
  app.post("/api/admin/color-variants", isAdmin, async (req, res) => {
    try {
      const variantData = insertColorVariantSchema.parse(req.body);
      const variant = await storage.createColorVariant(variantData);
      res.status(201).json(variant);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid color variant data", errors: error.errors });
      }
      if (error.message?.includes('duplicate')) {
        return res.status(400).json({ message: "A color with this name or slug already exists" });
      }
      res.status(500).json({ message: "Error creating color variant: " + error.message });
    }
  });

  // Admin: Update color variant
  app.put("/api/admin/color-variants/:id", isAdmin, async (req, res) => {
    try {
      const variantData = insertColorVariantSchema.partial().parse(req.body);
      const variant = await storage.updateColorVariant(req.params.id, variantData);
      res.json(variant);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid color variant data", errors: error.errors });
      }
      if (error.message === "Color variant not found") {
        return res.status(404).json({ message: "Color variant not found" });
      }
      if (error.message?.includes('duplicate')) {
        return res.status(400).json({ message: "A color with this name or slug already exists" });
      }
      res.status(500).json({ message: "Error updating color variant: " + error.message });
    }
  });

  // Admin: Delete color variant
  app.delete("/api/admin/color-variants/:id", isAdmin, async (req, res) => {
    try {
      // Get the variant first to check if it's in use
      const variant = await storage.getColorVariant(req.params.id);
      if (!variant) {
        return res.status(404).json({ message: "Color variant not found" });
      }
      
      // Check if any products are using this color
      const inUse = await storage.isColorVariantInUse(variant.slug);
      if (inUse) {
        return res.status(400).json({ message: "Cannot delete this color. It is currently assigned to one or more products." });
      }
      
      await storage.deleteColorVariant(req.params.id);
      res.json({ success: true, message: "Color variant deleted successfully" });
    } catch (error: any) {
      if (error.message === "Color variant not found") {
        return res.status(404).json({ message: "Color variant not found" });
      }
      res.status(500).json({ message: "Error deleting color variant: " + error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
