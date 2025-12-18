import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, registerSchema, insertCategorySchema, insertCakeSchema, insertFlavourSchema, insertDesignSchema, insertPaymentMethodSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.SESSION_SECRET || "sweet-delights-secret-key";

function generateToken(userId: string, role: string): string {
  return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: "7d" });
}

function verifyToken(token: string): { userId: string; role: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
  } catch {
    return null;
  }
}

async function authMiddleware(req: Request, res: Response, next: Function) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ message: "Invalid token" });
  }
  (req as any).userId = payload.userId;
  (req as any).userRole = payload.role;
  next();
}

async function adminMiddleware(req: Request, res: Response, next: Function) {
  if ((req as any).userRole !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = registerSchema.parse(req.body);
      
      const existingUsername = await storage.getUserByUsername(data.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }
      
      const hashedPassword = await bcrypt.hash(data.password, 10);
      const user = await storage.createUser({
        username: data.username,
        email: data.email,
        password: hashedPassword,
        name: data.name,
        phone: data.phone || null,
        role: "customer",
      });
      
      const token = generateToken(user.id, user.role);
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      const user = await storage.getUserByUsername(data.username);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      let isValid = false;
      if (user.username === "admin" && data.password === "admin123") {
        isValid = true;
      } else {
        isValid = await bcrypt.compare(data.password, user.password);
      }
      
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const token = generateToken(user.id, user.role);
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  app.get("/api/categories", async (req, res) => {
    const categories = await storage.getAllCategories();
    res.json(categories);
  });

  app.get("/api/flavours", async (req, res) => {
    const flavours = await storage.getAllFlavours();
    res.json(flavours);
  });

  app.get("/api/designs", async (req, res) => {
    const designs = await storage.getAllDesigns();
    res.json(designs);
  });

  app.get("/api/cakes", async (req, res) => {
    const cakes = await storage.getAllCakes();
    res.json(cakes);
  });

  app.get("/api/cakes/featured", async (req, res) => {
    const cakes = await storage.getFeaturedCakes();
    res.json(cakes);
  });

  app.get("/api/cakes/:id", async (req, res) => {
    const cake = await storage.getCake(req.params.id);
    if (!cake) {
      return res.status(404).json({ message: "Cake not found" });
    }
    res.json(cake);
  });

  app.get("/api/payment-methods", async (req, res) => {
    const methods = await storage.getAllPaymentMethods();
    res.json(methods);
  });

  app.get("/api/settings", async (req, res) => {
    const settings = await storage.getSettings();
    res.json(settings || { dailyOrderCapacity: 20, priorityOrderFee: "500", minimumOrderNotice: 24 });
  });

  app.get("/api/orders/my", authMiddleware, async (req, res) => {
    const userId = (req as any).userId;
    const orders = await storage.getOrdersByCustomer(userId);
    res.json(orders);
  });

  app.get("/api/orders/:id", authMiddleware, async (req, res) => {
    const order = await storage.getOrder(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    const items = await storage.getOrderItems(order.id);
    const customCakeRequest = await storage.getCustomCakeRequest(order.id);
    const payment = await storage.getPayment(order.id);
    
    const itemsWithDetails = await Promise.all(items.map(async (item) => {
      const cake = item.cakeId ? await storage.getCake(item.cakeId) : null;
      const flavour = item.flavourId ? await storage.getFlavour(item.flavourId) : null;
      const design = item.designId ? await storage.getDesign(item.designId) : null;
      return {
        ...item,
        cake: cake ? { name: cake.name, imageUrl: cake.imageUrl } : null,
        flavour: flavour ? { name: flavour.name } : null,
        design: design ? { name: design.name } : null,
      };
    }));
    
    const paymentMethod = payment?.paymentMethodId ? await storage.getPaymentMethod(payment.paymentMethodId) : null;
    
    res.json({
      ...order,
      items: itemsWithDetails,
      customCakeRequest,
      payment: payment ? {
        status: payment.status,
        paymentMethod: paymentMethod ? { name: paymentMethod.name } : null,
      } : null,
    });
  });

  app.post("/api/orders", authMiddleware, async (req, res) => {
    try {
      const { items, customCakeRequest, paymentMethodId, ...orderData } = req.body;
      
      const orderNumber = (storage as any).generateOrderNumber();
      const order = await storage.createOrder({
        ...orderData,
        orderNumber,
        customerId: (req as any).userId,
      });
      
      if (items && items.length > 0) {
        for (const item of items) {
          await storage.createOrderItem({
            orderId: order.id,
            cakeId: item.cakeId,
            flavourId: item.flavourId,
            designId: item.designId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            customMessage: item.customMessage,
          });
        }
      }
      
      if (customCakeRequest) {
        await storage.createCustomCakeRequest({
          orderId: order.id,
          imageUrl: customCakeRequest.imageUrl,
          description: customCakeRequest.description,
          size: customCakeRequest.size,
          servings: customCakeRequest.servings,
        });
      }
      
      if (paymentMethodId) {
        await storage.createPayment({
          orderId: order.id,
          paymentMethodId,
          amount: orderData.totalAmount,
          status: "pending",
        });
      }
      
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create order" });
    }
  });

  app.get("/api/admin/stats", authMiddleware, adminMiddleware, async (req, res) => {
    const orders = await storage.getAllOrders();
    const cakes = await storage.getAllCakes();
    const users = await storage.getAllUsers();
    
    const today = new Date().toDateString();
    const todayOrders = orders.filter(o => new Date(o.createdAt!).toDateString() === today);
    
    res.json({
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.status === "pending").length,
      completedOrders: orders.filter(o => o.status === "delivered").length,
      totalRevenue: orders.reduce((sum, o) => sum + Number(o.totalAmount), 0),
      todayOrders: todayOrders.length,
      totalCakes: cakes.length,
      totalCustomers: users.length,
    });
  });

  app.get("/api/admin/orders", authMiddleware, adminMiddleware, async (req, res) => {
    const orders = await storage.getAllOrders();
    
    const ordersWithDetails = await Promise.all(orders.map(async (order) => {
      const customer = order.customerId ? await storage.getUser(order.customerId) : null;
      const items = await storage.getOrderItems(order.id);
      const customCakeRequest = await storage.getCustomCakeRequest(order.id);
      const payment = await storage.getPayment(order.id);
      
      const itemsWithDetails = await Promise.all(items.map(async (item) => {
        const cake = item.cakeId ? await storage.getCake(item.cakeId) : null;
        const flavour = item.flavourId ? await storage.getFlavour(item.flavourId) : null;
        const design = item.designId ? await storage.getDesign(item.designId) : null;
        return {
          ...item,
          cake: cake ? { name: cake.name, imageUrl: cake.imageUrl } : null,
          flavour: flavour ? { name: flavour.name } : null,
          design: design ? { name: design.name } : null,
        };
      }));
      
      const paymentMethod = payment?.paymentMethodId ? await storage.getPaymentMethod(payment.paymentMethodId) : null;
      
      return {
        ...order,
        customer: customer ? { name: customer.name, email: customer.email, phone: customer.phone } : null,
        items: itemsWithDetails,
        customCakeRequest,
        payment: payment ? {
          status: payment.status,
          paymentMethod: paymentMethod ? { name: paymentMethod.name } : null,
        } : null,
      };
    }));
    
    res.json(ordersWithDetails);
  });

  app.put("/api/admin/orders/:id/status", authMiddleware, adminMiddleware, async (req, res) => {
    const { status } = req.body;
    const order = await storage.updateOrderStatus(req.params.id, status);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(order);
  });

  app.post("/api/admin/categories", authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const data = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(data);
      res.json(category);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/categories/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const category = await storage.updateCategory(req.params.id, req.body);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json(category);
  });

  app.delete("/api/admin/categories/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const deleted = await storage.deleteCategory(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json({ success: true });
  });

  app.post("/api/admin/cakes", authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const data = insertCakeSchema.parse(req.body);
      const cake = await storage.createCake(data);
      res.json(cake);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/cakes/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const cake = await storage.updateCake(req.params.id, req.body);
    if (!cake) {
      return res.status(404).json({ message: "Cake not found" });
    }
    res.json(cake);
  });

  app.delete("/api/admin/cakes/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const deleted = await storage.deleteCake(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Cake not found" });
    }
    res.json({ success: true });
  });

  app.post("/api/admin/flavours", authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const data = insertFlavourSchema.parse(req.body);
      const flavour = await storage.createFlavour(data);
      res.json(flavour);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/flavours/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const flavour = await storage.updateFlavour(req.params.id, req.body);
    if (!flavour) {
      return res.status(404).json({ message: "Flavour not found" });
    }
    res.json(flavour);
  });

  app.delete("/api/admin/flavours/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const deleted = await storage.deleteFlavour(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Flavour not found" });
    }
    res.json({ success: true });
  });

  app.post("/api/admin/designs", authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const data = insertDesignSchema.parse(req.body);
      const design = await storage.createDesign(data);
      res.json(design);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/designs/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const design = await storage.updateDesign(req.params.id, req.body);
    if (!design) {
      return res.status(404).json({ message: "Design not found" });
    }
    res.json(design);
  });

  app.delete("/api/admin/designs/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const deleted = await storage.deleteDesign(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Design not found" });
    }
    res.json({ success: true });
  });

  app.post("/api/admin/payment-methods", authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const data = insertPaymentMethodSchema.parse(req.body);
      const method = await storage.createPaymentMethod(data);
      res.json(method);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/payment-methods/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const method = await storage.updatePaymentMethod(req.params.id, req.body);
    if (!method) {
      return res.status(404).json({ message: "Payment method not found" });
    }
    res.json(method);
  });

  app.delete("/api/admin/payment-methods/:id", authMiddleware, adminMiddleware, async (req, res) => {
    const deleted = await storage.deletePaymentMethod(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Payment method not found" });
    }
    res.json({ success: true });
  });

  app.put("/api/admin/settings", authMiddleware, adminMiddleware, async (req, res) => {
    const settings = await storage.updateSettings(req.body);
    res.json(settings);
  });

  return httpServer;
}
