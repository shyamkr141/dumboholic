import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";

export function seedDatabase(db: DatabaseSync) {
  const existingUsers = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };
  if (existingUsers.cnt > 0) return;

  // 1. Seed Admin & Demo Customer
  const insertUser = db.prepare(
    "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)"
  );
  insertUser.run(
    "Aarav Sharma (Admin)",
    "admin@dumboholic.in",
    "+91 98201 11223",
    hashPassword("Admin@123"),
    "admin"
  );
  const customerRes = insertUser.run(
    "Rohan Mehta",
    "rohan@example.com",
    "+91 98765 43210",
    hashPassword("Customer@123"),
    "customer"
  );
  const customerId = Number(customerRes.lastInsertRowid);

  // Saved Address for demo customer
  db.prepare(
    `INSERT INTO addresses (user_id, full_name, phone, line1, line2, city, state, pincode, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(
    customerId,
    "Rohan Mehta",
    "+91 98765 43210",
    "402, Crestwood Residency, Linking Road",
    "Bandra West",
    "Mumbai",
    "Maharashtra",
    "400050"
  );

  // 2. Seed Categories (Nutristar-inspired performance nutrition categories, original Dumboholic identity)
  const categories = [
    {
      name: "Whey Protein",
      slug: "whey-protein",
      description: "Cold-filtered isolates & grass-fed whey blends for rapid lean recovery.",
      image: "/images/whey-isolate.jpg",
      sort_order: 1,
    },
    {
      name: "Pre-Workout",
      slug: "pre-workout",
      description: "Clinical-dose citrulline, beta-alanine & clean nootropics for explosive sessions.",
      image: "/images/pre-workout/01-main.jpg",
      sort_order: 2,
    },
    {
      name: "Creatine & Amino",
      slug: "creatine-amino",
      description: "200-mesh micronized creatine monohydrate & fermented BCAAs for peak power.",
      image: "/images/creatine/01-main.jpg",
      sort_order: 3,
    },
    {
      name: "Vitamins & Wellness",
      slug: "vitamins-wellness",
      description: "Triple-strength Omega-3, KSM-66 Ashwagandha & daily athlete micronutrients.",
      image: "/images/vitamins.jpg",
      sort_order: 4,
    },
    {
      name: "Plant Protein",
      slug: "plant-protein",
      description: "Smooth, grit-free pea & brown rice isolate with digestive enzymes.",
      image: "/images/whey-isolate.jpg",
      sort_order: 5,
    },
    {
      name: "Gear & Shakers",
      slug: "accessories",
      description: "Double-wall stainless shakers, lifting straps & everyday gym essentials.",
      image: "/images/shaker/01-main.jpg",
      sort_order: 6,
    },
  ];

  const catIds: Record<string, number> = {};
  const insertCat = db.prepare(
    "INSERT INTO categories (name, slug, description, image, sort_order) VALUES (?, ?, ?, ?, ?)"
  );
  for (const c of categories) {
    const res = insertCat.run(c.name, c.slug, c.description, c.image, c.sort_order);
    catIds[c.slug] = Number(res.lastInsertRowid);
  }

  // 3. Seed Realistic Products
  const products = [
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
      specs: {
        "Protein per Serving": "27g (90% purity)",
        "Serving Size": "30g (33 servings / 1kg)",
        "BCAAs": "6.2g per scoop",
        "Added Sugar": "0g",
        "Lab Tested": "NABL & FSSAI Certified",
      },
      features: [
        "Cross-flow microfiltered 100% Whey Protein Isolate",
        "Enriched with DigeZyme® for zero bloating",
        "Zero maltodextrin, zero banned substances",
        "Instant mixability in cold water or milk",
      ],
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
      specs: {
        "Protein per Serving": "24g",
        "Serving Size": "30g",
        "Sweeteners": "None (100% Raw)",
        "Origin": "Grass-Fed Dairy",
      },
      features: [
        "Single-ingredient clean protein concentrate",
        "Ideal for baking, oats, and custom shakes",
        "Batch-wise QR lab report included",
      ],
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
      images: [
        "/images/pre-workout/01-main.jpg",
        "/images/pre-workout/02-explosive.jpg",
        "/images/pre-workout/03-watermelon-shaker.jpg",
        "/images/pre-workout/04-nutrition-back.jpg",
        "/images/pre-workout/05-exploded-view.jpg",
        "/images/pre-workout/06-beta-alanine.jpg",
        "/images/pre-workout/07-peak-performance.jpg",
        "/images/pre-workout/08-how-to-use.jpg",
      ],
      variants: [
        { name: "300g (30 Servings) / Blood Orange", price: 1499, original_price: 1999, stock: 20 },
        { name: "300g (30 Servings) / Yuzu Lime", price: 1499, original_price: 1999, stock: 14 },
      ],
      specs: {
        "L-Citrulline": "6,000 mg",
        "Beta-Alanine": "3,200 mg",
        "Natural Caffeine": "200 mg + 100 mg L-Theanine",
        "Servings": "30",
      },
      features: [
        "Full label transparency with clinical dosages",
        "Zero jitters or post-training energy crash",
        "Informed-Sport style batch purity tested",
      ],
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
      images: [
        "/images/creatine/01-main.jpg",
        "/images/creatine/02-lifestyle.jpg",
        "/images/creatine/03-benefits-scoop.jpg",
        "/images/creatine/04-3g-servings.jpg",
        "/images/creatine/05-how-to-use.jpg",
        "/images/creatine/06-athlete-banner.jpg",
      ],
      variants: [
        { name: "250g (83 Servings) / Unflavored", price: 699, original_price: 999, stock: 55 },
        { name: "500g (166 Servings) / Unflavored", price: 1249, original_price: 1799, stock: 30 },
      ],
      specs: {
        "Creatine per Serving": "3,000 mg",
        "Mesh Size": "200-Mesh Ultra-Micronized",
        "Fillers": "0%",
        "Vegan": "Yes",
      },
      features: [
        "Dissolves effortlessly without sandy residue",
        "Boosts ATP output for heavy compound lifts",
        "Unflavored—stack with whey or pre-workout",
      ],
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
      specs: {
        "EPA": "540 mg",
        "DHA": "360 mg",
        "Coating": "Enteric Burpless",
        "Mercury Tested": "Yes (Molecularly Distilled)",
      },
      features: [
        "No fishy aftertaste thanks to enteric coating",
        "Supports joint recovery after high-volume training",
        "IFOS-grade purity standards",
      ],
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
      specs: {
        "KSM-66® Ashwagandha": "600 mg",
        "Magnesium Glycinate": "250 mg",
        "Capsule Type": "100% Plant Cellulose",
      },
      features: [
        "Clinically proven cortisol reduction & stress resilience",
        "Gentle on the stomach with chelated magnesium",
        "Non-habit forming nighttime recovery",
      ],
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
      specs: {
        "Protein per Serving": "25g",
        "Dairy / Lactose": "0% (100% Vegan)",
        "Digestive Enzymes": "Papain & Bromelain",
      },
      features: [
        "Complete PDCAAS 1.0 amino acid profile",
        "Zero chalky texture or soy ingredients",
        "Gentle on digestion, 100% dairy-free",
      ],
    },
    {
      name: "The Dumbbell Pro Shaker Bottle (700ml)",
      slug: "obsidian-insulated-steel-shaker",
      sku: "DH-ACC-008",
      category_id: catIds["accessories"],
      short_description: "Leakproof matte-black gym shaker with 3D vortex mixer ball for lump-free protein & pre-workout shakes.",
      description:
        "Built for your everyday training routine. The Dumbbell Pro Shaker Bottle features a leakproof flip-cap lid, ergonomic matte-black grip, and an integrated 3D vortex mixing ball that blends whey protein, creatine, and pre-workout smoothly in seconds without clumps.",
      price: 499,
      original_price: 799,
      stock: 72,
      rating: 4.9,
      review_count: 138,
      badge: "Sale",
      featured: 1,
      is_new_arrival: 0,
      is_bestseller: 1,
      images: [
        "/images/shaker/01-main.jpg",
        "/images/shaker/02-open-mixer.jpg",
        "/images/shaker/03-flat-lay.jpg",
        "/images/shaker/04-a-better-way.jpg",
        "/images/shaker/05-standout-style.jpg",
        "/images/shaker/06-our-shakers.jpg",
        "/images/shaker/07-ready-routine.jpg",
      ],
      variants: [
        { name: "700 ml / Matte Black + Gold Print", price: 499, original_price: 799, stock: 72 },
      ],
      specs: {
        Capacity: "700 ml",
        Material: "BPA-Free Food-Grade Polymer",
        Mixer: "3D Vortex Agitator Ball Included",
        Lid: "100% Leakproof Flip-Lock Cap",
      },
      features: [
        "100% leakproof twist-lock lid & carry loop",
        "Includes 3D vortex mixer ball for smooth shakes",
        "Dishwasher-safe, odor-resistant & BPA-free",
      ],
    },
  ];

  const insertProduct = db.prepare(
    `INSERT INTO products (
      name, slug, sku, category_id, description, short_description,
      price, original_price, stock, rating, review_count, badge,
      featured, is_new_arrival, is_bestseller, images, variants, specs, features
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const prodIds: number[] = [];
  for (const p of products) {
    const res = insertProduct.run(
      p.name,
      p.slug,
      p.sku,
      p.category_id,
      p.description,
      p.short_description,
      p.price,
      p.original_price,
      p.stock,
      p.rating,
      p.review_count,
      p.badge,
      p.featured,
      p.is_new_arrival,
      p.is_bestseller,
      JSON.stringify(p.images),
      JSON.stringify(p.variants),
      JSON.stringify(p.specs),
      JSON.stringify(p.features)
    );
    prodIds.push(Number(res.lastInsertRowid));
  }

  // 4. Seed Reviews
  const insertReview = db.prepare(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified, status)
     VALUES (?, ?, ?, ?, ?, ?, 1, 'approved')`
  );
  insertReview.run(
    prodIds[0],
    customerId,
    "Rohan Mehta",
    5,
    "Cleanest isolate I have tried in India",
    "Mixes in 5 seconds with zero foam and no bloating at all. The Belgian Dark Chocolate flavor tastes like real cocoa, not artificial syrup."
  );
  insertReview.run(
    prodIds[0],
    null,
    "Ananya Nair",
    5,
    "Verified lab purity & great recovery",
    "Switched to Dumboholic Gold Isolate 3 months ago during my marathon prep. Recovery is noticeably faster."
  );
  insertReview.run(
    prodIds[2],
    null,
    "Vikramaditya Singh",
    5,
    "Insane pump without the jitters",
    "6g Citrulline actually hits different. Great focus through a 90-minute leg day and zero crash afterward."
  );
  insertReview.run(
    prodIds[3],
    null,
    "Karan Kapoor",
    5,
    "Dissolves completely in plain water",
    "No chalky residue at the bottom of the glass. Unbeatable value for 200-mesh creatine."
  );

  // 5. Seed Coupons
  const insertCoupon = db.prepare(
    `INSERT INTO coupons (code, discount_type, discount_value, min_order, max_discount, active, expires_at)
     VALUES (?, ?, ?, ?, ?, 1, ?)`
  );
  insertCoupon.run("DUMBO10", "percent", 10, 999, 600, "2027-12-31");
  insertCoupon.run("FIRST250", "flat", 250, 1499, 250, "2027-12-31");
  insertCoupon.run("VIP20", "percent", 20, 3999, 1200, "2027-12-31");

  // 6. Seed Banners
  const insertBanner = db.prepare(
    `INSERT INTO banners (title, subtitle, cta_text, cta_link, image, badge, active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
  );
  insertBanner.run(
    "Precision Nutrition. Zero Compromise.",
    "Lab-certified whey isolates, clinical pre-workouts, and daily recovery essentials crafted for Indian athletes.",
    "Shop Bestsellers",
    "/shop",
    "/images/hero-banner.jpg",
    "NEW SEASON DROP • UP TO 25% OFF",
    1
  );

  // 7. Seed Sample Order for Demo Customer & Admin Stats
  db.prepare(
    `INSERT INTO orders (
      order_number, user_id, customer_name, customer_email, customer_phone,
      shipping_address, items, subtotal, discount, shipping, total, coupon_code,
      payment_method, payment_status, razorpay_order_id, razorpay_payment_id, status, tracking_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    "DH-2026-1001",
    customerId,
    "Rohan Mehta",
    "rohan@example.com",
    "+91 98765 43210",
    JSON.stringify({
      full_name: "Rohan Mehta",
      phone: "+91 98765 43210",
      line1: "402, Crestwood Residency, Linking Road",
      line2: "Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
    }),
    JSON.stringify([
      {
        product_id: prodIds[0],
        name: "Dumboholic Gold Whey Isolate",
        slug: "dumboholic-gold-whey-isolate",
        image: "/images/whey-isolate.jpg",
        variant: "1 kg / Belgian Dark Chocolate",
        price: 2799,
        quantity: 1,
      },
      {
        product_id: prodIds[3],
        name: "Micronized Creatine Monohydrate 200-Mesh",
        slug: "micronized-creatine-monohydrate",
        image: "/images/creatine.jpg",
        variant: "250g (83 Servings) / Unflavored",
        price: 699,
        quantity: 1,
      },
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
    "Dispatched via BlueDart Air Express • AWB #BD9948210"
  );
}
