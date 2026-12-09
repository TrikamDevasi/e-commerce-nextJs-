import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), ".env"));

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Error: MONGODB_URI is not set in environment or .env.local");
  process.exit(1);
}

const CategorySchema = new mongoose.Schema(
  {
    name: String,
    slug: { type: String, unique: true },
    description: String,
    image: String,
    displayOrder: Number,
    isActive: Boolean,
  },
  { timestamps: true }
);

const ProductSchema = new mongoose.Schema(
  {
    name: String,
    slug: { type: String, unique: true },
    sku: { type: String, unique: true },
    description: String,
    price: Number,
    compareAtPrice: Number,
    category: mongoose.Schema.Types.ObjectId,
    categorySlug: String,
    categoryName: String,
    images: [String],
    stock: Number,
    lowStockThreshold: Number,
    badge: String,
    ratingAverage: Number,
    reviewCount: Number,
    isFeatured: Boolean,
    isActive: Boolean,
    specs: [{ label: String, value: String }],
  },
  { timestamps: true }
);

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    passwordHash: String,
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    phone: { type: String, default: "" },
    shippingAddress: {
      street: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      postalCode: { type: String, default: "" },
      country: { type: String, default: "United States" },
    },
    wishlist: [mongoose.Schema.Types.ObjectId],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);
const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
const User = mongoose.models.User || mongoose.model("User", UserSchema);

const CATEGORIES = [
  {
    name: "Workspace",
    slug: "workspace",
    description:
      "Architectural desk stands, tactile keyboards, and precision desk instruments.",
    image: "/images/products/walnut-stand.svg",
    displayOrder: 1,
    isActive: true,
  },
  {
    name: "Kitchen & Dining",
    slug: "kitchen-dining",
    description:
      "Pour-over kettles, stoneware vessels, and heirloom cast-iron cookware.",
    image: "/images/products/pourover-kettle.svg",
    displayOrder: 2,
    isActive: true,
  },
  {
    name: "Lighting & Living",
    slug: "lighting-living",
    description:
      "Warm ambient lighting and natural textile throws for calm interiors.",
    image: "/images/products/table-lamp.svg",
    displayOrder: 3,
    isActive: true,
  },
  {
    name: "Everyday Carry",
    slug: "everyday-carry",
    description:
      "Full-grain leather folios, waxed canvas bags, and durable travel staples.",
    image: "/images/products/canvas-tote.svg",
    displayOrder: 4,
    isActive: true,
  },
  {
    name: "Apparel & Knitwear",
    slug: "apparel-knitwear",
    description:
      "Fine-gauge natural fibers built for daily comfort across seasons.",
    image: "/images/products/merino-beanie.svg",
    displayOrder: 5,
    isActive: true,
  },
];

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB.");

  for (const cat of CATEGORIES) {
    await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true }
    );
  }
  console.log(`Ensured ${CATEGORIES.length} categories exist.`);

  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
  const adminName = process.env.SEED_ADMIN_NAME?.trim() || "Store Admin";

  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await User.findOneAndUpdate(
      { email: adminEmail },
      {
        $set: {
          name: adminName,
          role: "admin",
          passwordHash,
          isActive: true,
        },
      },
      { upsert: true }
    );
    console.log(`Seeded admin account for ${adminEmail}`);
  } else {
    console.log(
      "Skipping admin user creation (set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env.local to seed an admin)."
    );
  }

  const productCount = await Product.countDocuments();
  console.log(
    `Current product count: ${productCount} (automatic catalog seeding also runs on first storefront request).`
  );
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
