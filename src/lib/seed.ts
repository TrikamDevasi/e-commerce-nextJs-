import { connectDB } from "@/lib/db";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";

export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  image: string;
  displayOrder: number;
}

export interface SeedProduct {
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  categorySlug: string;
  images: string[];
  stock: number;
  lowStockThreshold: number;
  badge: "" | "New" | "Bestseller" | "Limited";
  ratingAverage: number;
  reviewCount: number;
  isFeatured: boolean;
  specs: { label: string; value: string }[];
}

export const INITIAL_CATEGORIES: SeedCategory[] = [
  {
    name: "Workspace",
    slug: "workspace",
    description:
      "Architectural desk stands, tactile keyboards, and precision desk instruments.",
    image: "/images/products/walnut-stand.svg",
    displayOrder: 1,
  },
  {
    name: "Kitchen & Dining",
    slug: "kitchen-dining",
    description:
      "Pour-over kettles, stoneware vessels, and heirloom cast-iron cookware.",
    image: "/images/products/pourover-kettle.svg",
    displayOrder: 2,
  },
  {
    name: "Lighting & Living",
    slug: "lighting-living",
    description:
      "Warm ambient lighting and natural textile throws for calm interiors.",
    image: "/images/products/table-lamp.svg",
    displayOrder: 3,
  },
  {
    name: "Everyday Carry",
    slug: "everyday-carry",
    description:
      "Full-grain leather folios, waxed canvas bags, and durable travel staples.",
    image: "/images/products/canvas-tote.svg",
    displayOrder: 4,
  },
  {
    name: "Apparel & Knitwear",
    slug: "apparel-knitwear",
    description:
      "Fine-gauge natural fibers built for daily comfort across seasons.",
    image: "/images/products/merino-beanie.svg",
    displayOrder: 5,
  },
];

export const INITIAL_PRODUCTS: SeedProduct[] = [
  {
    name: "Kanso Brass & Linen Table Lamp",
    slug: "kanso-brass-linen-table-lamp",
    sku: "KM-LGT-001",
    description:
      "Turned solid brass base paired with a pleated unbleached linen shade. Diffuses a soft 2700K glow ideal for bedside tables and reading corners.",
    price: 168,
    compareAtPrice: 195,
    categorySlug: "lighting-living",
    images: ["/images/products/table-lamp.svg"],
    stock: 18,
    lowStockThreshold: 5,
    badge: "Bestseller",
    ratingAverage: 4.9,
    reviewCount: 24,
    isFeatured: true,
    specs: [
      { label: "Dimensions", value: "38 cm H x 26 cm Diameter" },
      { label: "Materials", value: "Brushed brass, unbleached Belgian linen" },
      { label: "Bulb Base", value: "E26 / Warm 2700K LED included" },
    ],
  },
  {
    name: "Stovetop Gooseneck Pour-Over Kettle",
    slug: "stovetop-gooseneck-pourover-kettle",
    sku: "KM-KIT-002",
    description:
      "Precision-balanced 900ml stainless steel kettle finished in matte charcoal with a walnut lid knob and counterbalanced pour spout.",
    price: 94,
    categorySlug: "kitchen-dining",
    images: ["/images/products/pourover-kettle.svg"],
    stock: 26,
    lowStockThreshold: 6,
    badge: "Bestseller",
    ratingAverage: 4.8,
    reviewCount: 31,
    isFeatured: true,
    specs: [
      { label: "Capacity", value: "900 ml" },
      { label: "Compatibility", value: "Gas, electric, and induction" },
      { label: "Body", value: "304 stainless steel, matte powder coat" },
    ],
  },
  {
    name: "Solid American Walnut Monitor Riser",
    slug: "solid-american-walnut-monitor-riser",
    sku: "KM-WRK-003",
    description:
      "Hand-oiled black walnut shelf supported by powder-coated steel legs. Elevates displays by 11 cm while creating hidden storage underneath.",
    price: 145,
    compareAtPrice: 170,
    categorySlug: "workspace",
    images: ["/images/products/walnut-stand.svg"],
    stock: 14,
    lowStockThreshold: 4,
    badge: "New",
    ratingAverage: 4.9,
    reviewCount: 16,
    isFeatured: true,
    specs: [
      { label: "Dimensions", value: "102 cm W x 23 cm D x 11 cm H" },
      { label: "Load Capacity", value: "Up to 35 kg" },
      { label: "Finish", value: "Food-safe matte hardwax oil" },
    ],
  },
  {
    name: "Speckled Stoneware Mug Duo",
    slug: "speckled-stoneware-mug-duo",
    sku: "KM-KIT-004",
    description:
      "Wheel-thrown stoneware mugs glazed in warm oat and river slate with an unglazed raw clay foot. Set of two 320ml cups.",
    price: 48,
    categorySlug: "kitchen-dining",
    images: ["/images/products/stoneware-mugs.svg"],
    stock: 34,
    lowStockThreshold: 8,
    badge: "",
    ratingAverage: 4.7,
    reviewCount: 19,
    isFeatured: false,
    specs: [
      { label: "Set Size", value: "2 mugs (320 ml each)" },
      { label: "Care", value: "Dishwasher and microwave safe" },
      { label: "Origin", value: "Small-batch kiln fired" },
    ],
  },
  {
    name: "Woven Belgian Linen Sofa Throw",
    slug: "woven-belgian-linen-sofa-throw",
    sku: "KM-LGT-005",
    description:
      "Pre-washed heavyweight flax linen blanket with hand-knotted fringe edges. Breathable in summer and effortlessly layered in winter.",
    price: 128,
    categorySlug: "lighting-living",
    images: ["/images/products/linen-throw.svg"],
    stock: 9,
    lowStockThreshold: 5,
    badge: "",
    ratingAverage: 4.8,
    reviewCount: 12,
    isFeatured: false,
    specs: [
      { label: "Size", value: "140 cm x 200 cm" },
      { label: "Material", value: "100% European flax linen (310 gsm)" },
      { label: "Care", value: "Cold gentle wash, line dry" },
    ],
  },
  {
    name: "Full-Grain Leather Tech Folio",
    slug: "full-grain-leather-tech-folio",
    sku: "KM-EDC-006",
    description:
      "Vegetable-tanned saddle leather organizer with padded 14-inch laptop sleeve, brass zip pocket, and woven cable loops.",
    price: 138,
    compareAtPrice: 160,
    categorySlug: "everyday-carry",
    images: ["/images/products/leather-folio.svg"],
    stock: 4,
    lowStockThreshold: 5,
    badge: "Limited",
    ratingAverage: 4.9,
    reviewCount: 14,
    isFeatured: true,
    specs: [
      { label: "Fit", value: "Up to 14-inch laptops and tablets" },
      { label: "Hardware", value: "Solid brushed brass snap & zipper" },
      { label: "Lining", value: "Merino wool felt interior" },
    ],
  },
  {
    name: "Brushed Aluminum Analog Desk Clock",
    slug: "brushed-aluminum-analog-desk-clock",
    sku: "KM-WRK-007",
    description:
      "CNC-milled anodized aluminum bezel with silent sweep quartz movement and warm amber sweep second hand.",
    price: 86,
    categorySlug: "workspace",
    images: ["/images/products/desk-clock.svg"],
    stock: 21,
    lowStockThreshold: 5,
    badge: "New",
    ratingAverage: 4.6,
    reviewCount: 9,
    isFeatured: false,
    specs: [
      { label: "Movement", value: "Silent continuous-sweep quartz" },
      { label: "Diameter", value: "12.5 cm" },
      { label: "Power", value: "1x AA battery (included)" },
    ],
  },
  {
    name: "Fluted Borosilicate Water Carafe",
    slug: "fluted-borosilicate-water-carafe",
    sku: "KM-KIT-008",
    description:
      "Hand-blown ribbed borosilicate glass carafe topped with a turned cork and walnut stopper. Designed for dining tables and bedside use.",
    price: 56,
    categorySlug: "kitchen-dining",
    images: ["/images/products/glass-carafe.svg"],
    stock: 29,
    lowStockThreshold: 6,
    badge: "",
    ratingAverage: 4.7,
    reviewCount: 15,
    isFeatured: false,
    specs: [
      { label: "Volume", value: "1.1 Liters" },
      { label: "Material", value: "Thermal-shock resistant borosilicate glass" },
      { label: "Stopper", value: "Natural Portuguese cork & walnut" },
    ],
  },
  {
    name: "Tactile 75% Wireless Mechanical Keyboard",
    slug: "tactile-75-wireless-mechanical-keyboard",
    sku: "KM-WRK-009",
    description:
      "Low-profile anodized frame with hot-swappable tactile switches, PBT keycaps, and multi-host Bluetooth 5.3 + USB-C connectivity.",
    price: 189,
    compareAtPrice: 215,
    categorySlug: "workspace",
    images: ["/images/products/mech-keyboard.svg"],
    stock: 11,
    lowStockThreshold: 5,
    badge: "Bestseller",
    ratingAverage: 4.9,
    reviewCount: 42,
    isFeatured: true,
    specs: [
      { label: "Layout", value: "75% compact (84 keys, Mac & Windows)" },
      { label: "Battery", value: "4000 mAh rechargeable via USB-C" },
      { label: "Switches", value: "Hot-swappable silent tactile" },
    ],
  },
  {
    name: "Waxed Canvas Weekend Market Tote",
    slug: "waxed-canvas-weekend-market-tote",
    sku: "KM-EDC-010",
    description:
      "18oz water-repellent waxed cotton canvas bag reinforced with vegetable-tanned bridle handles and copper rivets.",
    price: 112,
    categorySlug: "everyday-carry",
    images: ["/images/products/canvas-tote.svg"],
    stock: 16,
    lowStockThreshold: 5,
    badge: "",
    ratingAverage: 4.8,
    reviewCount: 22,
    isFeatured: true,
    specs: [
      { label: "Capacity", value: "22 Liters" },
      { label: "Exterior", value: "18oz Halley Stevensons waxed cotton" },
      { label: "Pockets", value: "2 interior bottle sleeves + zippered key pocket" },
    ],
  },
  {
    name: "Pre-Seasoned 10-Inch Cast-Iron Skillet",
    slug: "pre-seasoned-cast-iron-skillet",
    sku: "KM-KIT-011",
    description:
      "CNC-machined smooth cooking surface hand-seasoned with organic flaxseed oil. Built to sear, bake, and last for generations.",
    price: 124,
    categorySlug: "kitchen-dining",
    images: ["/images/products/cast-skillet.svg"],
    stock: 3,
    lowStockThreshold: 5,
    badge: "Limited",
    ratingAverage: 4.9,
    reviewCount: 27,
    isFeatured: false,
    specs: [
      { label: "Diameter", value: "26 cm (10.25 inches)" },
      { label: "Weight", value: "2.3 kg" },
      { label: "Heat Limit", value: "Oven & broiler safe up to 315°C" },
    ],
  },
  {
    name: "Ribbed Extra-Fine Merino Beanie",
    slug: "ribbed-extra-fine-merino-beanie",
    sku: "KM-APP-012",
    description:
      "Spun from 100% RWS-certified extra-fine merino wool in a lofty fisherman rib that retains warmth without itch.",
    price: 54,
    categorySlug: "apparel-knitwear",
    images: ["/images/products/merino-beanie.svg"],
    stock: 0,
    lowStockThreshold: 5,
    badge: "",
    ratingAverage: 4.7,
    reviewCount: 11,
    isFeatured: false,
    specs: [
      { label: "Material", value: "100% RWS-certified merino wool" },
      { label: "Fit", value: "Cuffed unisex one-size" },
      { label: "Care", value: "Hand wash cold, dry flat" },
    ],
  },
];

let seedPromise: Promise<void> | null = null;

/**
 * Populates initial categories and products once when the database is empty.
 */
export async function ensureCatalogSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    await connectDB();
    const [categoryCount, productCount] = await Promise.all([
      CategoryModel.countDocuments(),
      ProductModel.countDocuments(),
    ]);

    if (categoryCount > 0 || productCount > 0) {
      return;
    }

    const categoryMap = new Map<string, { _id: unknown; name: string }>();

    for (const cat of INITIAL_CATEGORIES) {
      let created = await CategoryModel.findOne({ slug: cat.slug }).lean();
      if (!created) {
        try {
          created = await CategoryModel.findOneAndUpdate(
            { slug: cat.slug },
            { $setOnInsert: { ...cat, isActive: true } },
            { upsert: true, returnDocument: "after" }
          ).lean();
        } catch {
          created = await CategoryModel.findOne({ slug: cat.slug }).lean();
        }
      }
      if (created) {
        categoryMap.set(cat.slug, { _id: created._id, name: created.name });
      }
    }

    for (const prod of INITIAL_PRODUCTS) {
      const catRef = categoryMap.get(prod.categorySlug);
      if (!catRef) continue;
      try {
        await ProductModel.findOneAndUpdate(
          { slug: prod.slug },
          {
            $setOnInsert: {
              name: prod.name,
              slug: prod.slug,
              sku: prod.sku,
              description: prod.description,
              price: prod.price,
              compareAtPrice: prod.compareAtPrice ?? null,
              category: catRef._id,
              categorySlug: prod.categorySlug,
              categoryName: catRef.name,
              images: prod.images,
              stock: prod.stock,
              lowStockThreshold: prod.lowStockThreshold,
              badge: prod.badge,
              ratingAverage: prod.ratingAverage,
              reviewCount: prod.reviewCount,
              isFeatured: prod.isFeatured,
              isActive: true,
              specs: prod.specs,
            },
          },
          { upsert: true }
        );
      } catch {
        // Ignore concurrent cold-start duplicate key races
      }
    }
  })().finally(() => {
    seedPromise = null;
  });

  return seedPromise;
}
