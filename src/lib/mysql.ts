import crypto from "node:crypto";
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { hashPassword } from "./auth";
import { getDb } from "./db";

function cryptoRandomFallback(): string {
  return crypto.randomBytes(18).toString("base64url");
}

declare global {
  var __dumboholicMysqlPool: Pool | undefined;
  var __dumboholicMysqlInitPromise: Promise<void> | undefined;
}

export function isMySqlEnabled(): boolean {
  return Boolean(
    process.env.DB_HOST &&
      process.env.DB_NAME &&
      process.env.DB_USER &&
      process.env.DB_PASSWORD
  );
}

function getPool(): Pool {
  if (!global.__dumboholicMysqlPool) {
    global.__dumboholicMysqlPool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return global.__dumboholicMysqlPool;
}

async function initMySqlSchema(pool: Pool) {
  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone VARCHAR(64) DEFAULT '',
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(32) NOT NULL DEFAULT 'customer',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS addresses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      full_name VARCHAR(255) NOT NULL,
      phone VARCHAR(64) NOT NULL,
      line1 VARCHAR(500) NOT NULL,
      line2 VARCHAR(500) DEFAULT '',
      city VARCHAR(128) NOT NULL,
      state VARCHAR(128) NOT NULL,
      pincode VARCHAR(20) NOT NULL,
      is_default TINYINT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NOT NULL UNIQUE,
      description TEXT,
      image LONGTEXT,
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NOT NULL UNIQUE,
      sku VARCHAR(128) NOT NULL,
      category_id INT NOT NULL,
      description LONGTEXT NOT NULL,
      short_description TEXT,
      price INT NOT NULL,
      original_price INT NOT NULL,
      stock INT NOT NULL DEFAULT 0,
      rating DOUBLE NOT NULL DEFAULT 4.8,
      review_count INT NOT NULL DEFAULT 0,
      badge VARCHAR(64) DEFAULT '',
      featured TINYINT NOT NULL DEFAULT 0,
      is_new_arrival TINYINT NOT NULL DEFAULT 0,
      is_bestseller TINYINT NOT NULL DEFAULT 0,
      images LONGTEXT NOT NULL,
      variants LONGTEXT NOT NULL,
      specs LONGTEXT NOT NULL,
      features LONGTEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS reviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      user_id INT NULL,
      author_name VARCHAR(255) NOT NULL,
      rating INT NOT NULL,
      title VARCHAR(255) NOT NULL,
      comment TEXT NOT NULL,
      verified TINYINT NOT NULL DEFAULT 1,
      status VARCHAR(32) NOT NULL DEFAULT 'approved',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS coupons (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(64) NOT NULL UNIQUE,
      discount_type VARCHAR(32) NOT NULL DEFAULT 'percent',
      discount_value INT NOT NULL,
      min_order INT NOT NULL DEFAULT 0,
      max_discount INT NOT NULL DEFAULT 0,
      active TINYINT NOT NULL DEFAULT 1,
      expires_at VARCHAR(64) NULL,
      usage_count INT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_number VARCHAR(64) NOT NULL UNIQUE,
      user_id INT NULL,
      customer_name VARCHAR(255) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(64) NOT NULL,
      shipping_address LONGTEXT NOT NULL,
      items LONGTEXT NOT NULL,
      subtotal INT NOT NULL,
      discount INT NOT NULL DEFAULT 0,
      shipping INT NOT NULL DEFAULT 0,
      total INT NOT NULL,
      coupon_code VARCHAR(64) NULL,
      payment_method VARCHAR(64) NOT NULL,
      payment_status VARCHAR(64) NOT NULL DEFAULT 'pending',
      razorpay_order_id VARCHAR(128) NULL,
      razorpay_payment_id VARCHAR(128) NULL,
      status VARCHAR(64) NOT NULL DEFAULT 'Processing',
      tracking_note VARCHAR(500) DEFAULT 'Order received and queued for dispatch',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS wishlist (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      product_id INT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_user_product (user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS banners (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      subtitle TEXT NOT NULL,
      cta_text VARCHAR(128) NOT NULL,
      cta_link VARCHAR(255) NOT NULL,
      image LONGTEXT NOT NULL,
      badge VARCHAR(128) DEFAULT '',
      active TINYINT NOT NULL DEFAULT 1,
      sort_order INT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS newsletter (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS contact_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  ];

  for (const sql of statements) {
    await pool.execute(sql);
  }

  // Sync admin credentials from environment variables if provided
  const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envAdminPassword = process.env.ADMIN_PASSWORD;
  if (envAdminEmail && envAdminPassword) {
    const [existingAdmins] = await pool.execute<RowDataPacket[]>(
      "SELECT id FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1"
    );
    if (existingAdmins.length > 0) {
      await pool.execute(
        "UPDATE users SET name = ?, email = ?, password_hash = ? WHERE id = ?",
        ["Dumboholic Admin", envAdminEmail, hashPassword(envAdminPassword), existingAdmins[0].id]
      );
    } else {
      await pool.execute(
        "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'admin')",
        ["Dumboholic Admin", envAdminEmail, "", hashPassword(envAdminPassword)]
      );
    }
  }

  // Always sync official Dumboholic Creatine Monohydrate gallery images into MySQL
  const creatineImages = [
    "/images/creatine/01-main.jpg",
    "/images/creatine/02-lifestyle.jpg",
    "/images/creatine/03-benefits-scoop.jpg",
    "/images/creatine/04-3g-servings.jpg",
    "/images/creatine/05-how-to-use.jpg",
    "/images/creatine/06-athlete-banner.jpg",
  ];
  await pool.execute(
    `UPDATE products SET
      name = ?,
      short_description = ?,
      description = ?,
      images = ?,
      variants = ?,
      specs = ?,
      features = ?
     WHERE slug = 'micronized-creatine-monohydrate'`,
    [
      "Dumboholic Creatine Monohydrate (Unflavoured)",
      "100% pure Creatine Monohydrate — 3g per serving, 33 servings (100g). Improved absorption, strength & faster recovery.",
      "Unleash your true strength with Dumboholic Nutrition Creatine Monohydrate (Unflavoured). Each serving delivers 3g of 100% pure nutraceutical-grade creatine monohydrate to support muscle growth, boost performance, enhance endurance, and fuel cellular energy. Mix 1 scoop (3g) in 150–250ml water once daily, preferably post-workout.",
      JSON.stringify(creatineImages),
      JSON.stringify([
        { name: "100g (33 Servings) / Unflavoured", price: 699, original_price: 999, stock: 55 },
        { name: "250g (83 Servings) / Unflavoured", price: 1199, original_price: 1699, stock: 30 },
      ]),
      JSON.stringify({
        "Creatine per Serving": "3g (100% Pure)",
        "Net Weight": "100g (33 Servings)",
        Flavour: "Unflavoured",
        Category: "Nutraceutical (Vegetarian)",
        "How to Use": "Mix 1 scoop (3–5g) in 200–250ml water daily",
      }),
      JSON.stringify([
        "100% pure Creatine Monohydrate — zero fillers",
        "Supports muscle mass growth & explosive strength",
        "Improved absorption for faster recovery",
        "Boosts cellular energy (ATP) & workout endurance",
      ]),
    ]
  );
  await pool.execute(
    "UPDATE categories SET image = ? WHERE slug = 'creatine-amino'",
    ["/images/creatine/01-main.jpg"]
  );

  // Always sync official Dumboholic Dumbbell Charge Pre-Workout gallery images into MySQL
  const preWorkoutImages = [
    "/images/pre-workout/01-main.jpg",
    "/images/pre-workout/02-explosive.jpg",
    "/images/pre-workout/03-watermelon-shaker.jpg",
    "/images/pre-workout/04-nutrition-back.jpg",
    "/images/pre-workout/05-exploded-view.jpg",
    "/images/pre-workout/06-beta-alanine.jpg",
    "/images/pre-workout/07-peak-performance.jpg",
    "/images/pre-workout/08-how-to-use.jpg",
  ];
  await pool.execute(
    `UPDATE products SET
      name = ?,
      short_description = ?,
      description = ?,
      images = ?,
      variants = ?,
      specs = ?,
      features = ?
     WHERE slug = 'apex-igniter-pre-workout-v2'`,
    [
      "Dumboholic Dumbbell Charge Pre-Workout",
      "High-stim pre-workout with 300mg Caffeine, 5g Citrulline Malate & 3.2g Beta-Alanine for explosive energy, razor focus & intense pumps.",
      "Unleash explosive energy, maximum focus, and skin-splitting pumps with Dumboholic Dumbbell Charge Pre-Workout (Refreshing Watermelon Kick). Formulated with 300mg Caffeine, 5g Citrulline Malate, and 3.2g Beta-Alanine to delay muscle fatigue, enhance endurance, and push past your limits. Mix 1 scoop in 150–250ml cold water 15–20 minutes before training.",
      JSON.stringify(preWorkoutImages),
      JSON.stringify([
        { name: "255g (30 Servings) / Watermelon Kick", price: 1499, original_price: 1999, stock: 34 },
        { name: "300g (30 Servings) / Watermelon Kick", price: 1699, original_price: 2299, stock: 22 },
      ]),
      JSON.stringify({
        Caffeine: "300 mg (Extreme Energy)",
        "Citrulline Malate": "5g (Intense Pump)",
        "Beta-Alanine": "3.2g (Endurance)",
        Flavour: "Refreshing Watermelon Kick",
        Servings: "30 Servings (Vegetarian Nutraceutical)",
      }),
      JSON.stringify([
        "Extreme Energy — high-stim formula for explosive workouts",
        "Maximum Focus — laser-sharp mind-muscle connection",
        "Intense Pump — 5g Citrulline Malate + 3.2g Beta-Alanine",
        "Formulated in USA • Made in India • Trusted by Athletes",
      ]),
    ]
  );
  await pool.execute(
    "UPDATE categories SET image = ? WHERE slug = 'pre-workout'",
    ["/images/pre-workout/01-main.jpg"]
  );
  await pool.execute(
    "UPDATE banners SET image = ?, title = ?, subtitle = ?, badge = ? WHERE sort_order = 1",
    [
      "/images/pre-workout/02-explosive.jpg",
      "Fuel Your Obsession. Dominate Every Rep.",
      "Lab-certified Creatine Monohydrate, high-stim Dumbbell Charge Pre-Workout, and performance essentials crafted for Indian athletes.",
      "PRO QUALITY • PRO PERFORMANCE • PRO RESULT",
    ]
  );

  // Always sync The Dumbbell Pro Shaker Bottle (₹499) into MySQL
  const shakerImages = [
    "/images/shaker/01-main.jpg",
    "/images/shaker/02-open-mixer.jpg",
    "/images/shaker/03-flat-lay.jpg",
    "/images/shaker/04-a-better-way.jpg",
    "/images/shaker/05-standout-style.jpg",
    "/images/shaker/06-our-shakers.jpg",
    "/images/shaker/07-ready-routine.jpg",
  ];
  await pool.execute(
    `UPDATE products SET
      name = ?,
      short_description = ?,
      description = ?,
      price = ?,
      original_price = ?,
      images = ?,
      variants = ?,
      specs = ?,
      features = ?
     WHERE slug = 'obsidian-insulated-steel-shaker'`,
    [
      "The Dumbbell Pro Shaker Bottle (700ml)",
      "Leakproof matte-black gym shaker with 3D vortex mixer ball for lump-free protein & pre-workout shakes.",
      "Built for your everyday training routine. The Dumbbell Pro Shaker Bottle features a leakproof flip-cap lid, ergonomic matte-black grip, and an integrated 3D vortex mixing ball that blends whey protein, creatine, and pre-workout smoothly in seconds without clumps.",
      499,
      799,
      JSON.stringify(shakerImages),
      JSON.stringify([
        { name: "700 ml / Matte Black + Gold Print", price: 499, original_price: 799, stock: 72 },
      ]),
      JSON.stringify({
        Capacity: "700 ml",
        Material: "BPA-Free Food-Grade Polymer",
        Mixer: "3D Vortex Agitator Ball Included",
        Lid: "100% Leakproof Flip-Lock Cap",
      }),
      JSON.stringify([
        "100% leakproof twist-lock lid & carry loop",
        "Includes 3D vortex mixer ball for smooth shakes",
        "Dishwasher-safe, odor-resistant & BPA-free",
        "Ideal for Whey Protein, Creatine & Pre-Workout",
      ]),
    ]
  );
  await pool.execute(
    "UPDATE categories SET image = ? WHERE slug = 'accessories'",
    ["/images/shaker/01-main.jpg"]
  );

  // Seed initial data once if empty
  const [userRows] = await pool.execute<RowDataPacket[]>("SELECT COUNT(*) as cnt FROM users");
  if (Number(userRows[0]?.cnt || 0) > 0) return;

  const initialAdminEmail = envAdminEmail || "admin@dumboholic.com";
  const initialAdminPass = envAdminPassword || cryptoRandomFallback();
  await pool.execute(
    "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)",
    ["Dumboholic Admin", initialAdminEmail, "+91 98201 11223", hashPassword(initialAdminPass), "admin"]
  );
  const [custRes] = await pool.execute<ResultSetHeader>(
    "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)",
    ["Rohan Mehta", "rohan@example.com", "+91 98765 43210", hashPassword("Customer@123"), "customer"]
  );
  const customerId = custRes.insertId;

  await pool.execute(
    `INSERT INTO addresses (user_id, full_name, phone, line1, line2, city, state, pincode, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [
      customerId,
      "Rohan Mehta",
      "+91 98765 43210",
      "402, Crestwood Residency, Linking Road",
      "Bandra West",
      "Mumbai",
      "Maharashtra",
      "400050",
    ]
  );

  const cats = [
    ["Whey Protein", "whey-protein", "Cold-filtered isolates & grass-fed whey blends for rapid lean recovery.", "/images/whey-isolate.jpg", 1],
    ["Pre-Workout", "pre-workout", "Clinical-dose citrulline, beta-alanine & clean nootropics for explosive sessions.", "/images/pre-workout.jpg", 2],
    ["Creatine & Amino", "creatine-amino", "200-mesh micronized creatine monohydrate & fermented BCAAs for peak power.", "/images/creatine.jpg", 3],
    ["Vitamins & Wellness", "vitamins-wellness", "Triple-strength Omega-3, KSM-66 Ashwagandha & daily athlete micronutrients.", "/images/vitamins.jpg", 4],
    ["Plant Protein", "plant-protein", "Smooth, grit-free pea & brown rice isolate with digestive enzymes.", "/images/whey-isolate.jpg", 5],
    ["Gear & Shakers", "accessories", "Double-wall stainless shakers, lifting straps & everyday gym essentials.", "/images/shaker.svg", 6],
  ];

  const catIds: Record<string, number> = {};
  for (const c of cats) {
    const [res] = await pool.execute<ResultSetHeader>(
      "INSERT INTO categories (name, slug, description, image, sort_order) VALUES (?, ?, ?, ?, ?)",
      c
    );
    catIds[String(c[1])] = res.insertId;
  }

  const prods = [
    {
      name: "Dumboholic Gold Whey Isolate",
      slug: "dumboholic-gold-whey-isolate",
      sku: "DH-WHEY-001",
      category_id: catIds["whey-protein"],
      short_description: "27g pure cross-flow microfiltered whey isolate per 30g scoop. Zero added sugar.",
      description:
        "Engineered for athletes who demand uncompromising purity. Dumboholic Gold Whey Isolate delivers 27g of ultra-fast absorbing protein, 6.2g naturally occurring BCAAs, and DigeZyme® digestive enzymes per serving with zero amino spiking and third-party NABL lab verification.",
      price: 2799,
      original_price: 3499,
      stock: 42,
      rating: 4.9,
      review_count: 184,
      badge: "Bestseller",
      featured: 1,
      is_new_arrival: 0,
      is_bestseller: 1,
      images: ["/images/whey-isolate.jpg", "/images/shaker.svg"],
      variants: [
        { name: "1 kg / Belgian Dark Chocolate", price: 2799, original_price: 3499, stock: 24 },
        { name: "2 kg / Belgian Dark Chocolate", price: 5199, original_price: 6499, stock: 12 },
        { name: "1 kg / Madagascar Vanilla", price: 2799, original_price: 3499, stock: 18 },
      ],
      specs: { "Protein per Serving": "27g (90% purity)", "Serving Size": "30g (33 servings / 1kg)", BCAAs: "6.2g per scoop", "Added Sugar": "0g", "Lab Tested": "NABL & FSSAI Certified" },
      features: ["Cross-flow microfiltered 100% Whey Protein Isolate", "Enriched with DigeZyme® for zero bloating", "Zero maltodextrin, zero banned substances", "Instant mixability in cold water or milk"],
    },
    {
      name: "Dumboholic Raw Grass-Fed Whey",
      slug: "dumboholic-raw-grass-fed-whey",
      sku: "DH-WHEY-002",
      category_id: catIds["whey-protein"],
      short_description: "Unflavored 80% whey concentrate with 24g clean protein and zero artificial sweeteners.",
      description:
        "Pure, unflavored, and versatile. Sourced from grass-fed dairy, Dumboholic Raw Whey Concentrate gives you 24g of complete protein per scoop without gums, thickeners, or artificial flavors—ideal for smoothies, oats, and post-workout shakes.",
      price: 1899,
      original_price: 2399,
      stock: 58,
      rating: 4.8,
      review_count: 112,
      badge: "Sale",
      featured: 1,
      is_new_arrival: 0,
      is_bestseller: 1,
      images: ["/images/whey-isolate.jpg"],
      variants: [
        { name: "1 kg / Unflavored", price: 1899, original_price: 2399, stock: 38 },
        { name: "2 kg / Unflavored", price: 3599, original_price: 4499, stock: 20 },
      ],
      specs: { "Protein per Serving": "24g", "Serving Size": "30g", Sweeteners: "None (100% Raw)", Origin: "Grass-Fed Dairy" },
      features: ["Single-ingredient clean protein concentrate", "Ideal for baking, oats, and custom shakes", "Batch-wise QR lab report included"],
    },
    {
      name: "Apex Igniter Pre-Workout V2",
      slug: "apex-igniter-pre-workout-v2",
      sku: "DH-PRE-003",
      category_id: catIds["pre-workout"],
      short_description: "6g L-Citrulline, 3.2g Beta-Alanine & 200mg natural caffeine for laser focus & pumps.",
      description:
        "No proprietary blends, no crash. Apex Igniter Pre-Workout V2 pairs clinical-grade L-Citrulline Malate with CarnoSyn® Beta-Alanine, Alpha-GPC, and L-Theanine for sustained energy, skin-splitting pumps, and razor-sharp mind-muscle connection.",
      price: 1499,
      original_price: 1999,
      stock: 34,
      rating: 4.8,
      review_count: 96,
      badge: "Bestseller",
      featured: 1,
      is_new_arrival: 1,
      is_bestseller: 1,
      images: ["/images/pre-workout.jpg"],
      variants: [
        { name: "300g (30 Servings) / Blood Orange", price: 1499, original_price: 1999, stock: 20 },
        { name: "300g (30 Servings) / Yuzu Lime", price: 1499, original_price: 1999, stock: 14 },
      ],
      specs: { "L-Citrulline": "6,000 mg", "Beta-Alanine": "3,200 mg", "Natural Caffeine": "200 mg + 100 mg L-Theanine", Servings: "30" },
      features: ["Full label transparency with clinical dosages", "Zero jitters or post-training energy crash", "Informed-Sport style batch purity tested"],
    },
    {
      name: "Micronized Creatine Monohydrate 200-Mesh",
      slug: "micronized-creatine-monohydrate",
      sku: "DH-CRE-004",
      category_id: catIds["creatine-amino"],
      short_description: "100% pure 200-mesh micronized creatine for strength, ATP regeneration & lean volume.",
      description:
        "The most researched performance supplement in sports science, refined to 200-mesh particle size for instant dissolution and zero grit. Supports explosive strength, faster recovery between sets, and cellular hydration.",
      price: 699,
      original_price: 999,
      stock: 85,
      rating: 4.9,
      review_count: 245,
      badge: "Bestseller",
      featured: 1,
      is_new_arrival: 0,
      is_bestseller: 1,
      images: ["/images/creatine.jpg"],
      variants: [
        { name: "250g (83 Servings) / Unflavored", price: 699, original_price: 999, stock: 55 },
        { name: "500g (166 Servings) / Unflavored", price: 1249, original_price: 1799, stock: 30 },
      ],
      specs: { "Creatine per Serving": "3,000 mg", "Mesh Size": "200-Mesh Ultra-Micronized", Fillers: "0%", Vegan: "Yes" },
      features: ["Dissolves effortlessly without sandy residue", "Boosts ATP output for heavy compound lifts", "Unflavored—stack with whey or pre-workout"],
    },
    {
      name: "Triple Strength Omega-3 Fish Oil",
      slug: "triple-strength-omega-3-fish-oil",
      sku: "DH-VIT-005",
      category_id: catIds["vitamins-wellness"],
      short_description: "1250mg fish oil delivering 900mg active EPA & DHA in enteric-coated burpless softgels.",
      description:
        "Molecularly distilled to remove heavy metals and mercury. Each enteric-coated softgel delivers high-potency EPA (540mg) and DHA (360mg) to support joint mobility, cardiovascular health, and cognitive clarity.",
      price: 899,
      original_price: 1199,
      stock: 60,
      rating: 4.7,
      review_count: 78,
      badge: "New",
      featured: 1,
      is_new_arrival: 1,
      is_bestseller: 0,
      images: ["/images/vitamins.jpg"],
      variants: [
        { name: "60 Softgels", price: 899, original_price: 1199, stock: 40 },
        { name: "120 Softgels", price: 1599, original_price: 2199, stock: 20 },
      ],
      specs: { EPA: "540 mg", DHA: "360 mg", Coating: "Enteric Burpless", "Mercury Tested": "Yes (Molecularly Distilled)" },
      features: ["No fishy aftertaste thanks to enteric coating", "Supports joint recovery after high-volume training", "IFOS-grade purity standards"],
    },
    {
      name: "KSM-66 Ashwagandha + Magnesium Complex",
      slug: "ksm-66-ashwagandha-magnesium",
      sku: "DH-VIT-006",
      category_id: catIds["vitamins-wellness"],
      short_description: "600mg clinically studied KSM-66 root extract + chelated Magnesium Glycinate for deep sleep & cortisol balance.",
      description:
        "Recovery happens while you sleep. Our evening recovery stack pairs full-spectrum KSM-66® Ashwagandha with highly bioavailable Magnesium Bisglycinate to lower stress cortisol, deepen REM sleep, and support natural testosterone.",
      price: 799,
      original_price: 1099,
      stock: 45,
      rating: 4.8,
      review_count: 64,
      badge: "New",
      featured: 0,
      is_new_arrival: 1,
      is_bestseller: 0,
      images: ["/images/vitamins.jpg"],
      variants: [{ name: "60 Veg Capsules", price: 799, original_price: 1099, stock: 45 }],
      specs: { "KSM-66® Ashwagandha": "600 mg", "Magnesium Glycinate": "250 mg", "Capsule Type": "100% Plant Cellulose" },
      features: ["Clinically proven cortisol reduction & stress resilience", "Gentle on the stomach with chelated magnesium", "Non-habit forming nighttime recovery"],
    },
    {
      name: "Dumboholic Plant Protein Isolate",
      slug: "dumboholic-plant-protein-isolate",
      sku: "DH-PLT-007",
      category_id: catIds["plant-protein"],
      short_description: "25g complete vegan protein from European yellow pea & brown rice with velvety cocoa taste.",
      description:
        "Finally, a plant protein you actually look forward to drinking. Formulated with ultra-fine European pea isolate and sprouted brown rice protein for a complete amino acid profile, sweetened naturally with stevia leaf.",
      price: 2199,
      original_price: 2699,
      stock: 29,
      rating: 4.7,
      review_count: 51,
      badge: "New",
      featured: 1,
      is_new_arrival: 1,
      is_bestseller: 0,
      images: ["/images/whey-isolate.jpg"],
      variants: [
        { name: "1 kg / Rich Mocha Cacao", price: 2199, original_price: 2699, stock: 19 },
        { name: "1 kg / Salted Caramel", price: 2199, original_price: 2699, stock: 10 },
      ],
      specs: { "Protein per Serving": "25g", "Dairy / Lactose": "0% (100% Vegan)", "Digestive Enzymes": "Papain & Bromelain" },
      features: ["Complete PDCAAS 1.0 amino acid profile", "Zero chalky texture or soy ingredients", "Gentle on digestion, 100% dairy-free"],
    },
    {
      name: "Obsidian Insulated Steel Shaker (750ml)",
      slug: "obsidian-insulated-steel-shaker",
      sku: "DH-ACC-008",
      category_id: catIds["accessories"],
      short_description: "Double-wall 304 stainless steel shaker that keeps shakes icy cold for 24 hours.",
      description:
        "Built like armor. Featuring a silent integrated vortex grate, leak-proof twist cap, internal measurement markings, and a matte powder-coated finish that never sweats in your gym bag.",
      price: 949,
      original_price: 1299,
      stock: 72,
      rating: 4.9,
      review_count: 138,
      badge: "Sale",
      featured: 1,
      is_new_arrival: 0,
      is_bestseller: 1,
      images: ["/images/shaker.svg"],
      variants: [{ name: "750 ml / Matte Obsidian", price: 949, original_price: 1299, stock: 72 }],
      specs: { Material: "Food-Grade 304 Stainless Steel", Capacity: "750 ml", Insulation: "Double-Wall Vacuum", "BPA Free": "Yes" },
      features: ["Odor-resistant interior—never smells like old whey", "Silent built-in mixing grid for lump-free shakes", "100% leak-proof carry loop lid"],
    },
  ];

  const prodIds: number[] = [];
  for (const p of prods) {
    const [res] = await pool.execute<ResultSetHeader>(
      `INSERT INTO products (
        name, slug, sku, category_id, description, short_description,
        price, original_price, stock, rating, review_count, badge,
        featured, is_new_arrival, is_bestseller, images, variants, specs, features
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.name, p.slug, p.sku, p.category_id, p.description, p.short_description,
        p.price, p.original_price, p.stock, p.rating, p.review_count, p.badge,
        p.featured, p.is_new_arrival, p.is_bestseller,
        JSON.stringify(p.images), JSON.stringify(p.variants), JSON.stringify(p.specs), JSON.stringify(p.features),
      ]
    );
    prodIds.push(res.insertId);
  }

  await pool.execute(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified, status)
     VALUES (?, ?, ?, ?, ?, ?, 1, 'approved')`,
    [prodIds[0], customerId, "Rohan Mehta", 5, "Cleanest isolate I have tried in India", "Mixes in 5 seconds with zero foam and no bloating at all. The Belgian Dark Chocolate flavor tastes like real cocoa, not artificial syrup."]
  );
  await pool.execute(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified, status)
     VALUES (?, NULL, ?, ?, ?, ?, 1, 'approved')`,
    [prodIds[0], "Ananya Nair", 5, "Verified lab purity & great recovery", "Switched to Dumboholic Gold Isolate 3 months ago during my marathon prep. Recovery is noticeably faster."]
  );
  await pool.execute(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified, status)
     VALUES (?, NULL, ?, ?, ?, ?, 1, 'approved')`,
    [prodIds[2], "Vikramaditya Singh", 5, "Insane pump without the jitters", "6g Citrulline actually hits different. Great focus through a 90-minute leg day and zero crash afterward."]
  );
  await pool.execute(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified, status)
     VALUES (?, NULL, ?, ?, ?, ?, 1, 'approved')`,
    [prodIds[3], "Karan Kapoor", 5, "Dissolves completely in plain water", "No chalky residue at the bottom of the glass. Unbeatable value for 200-mesh creatine."]
  );

  await pool.execute(
    "INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount, active, expires_at) VALUES (?, ?, ?, ?, ?, 1, ?)",
    ["DUMBO10", "percent", 10, 999, 600, "2027-12-31"]
  );
  await pool.execute(
    "INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount, active, expires_at) VALUES (?, ?, ?, ?, ?, 1, ?)",
    ["FIRST250", "flat", 250, 1499, 250, "2027-12-31"]
  );
  await pool.execute(
    "INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount, active, expires_at) VALUES (?, ?, ?, ?, ?, 1, ?)",
    ["VIP20", "percent", 20, 3999, 1200, "2027-12-31"]
  );

  await pool.execute(
    "INSERT INTO banners (title, subtitle, cta_text, cta_link, image, badge, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, 1, 1)",
    [
      "Precision Nutrition. Zero Compromise.",
      "Lab-certified whey isolates, clinical pre-workouts, and daily recovery essentials crafted for Indian athletes.",
      "Shop Bestsellers",
      "/shop",
      "/images/hero-banner.jpg",
      "NEW SEASON DROP • UP TO 25% OFF",
    ]
  );

  await pool.execute(
    `INSERT INTO orders (
      order_number, user_id, customer_name, customer_email, customer_phone,
      shipping_address, items, subtotal, discount, shipping, total, coupon_code,
      payment_method, payment_status, razorpay_order_id, razorpay_payment_id, status, tracking_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      "DH-2026-1001",
      customerId,
      "Rohan Mehta",
      "rohan@example.com",
      "+91 98765 43210",
      JSON.stringify({ full_name: "Rohan Mehta", phone: "+91 98765 43210", line1: "402, Crestwood Residency, Linking Road", line2: "Bandra West", city: "Mumbai", state: "Maharashtra", pincode: "400050" }),
      JSON.stringify([
        { product_id: prodIds[0], name: "Dumboholic Gold Whey Isolate", slug: "dumboholic-gold-whey-isolate", image: "/images/whey-isolate.jpg", variant: "1 kg / Belgian Dark Chocolate", price: 2799, quantity: 1 },
        { product_id: prodIds[3], name: "Micronized Creatine Monohydrate 200-Mesh", slug: "micronized-creatine-monohydrate", image: "/images/creatine.jpg", variant: "250g (83 Servings) / Unflavored", price: 699, quantity: 1 },
      ]),
      3498,
      350,
      0,
      3148,
      "DUMBO10",
      "razorpay",
      "paid",
      "order_dh_seed_1001",
      "pay_dh_seed_1001",
      "Shipped",
      "Dispatched via BlueDart Air Express • AWB #BD9948210",
    ]
  );
}

async function ensureMySqlReady(): Promise<Pool> {
  const pool = getPool();
  if (!global.__dumboholicMysqlInitPromise) {
    global.__dumboholicMysqlInitPromise = initMySqlSchema(pool).catch((err) => {
      global.__dumboholicMysqlInitPromise = undefined;
      throw err;
    });
  }
  await global.__dumboholicMysqlInitPromise;
  return pool;
}

function normalizeSql(sql: string, forMySql: boolean): string {
  if (forMySql) {
    return sql
      .replace(/datetime\('now'\)/gi, "NOW()")
      .replace(/INSERT OR IGNORE/gi, "INSERT IGNORE")
      .replace(/MAX\(0,\s*stock\s*-\s*\?\)/gi, "GREATEST(0, stock - ?)");
  }
  return sql;
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  params: (string | number | null)[] = []
): Promise<T[]> {
  if (isMySqlEnabled()) {
    const pool = await ensureMySqlReady();
    const [rows] = await pool.query<RowDataPacket[]>(normalizeSql(sql, true), params);
    return rows as unknown as T[];
  }
  return getDb().prepare(sql).all(...params) as unknown as T[];
}

export async function dbGet<T = Record<string, unknown>>(
  sql: string,
  params: (string | number | null)[] = []
): Promise<T | undefined> {
  if (isMySqlEnabled()) {
    const pool = await ensureMySqlReady();
    const [rows] = await pool.query<RowDataPacket[]>(normalizeSql(sql, true), params);
    return (rows[0] as unknown as T) || undefined;
  }
  return getDb().prepare(sql).get(...params) as unknown as T | undefined;
}

export async function dbRun(
  sql: string,
  params: (string | number | null)[] = []
): Promise<{ insertId: number; affectedRows: number }> {
  if (isMySqlEnabled()) {
    const pool = await ensureMySqlReady();
    const [res] = await pool.execute<ResultSetHeader>(normalizeSql(sql, true), params);
    return { insertId: res.insertId, affectedRows: res.affectedRows };
  }
  const res = getDb().prepare(sql).run(...params);
  return { insertId: Number(res.lastInsertRowid), affectedRows: res.changes };
}
