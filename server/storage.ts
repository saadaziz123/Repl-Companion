import {
  type User, type InsertUser,
  type Category, type InsertCategory,
  type Flavour, type InsertFlavour,
  type Design, type InsertDesign,
  type Cake, type InsertCake,
  type PaymentMethod, type InsertPaymentMethod,
  type SystemSettings, type InsertSystemSettings,
  type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem,
  type CustomCakeRequest, type InsertCustomCakeRequest,
  type Payment, type InsertPayment,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;

  getAllCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  getAllFlavours(): Promise<Flavour[]>;
  getFlavour(id: string): Promise<Flavour | undefined>;
  createFlavour(flavour: InsertFlavour): Promise<Flavour>;
  updateFlavour(id: string, flavour: Partial<InsertFlavour>): Promise<Flavour | undefined>;
  deleteFlavour(id: string): Promise<boolean>;

  getAllDesigns(): Promise<Design[]>;
  getDesign(id: string): Promise<Design | undefined>;
  createDesign(design: InsertDesign): Promise<Design>;
  updateDesign(id: string, design: Partial<InsertDesign>): Promise<Design | undefined>;
  deleteDesign(id: string): Promise<boolean>;

  getAllCakes(): Promise<Cake[]>;
  getCake(id: string): Promise<Cake | undefined>;
  getFeaturedCakes(): Promise<Cake[]>;
  createCake(cake: InsertCake): Promise<Cake>;
  updateCake(id: string, cake: Partial<InsertCake>): Promise<Cake | undefined>;
  deleteCake(id: string): Promise<boolean>;

  getAllPaymentMethods(): Promise<PaymentMethod[]>;
  getPaymentMethod(id: string): Promise<PaymentMethod | undefined>;
  createPaymentMethod(method: InsertPaymentMethod): Promise<PaymentMethod>;
  updatePaymentMethod(id: string, method: Partial<InsertPaymentMethod>): Promise<PaymentMethod | undefined>;
  deletePaymentMethod(id: string): Promise<boolean>;

  getSettings(): Promise<SystemSettings | undefined>;
  updateSettings(settings: Partial<InsertSystemSettings>): Promise<SystemSettings>;

  getAllOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByCustomer(customerId: string): Promise<Order[]>;
  createOrder(order: InsertOrder & { orderNumber: string }): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;

  getOrderItems(orderId: string): Promise<OrderItem[]>;
  createOrderItem(item: InsertOrderItem): Promise<OrderItem>;

  getCustomCakeRequest(orderId: string): Promise<CustomCakeRequest | undefined>;
  createCustomCakeRequest(request: InsertCustomCakeRequest): Promise<CustomCakeRequest>;

  getPayment(orderId: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private categories: Map<string, Category>;
  private flavours: Map<string, Flavour>;
  private designs: Map<string, Design>;
  private cakes: Map<string, Cake>;
  private paymentMethods: Map<string, PaymentMethod>;
  private settings: SystemSettings | undefined;
  private orders: Map<string, Order>;
  private orderItems: Map<string, OrderItem>;
  private customCakeRequests: Map<string, CustomCakeRequest>;
  private payments: Map<string, Payment>;
  private orderCounter: number;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.flavours = new Map();
    this.designs = new Map();
    this.cakes = new Map();
    this.paymentMethods = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.customCakeRequests = new Map();
    this.payments = new Map();
    this.orderCounter = 1000;

    this.seedData();
  }

  private async seedData() {
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      password: "$2b$10$rGCnBjLPzS3rXgPvjVgxXOS0XB7yZ3c8kMgLh8dFGf5z5z5z5z5z5",
      email: "admin@sweetdelights.pk",
      phone: "+92 300 1234567",
      role: "admin",
      name: "Admin User",
    };
    this.users.set(adminUser.id, adminUser);

    this.settings = {
      id: randomUUID(),
      dailyOrderCapacity: 20,
      priorityOrderFee: "500",
      minimumOrderNotice: 24,
    };

    const categories: InsertCategory[] = [
      { name: "Birthday Cakes", description: "Perfect cakes for birthday celebrations", isActive: true },
      { name: "Wedding Cakes", description: "Elegant tiered cakes for your special day", isActive: true },
      { name: "Custom Cakes", description: "Personalized designs for any occasion", isActive: true },
    ];
    for (const cat of categories) {
      await this.createCategory(cat);
    }

    const flavours: InsertFlavour[] = [
      { name: "Vanilla", description: "Classic vanilla flavor", priceModifier: "0", isActive: true },
      { name: "Chocolate", description: "Rich chocolate flavor", priceModifier: "100", isActive: true },
      { name: "Red Velvet", description: "Luxurious red velvet", priceModifier: "200", isActive: true },
      { name: "Strawberry", description: "Fresh strawberry flavor", priceModifier: "150", isActive: true },
    ];
    for (const flav of flavours) {
      await this.createFlavour(flav);
    }

    const designs: InsertDesign[] = [
      { name: "Classic", description: "Simple and elegant design", priceModifier: "0", isActive: true },
      { name: "Floral", description: "Beautiful flower decorations", priceModifier: "300", isActive: true },
      { name: "Modern", description: "Contemporary minimalist style", priceModifier: "250", isActive: true },
    ];
    for (const design of designs) {
      await this.createDesign(design);
    }

    const paymentMethods: InsertPaymentMethod[] = [
      { name: "JazzCash", type: "jazzcash", accountDetails: "0300-1234567", isActive: true },
      { name: "EasyPaisa", type: "easypaisa", accountDetails: "0345-9876543", isActive: true },
      { name: "Bank Transfer", type: "bank", accountDetails: "HBL 1234567890", isActive: true },
      { name: "Cash on Delivery", type: "cod", accountDetails: null, isActive: true },
    ];
    for (const method of paymentMethods) {
      await this.createPaymentMethod(method);
    }

    const allCategories = await this.getAllCategories();
    const birthdayCat = allCategories.find(c => c.name === "Birthday Cakes");
    const weddingCat = allCategories.find(c => c.name === "Wedding Cakes");

    const cakes: InsertCake[] = [
      { name: "Classic Birthday Cake", description: "A delicious vanilla cake perfect for birthday celebrations", basePrice: "2500", categoryId: birthdayCat?.id, isAvailable: true, isFeatured: true },
      { name: "Chocolate Delight", description: "Rich chocolate cake with chocolate ganache", basePrice: "3000", categoryId: birthdayCat?.id, isAvailable: true, isFeatured: true },
      { name: "Strawberry Dream", description: "Light and fluffy strawberry sponge cake", basePrice: "2800", categoryId: birthdayCat?.id, isAvailable: true, isFeatured: true },
      { name: "Elegant White Wedding", description: "Three-tier elegant white wedding cake", basePrice: "15000", categoryId: weddingCat?.id, isAvailable: true, isFeatured: true },
      { name: "Rose Garden Wedding", description: "Beautiful tiered cake with rose decorations", basePrice: "18000", categoryId: weddingCat?.id, isAvailable: true, isFeatured: false },
    ];
    for (const cake of cakes) {
      await this.createCake(cake);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values()).filter(u => u.role === "customer");
  }

  async getAllCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const newCategory: Category = { ...category, id, isActive: category.isActive ?? true };
    this.categories.set(id, newCategory);
    return newCategory;
  }

  async updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const existing = this.categories.get(id);
    if (!existing) return undefined;
    const updated: Category = { ...existing, ...category };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  async getAllFlavours(): Promise<Flavour[]> {
    return Array.from(this.flavours.values());
  }

  async getFlavour(id: string): Promise<Flavour | undefined> {
    return this.flavours.get(id);
  }

  async createFlavour(flavour: InsertFlavour): Promise<Flavour> {
    const id = randomUUID();
    const newFlavour: Flavour = { ...flavour, id, isActive: flavour.isActive ?? true, priceModifier: flavour.priceModifier ?? "0" };
    this.flavours.set(id, newFlavour);
    return newFlavour;
  }

  async updateFlavour(id: string, flavour: Partial<InsertFlavour>): Promise<Flavour | undefined> {
    const existing = this.flavours.get(id);
    if (!existing) return undefined;
    const updated: Flavour = { ...existing, ...flavour };
    this.flavours.set(id, updated);
    return updated;
  }

  async deleteFlavour(id: string): Promise<boolean> {
    return this.flavours.delete(id);
  }

  async getAllDesigns(): Promise<Design[]> {
    return Array.from(this.designs.values());
  }

  async getDesign(id: string): Promise<Design | undefined> {
    return this.designs.get(id);
  }

  async createDesign(design: InsertDesign): Promise<Design> {
    const id = randomUUID();
    const newDesign: Design = { ...design, id, isActive: design.isActive ?? true, priceModifier: design.priceModifier ?? "0" };
    this.designs.set(id, newDesign);
    return newDesign;
  }

  async updateDesign(id: string, design: Partial<InsertDesign>): Promise<Design | undefined> {
    const existing = this.designs.get(id);
    if (!existing) return undefined;
    const updated: Design = { ...existing, ...design };
    this.designs.set(id, updated);
    return updated;
  }

  async deleteDesign(id: string): Promise<boolean> {
    return this.designs.delete(id);
  }

  async getAllCakes(): Promise<Cake[]> {
    return Array.from(this.cakes.values());
  }

  async getCake(id: string): Promise<Cake | undefined> {
    return this.cakes.get(id);
  }

  async getFeaturedCakes(): Promise<Cake[]> {
    return Array.from(this.cakes.values()).filter(c => c.isFeatured && c.isAvailable);
  }

  async createCake(cake: InsertCake): Promise<Cake> {
    const id = randomUUID();
    const newCake: Cake = { ...cake, id, isAvailable: cake.isAvailable ?? true, isFeatured: cake.isFeatured ?? false };
    this.cakes.set(id, newCake);
    return newCake;
  }

  async updateCake(id: string, cake: Partial<InsertCake>): Promise<Cake | undefined> {
    const existing = this.cakes.get(id);
    if (!existing) return undefined;
    const updated: Cake = { ...existing, ...cake };
    this.cakes.set(id, updated);
    return updated;
  }

  async deleteCake(id: string): Promise<boolean> {
    return this.cakes.delete(id);
  }

  async getAllPaymentMethods(): Promise<PaymentMethod[]> {
    return Array.from(this.paymentMethods.values());
  }

  async getPaymentMethod(id: string): Promise<PaymentMethod | undefined> {
    return this.paymentMethods.get(id);
  }

  async createPaymentMethod(method: InsertPaymentMethod): Promise<PaymentMethod> {
    const id = randomUUID();
    const newMethod: PaymentMethod = { ...method, id, isActive: method.isActive ?? true };
    this.paymentMethods.set(id, newMethod);
    return newMethod;
  }

  async updatePaymentMethod(id: string, method: Partial<InsertPaymentMethod>): Promise<PaymentMethod | undefined> {
    const existing = this.paymentMethods.get(id);
    if (!existing) return undefined;
    const updated: PaymentMethod = { ...existing, ...method };
    this.paymentMethods.set(id, updated);
    return updated;
  }

  async deletePaymentMethod(id: string): Promise<boolean> {
    return this.paymentMethods.delete(id);
  }

  async getSettings(): Promise<SystemSettings | undefined> {
    return this.settings;
  }

  async updateSettings(settings: Partial<InsertSystemSettings>): Promise<SystemSettings> {
    if (!this.settings) {
      this.settings = {
        id: randomUUID(),
        dailyOrderCapacity: settings.dailyOrderCapacity ?? 20,
        priorityOrderFee: settings.priorityOrderFee ?? "500",
        minimumOrderNotice: settings.minimumOrderNotice ?? 24,
      };
    } else {
      this.settings = { ...this.settings, ...settings };
    }
    return this.settings;
  }

  async getAllOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getOrdersByCustomer(customerId: string): Promise<Order[]> {
    return Array.from(this.orders.values())
      .filter(order => order.customerId === customerId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createOrder(order: InsertOrder & { orderNumber: string }): Promise<Order> {
    const id = randomUUID();
    const newOrder: Order = {
      ...order,
      id,
      status: order.status ?? "pending",
      isPriority: order.isPriority ?? false,
      createdAt: new Date(),
    };
    this.orders.set(id, newOrder);
    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const existing = this.orders.get(id);
    if (!existing) return undefined;
    const updated: Order = { ...existing, status };
    this.orders.set(id, updated);
    return updated;
  }

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values()).filter(item => item.orderId === orderId);
  }

  async createOrderItem(item: InsertOrderItem): Promise<OrderItem> {
    const id = randomUUID();
    const newItem: OrderItem = { ...item, id, quantity: item.quantity ?? 1 };
    this.orderItems.set(id, newItem);
    return newItem;
  }

  async getCustomCakeRequest(orderId: string): Promise<CustomCakeRequest | undefined> {
    return Array.from(this.customCakeRequests.values()).find(req => req.orderId === orderId);
  }

  async createCustomCakeRequest(request: InsertCustomCakeRequest): Promise<CustomCakeRequest> {
    const id = randomUUID();
    const newRequest: CustomCakeRequest = { ...request, id, status: request.status ?? "pending" };
    this.customCakeRequests.set(id, newRequest);
    return newRequest;
  }

  async getPayment(orderId: string): Promise<Payment | undefined> {
    return Array.from(this.payments.values()).find(p => p.orderId === orderId);
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const newPayment: Payment = { ...payment, id, status: payment.status ?? "pending", createdAt: new Date() };
    this.payments.set(id, newPayment);
    return newPayment;
  }

  generateOrderNumber(): string {
    this.orderCounter++;
    return `SD${this.orderCounter}`;
  }
}

export const storage = new MemStorage();
