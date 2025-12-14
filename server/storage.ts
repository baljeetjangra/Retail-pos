import {
  type User,
  type InsertUser,
  type Store,
  type InsertStore,
  type Category,
  type InsertCategory,
  type Product,
  type InsertProduct,
  type Inventory,
  type InsertInventory,
  type Customer,
  type InsertCustomer,
  type Sale,
  type InsertSale,
  type SaleItem,
  type InsertSaleItem,
  type StockTransaction,
  type InsertStockTransaction,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getStores(): Promise<Store[]>;
  getStore(id: string): Promise<Store | undefined>;
  createStore(store: InsertStore): Promise<Store>;
  updateStore(id: string, store: Partial<InsertStore>): Promise<Store | undefined>;
  getCategories(storeId?: string): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;
  getProducts(storeId?: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductByBarcode(barcode: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  getInventory(storeId: string, productId?: string): Promise<Inventory[]>;
  updateInventory(productId: string, storeId: string, quantity: number): Promise<Inventory>;
  getCustomers(storeId?: string): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;
  getSales(storeId?: string, startDate?: Date, endDate?: Date): Promise<Sale[]>;
  getSale(id: string): Promise<Sale | undefined>;
  createSale(sale: InsertSale, items: InsertSaleItem[]): Promise<Sale>;
  getSaleItems(saleId: string): Promise<SaleItem[]>;
  getStockTransactions(productId?: string, storeId?: string): Promise<StockTransaction[]>;
  createStockTransaction(transaction: InsertStockTransaction): Promise<StockTransaction>;
  getLowStockProducts(storeId: string): Promise<(Product & { quantity: number })[]>;
  getDailySales(storeId: string, date: Date): Promise<{ total: number; count: number; tax: number }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private stores: Map<string, Store>;
  private categories: Map<string, Category>;
  private products: Map<string, Product>;
  private inventory: Map<string, Inventory>;
  private customers: Map<string, Customer>;
  private sales: Map<string, Sale>;
  private saleItems: Map<string, SaleItem>;
  private stockTransactions: Map<string, StockTransaction>;
  private invoiceCounter: number = 1;

  constructor() {
    this.users = new Map();
    this.stores = new Map();
    this.categories = new Map();
    this.products = new Map();
    this.inventory = new Map();
    this.customers = new Map();
    this.sales = new Map();
    this.saleItems = new Map();
    this.stockTransactions = new Map();
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const storeId = randomUUID();
    const store: Store = {
      id: storeId,
      name: "My Retail Store",
      address: "123 Main Street, Mumbai",
      phone: "+91 9876543210",
      gstin: "27AABCU9603R1ZM",
      createdAt: new Date(),
    };
    this.stores.set(storeId, store);

    const categories = [
      { name: "Groceries", id: randomUUID() },
      { name: "Electronics", id: randomUUID() },
      { name: "Clothing", id: randomUUID() },
      { name: "Personal Care", id: randomUUID() },
      { name: "Beverages", id: randomUUID() },
    ];

    categories.forEach((cat) => {
      const category: Category = {
        id: cat.id,
        name: cat.name,
        parentId: null,
        storeId,
        createdAt: new Date(),
      };
      this.categories.set(cat.id, category);
    });

    const sampleProducts = [
      { name: "Basmati Rice 5kg", sku: "GRO001", basePrice: "450", categoryIdx: 0, stock: 25 },
      { name: "Tata Salt 1kg", sku: "GRO002", basePrice: "28", categoryIdx: 0, stock: 50 },
      { name: "Fortune Oil 1L", sku: "GRO003", basePrice: "180", categoryIdx: 0, stock: 8 },
      { name: "Wireless Earbuds", sku: "ELE001", basePrice: "1299", categoryIdx: 1, stock: 15 },
      { name: "Power Bank 10000mAh", sku: "ELE002", basePrice: "899", categoryIdx: 1, stock: 5 },
      { name: "USB Cable Type-C", sku: "ELE003", basePrice: "199", categoryIdx: 1, stock: 30 },
      { name: "Cotton T-Shirt L", sku: "CLO001", basePrice: "499", categoryIdx: 2, stock: 20 },
      { name: "Denim Jeans 32", sku: "CLO002", basePrice: "1299", categoryIdx: 2, stock: 12 },
      { name: "Dove Soap 100g", sku: "PER001", basePrice: "55", categoryIdx: 3, stock: 40 },
      { name: "Colgate Toothpaste", sku: "PER002", basePrice: "120", categoryIdx: 3, stock: 35 },
      { name: "Coca Cola 750ml", sku: "BEV001", basePrice: "40", categoryIdx: 4, stock: 60 },
      { name: "Minute Maid 1L", sku: "BEV002", basePrice: "85", categoryIdx: 4, stock: 3 },
    ];

    sampleProducts.forEach((prod) => {
      const productId = randomUUID();
      const product: Product = {
        id: productId,
        name: prod.name,
        sku: prod.sku,
        barcode: `8901234${prod.sku.slice(-5)}`,
        description: null,
        categoryId: categories[prod.categoryIdx].id,
        basePrice: prod.basePrice,
        costPrice: null,
        taxRate: "18",
        hsnCode: null,
        unit: "pcs",
        imageUrl: null,
        variants: null,
        reorderLevel: 10,
        storeId,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.products.set(productId, product);

      const inv: Inventory = {
        id: randomUUID(),
        productId,
        storeId,
        quantity: prod.stock,
        batchNumber: null,
        expiryDate: null,
        updatedAt: new Date(),
      };
      this.inventory.set(inv.id, inv);
    });

    const sampleCustomers = [
      { name: "Rahul Sharma", phone: "+91 9876543211", email: "rahul@email.com" },
      { name: "Priya Patel", phone: "+91 9876543212", email: "priya@email.com" },
      { name: "Amit Kumar", phone: "+91 9876543213", email: null },
    ];

    sampleCustomers.forEach((cust) => {
      const customer: Customer = {
        id: randomUUID(),
        name: cust.name,
        phone: cust.phone,
        email: cust.email,
        address: null,
        gstin: null,
        loyaltyPoints: Math.floor(Math.random() * 500),
        notes: null,
        storeId,
        createdAt: new Date(),
      };
      this.customers.set(customer.id, customer);
    });

    const today = new Date();
    for (let i = 0; i < 10; i++) {
      const saleDate = new Date(today);
      saleDate.setDate(today.getDate() - Math.floor(Math.random() * 7));
      
      const subtotal = (Math.random() * 2000 + 100).toFixed(2);
      const taxAmount = (parseFloat(subtotal) * 0.18).toFixed(2);
      const totalAmount = (parseFloat(subtotal) + parseFloat(taxAmount)).toFixed(2);
      
      const sale: Sale = {
        id: randomUUID(),
        invoiceNumber: `INV-${String(this.invoiceCounter++).padStart(6, "0")}`,
        customerId: null,
        userId: null,
        storeId,
        subtotal,
        taxAmount,
        discountAmount: "0",
        totalAmount,
        paymentMethod: ["cash", "upi", "card"][Math.floor(Math.random() * 3)],
        paymentStatus: "completed",
        notes: null,
        createdAt: saleDate,
      };
      this.sales.set(sale.id, sale);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      name: insertUser.name || insertUser.username,
      role: insertUser.role || "cashier",
      storeId: insertUser.storeId || null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getStores(): Promise<Store[]> {
    return Array.from(this.stores.values());
  }

  async getStore(id: string): Promise<Store | undefined> {
    return this.stores.get(id);
  }

  async createStore(store: InsertStore): Promise<Store> {
    const id = randomUUID();
    const newStore: Store = {
      ...store,
      id,
      name: store.name,
      address: store.address || null,
      phone: store.phone || null,
      gstin: store.gstin || null,
      createdAt: new Date(),
    };
    this.stores.set(id, newStore);
    return newStore;
  }

  async updateStore(id: string, store: Partial<InsertStore>): Promise<Store | undefined> {
    const existing = this.stores.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...store };
    this.stores.set(id, updated);
    return updated;
  }

  async getCategories(storeId?: string): Promise<Category[]> {
    const all = Array.from(this.categories.values());
    return storeId ? all.filter((c) => c.storeId === storeId) : all;
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const newCategory: Category = {
      ...category,
      id,
      name: category.name,
      parentId: category.parentId || null,
      storeId: category.storeId || null,
      createdAt: new Date(),
    };
    this.categories.set(id, newCategory);
    return newCategory;
  }

  async updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const existing = this.categories.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...category };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  async getProducts(storeId?: string): Promise<Product[]> {
    const all = Array.from(this.products.values());
    return storeId ? all.filter((p) => p.storeId === storeId) : all;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductByBarcode(barcode: string): Promise<Product | undefined> {
    return Array.from(this.products.values()).find((p) => p.barcode === barcode);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const newProduct: Product = {
      id,
      name: product.name,
      sku: product.sku,
      barcode: product.barcode || null,
      description: product.description || null,
      categoryId: product.categoryId || null,
      basePrice: product.basePrice,
      costPrice: product.costPrice || null,
      taxRate: product.taxRate || "18",
      hsnCode: product.hsnCode || null,
      unit: product.unit || "pcs",
      imageUrl: product.imageUrl || null,
      variants: product.variants || null,
      reorderLevel: product.reorderLevel || 10,
      storeId: product.storeId || null,
      isActive: product.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.products.set(id, newProduct);
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const existing = this.products.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...product, updatedAt: new Date() };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  async getInventory(storeId: string, productId?: string): Promise<Inventory[]> {
    const all = Array.from(this.inventory.values()).filter((i) => i.storeId === storeId);
    return productId ? all.filter((i) => i.productId === productId) : all;
  }

  async updateInventory(productId: string, storeId: string, quantity: number): Promise<Inventory> {
    const existing = Array.from(this.inventory.values()).find(
      (i) => i.productId === productId && i.storeId === storeId
    );
    if (existing) {
      existing.quantity = quantity;
      existing.updatedAt = new Date();
      return existing;
    }
    const id = randomUUID();
    const newInv: Inventory = {
      id,
      productId,
      storeId,
      quantity,
      batchNumber: null,
      expiryDate: null,
      updatedAt: new Date(),
    };
    this.inventory.set(id, newInv);
    return newInv;
  }

  async getCustomers(storeId?: string): Promise<Customer[]> {
    const all = Array.from(this.customers.values());
    return storeId ? all.filter((c) => c.storeId === storeId) : all;
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const newCustomer: Customer = {
      id,
      name: customer.name,
      phone: customer.phone || null,
      email: customer.email || null,
      address: customer.address || null,
      gstin: customer.gstin || null,
      loyaltyPoints: customer.loyaltyPoints || 0,
      notes: customer.notes || null,
      storeId: customer.storeId || null,
      createdAt: new Date(),
    };
    this.customers.set(id, newCustomer);
    return newCustomer;
  }

  async updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const existing = this.customers.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...customer };
    this.customers.set(id, updated);
    return updated;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    return this.customers.delete(id);
  }

  async getSales(storeId?: string, startDate?: Date, endDate?: Date): Promise<Sale[]> {
    let all = Array.from(this.sales.values());
    if (storeId) all = all.filter((s) => s.storeId === storeId);
    if (startDate) all = all.filter((s) => s.createdAt && s.createdAt >= startDate);
    if (endDate) all = all.filter((s) => s.createdAt && s.createdAt <= endDate);
    return all.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getSale(id: string): Promise<Sale | undefined> {
    return this.sales.get(id);
  }

  async createSale(sale: InsertSale, items: InsertSaleItem[]): Promise<Sale> {
    const id = randomUUID();
    const invoiceNumber = `INV-${String(this.invoiceCounter++).padStart(6, "0")}`;
    const newSale: Sale = {
      id,
      invoiceNumber,
      customerId: sale.customerId || null,
      userId: sale.userId || null,
      storeId: sale.storeId || null,
      subtotal: sale.subtotal,
      taxAmount: sale.taxAmount,
      discountAmount: sale.discountAmount || "0",
      totalAmount: sale.totalAmount,
      paymentMethod: sale.paymentMethod,
      paymentStatus: sale.paymentStatus || "completed",
      notes: sale.notes || null,
      createdAt: new Date(),
    };
    this.sales.set(id, newSale);

    for (const item of items) {
      const itemId = randomUUID();
      const saleItem: SaleItem = {
        id: itemId,
        saleId: id,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxRate: item.taxRate,
        taxAmount: item.taxAmount,
        discount: item.discount || "0",
        totalPrice: item.totalPrice,
      };
      this.saleItems.set(itemId, saleItem);

      const inv = Array.from(this.inventory.values()).find(
        (i) => i.productId === item.productId && i.storeId === sale.storeId
      );
      if (inv) {
        inv.quantity -= item.quantity;
        inv.updatedAt = new Date();
      }
    }

    return newSale;
  }

  async getSaleItems(saleId: string): Promise<SaleItem[]> {
    return Array.from(this.saleItems.values()).filter((i) => i.saleId === saleId);
  }

  async getStockTransactions(productId?: string, storeId?: string): Promise<StockTransaction[]> {
    let all = Array.from(this.stockTransactions.values());
    if (productId) all = all.filter((t) => t.productId === productId);
    if (storeId) all = all.filter((t) => t.storeId === storeId);
    return all.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createStockTransaction(transaction: InsertStockTransaction): Promise<StockTransaction> {
    const id = randomUUID();
    const newTransaction: StockTransaction = {
      id,
      productId: transaction.productId,
      storeId: transaction.storeId,
      type: transaction.type,
      quantity: transaction.quantity,
      reference: transaction.reference || null,
      notes: transaction.notes || null,
      userId: transaction.userId || null,
      createdAt: new Date(),
    };
    this.stockTransactions.set(id, newTransaction);
    return newTransaction;
  }

  async getLowStockProducts(storeId: string): Promise<(Product & { quantity: number })[]> {
    const products = await this.getProducts(storeId);
    const result: (Product & { quantity: number })[] = [];
    
    for (const product of products) {
      const inv = Array.from(this.inventory.values()).find(
        (i) => i.productId === product.id && i.storeId === storeId
      );
      const quantity = inv?.quantity || 0;
      const reorderLevel = product.reorderLevel || 10;
      
      if (quantity <= reorderLevel) {
        result.push({ ...product, quantity });
      }
    }
    
    return result.sort((a, b) => a.quantity - b.quantity);
  }

  async getDailySales(storeId: string, date: Date): Promise<{ total: number; count: number; tax: number }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const sales = await this.getSales(storeId, startOfDay, endOfDay);
    
    return {
      total: sales.reduce((sum, s) => sum + parseFloat(s.totalAmount), 0),
      count: sales.length,
      tax: sales.reduce((sum, s) => sum + parseFloat(s.taxAmount), 0),
    };
  }
}

export const storage = new MemStorage();
