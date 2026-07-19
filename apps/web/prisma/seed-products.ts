/**
 * Product seed script — run with: npx tsx prisma/seed-products.ts
 *
 * Seeds the full waffle cup catalogue: 8 products × 3 sizes (S/M/L) = 24 variants.
 * Uses upsert so re-runs are safe.
 */
import { PrismaClient, ProductCategory, VariantSize } from '@prisma/client';

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type Bilingual = { en: string; ta: string };

function bt(b: Bilingual) {
  return b;
}

// ---------------------------------------------------------------------------
// Product catalogue — PRD §6 pricing (₹ per cup) stored in paise
// ---------------------------------------------------------------------------

interface ProductSeed {
  slug: string;
  category: ProductCategory;
  name: Bilingual;
  description: Bilingual;
  images: string[];
  shelfLifeDays: number;
  variants: {
    size: VariantSize;
    capacityMl: number;
    heightMm: number;
    topDiameterMm: number;
    bottomDiameterMm: number;
    weightG: number;
    pricePaise: number; // ₹ per cup in paise
    stockQty: number;
  }[];
}

const PRODUCTS: ProductSeed[] = [
  // ── 1. Plain ─────────────────────────────────────────────
  {
    slug: 'plain-waffle-cup',
    category: 'PLAIN',
    name: bt({
      en: 'Plain Waffle Cup',
      ta: 'சாதாரண வாஃபிள் கோப்பை',
    }),
    description: bt({
      en: 'A classic, versatile edible waffle cup — perfect for tea, coffee, or dessert. No added flavour, just pure waffle goodness. 100% biodegradable and eco-friendly.',
      ta: 'ஒரு கிளாசிக், பலதரப்பட்ட சாப்பிடக்கூடிய வாஃபிள் கோப்பை — தேநீர், காபி அல்லது இனிப்புக்கு ஏற்றது. சுவை சேர்க்கப்படவில்லை, தூய வாஃபிள் நன்மை மட்டுமே. 100% உயிர்ச்சிதையக்கூடிய மற்றும் சுற்றுச்சூழல் நட்பு.',
    }),
    images: ['/images/plain-waffle-cup.png'],
    shelfLifeDays: 30,
    variants: [
      { size: 'SMALL', capacityMl: 65, heightMm: 53, topDiameterMm: 54, bottomDiameterMm: 40, weightG: 5, pricePaise: 1000, stockQty: 500 },
      { size: 'MEDIUM', capacityMl: 100, heightMm: 63, topDiameterMm: 61, bottomDiameterMm: 40, weightG: 7, pricePaise: 1500, stockQty: 500 },
      { size: 'LARGE', capacityMl: 175, heightMm: 75, topDiameterMm: 67, bottomDiameterMm: 40, weightG: 10, pricePaise: 2000, stockQty: 300 },
    ],
  },

  // ── 2. Chocolate ─────────────────────────────────────────
  {
    slug: 'chocolate-waffle-cup',
    category: 'CHOCOLATE',
    name: bt({
      en: 'Chocolate Waffle Cup',
      ta: 'சாக்லேட் வாஃபிள் கோப்பை',
    }),
    description: bt({
      en: 'Rich chocolate-flavoured edible waffle cup — a decadent companion for hot cocoa, milkshakes, or chocolate desserts. Made with premium cocoa.',
      ta: 'ஏராளமான சாக்லேட் சுவை கொண்ட சாப்பிடக்கூடிய வாஃபிள் கோப்பை — ஹாட் கோகோ, மில்க் ஷேக் அல்லது சாக்லேட் இனிப்புகளுக்கு ஒரு ஆடம்பரமான துணை. பிரீமியம் கோகோவால் தயாரிக்கப்படுகிறது.',
    }),
    images: ['/images/chocolate-waffle-cup.png'],
    shelfLifeDays: 30,
    variants: [
      { size: 'SMALL', capacityMl: 65, heightMm: 53, topDiameterMm: 54, bottomDiameterMm: 40, weightG: 5, pricePaise: 1200, stockQty: 500 },
      { size: 'MEDIUM', capacityMl: 100, heightMm: 63, topDiameterMm: 61, bottomDiameterMm: 40, weightG: 7, pricePaise: 1700, stockQty: 500 },
      { size: 'LARGE', capacityMl: 175, heightMm: 75, topDiameterMm: 67, bottomDiameterMm: 40, weightG: 10, pricePaise: 2200, stockQty: 300 },
    ],
  },

  // ── 3. Strawberry ────────────────────────────────────────
  {
    slug: 'strawberry-waffle-cup',
    category: 'STRAWBERRY',
    name: bt({
      en: 'Strawberry Waffle Cup',
      ta: 'ஸ்ட்ராபெரி வாஃபிள் கோப்பை',
    }),
    description: bt({
      en: 'Delicious strawberry-flavoured edible waffle cup — ideal for smoothies, berry desserts, and summer treats. Sweet, fruity, and 100% edible.',
      ta: 'சுவையான ஸ்ட்ராபெரி சுவை கொண்ட சாப்பிடக்கூடிய வாஃபிள் கோப்பை — ஸ்மூத்தி, பெர்ரி இனிப்புகள் மற்றும் கோடைகால உணவுகளுக்கு ஏற்றது. இனிப்பு, பழச்சாறு மற்றும் 100% சாப்பிடக்கூடியது.',
    }),
    images: ['/images/strawberry-waffle-cup.png'],
    shelfLifeDays: 30,
    variants: [
      { size: 'SMALL', capacityMl: 65, heightMm: 53, topDiameterMm: 54, bottomDiameterMm: 40, weightG: 5, pricePaise: 1200, stockQty: 500 },
      { size: 'MEDIUM', capacityMl: 100, heightMm: 63, topDiameterMm: 61, bottomDiameterMm: 40, weightG: 7, pricePaise: 1700, stockQty: 500 },
      { size: 'LARGE', capacityMl: 175, heightMm: 75, topDiameterMm: 67, bottomDiameterMm: 40, weightG: 10, pricePaise: 2200, stockQty: 300 },
    ],
  },

  // ── 4. Mango ─────────────────────────────────────────────
  {
    slug: 'mango-waffle-cup',
    category: 'MANGO',
    name: bt({
      en: 'Mango Waffle Cup',
      ta: 'மாங்கா வாஃபிள் கோப்பை',
    }),
    description: bt({
      en: 'Tropical mango-flavoured edible waffle cup — a sunshine delight for lassis, mango desserts, and fruity beverages. Bursting with mango goodness.',
      ta: 'வெப்பமண்டல மாங்கா சுவை கொண்ட சாப்பிடக்கூடிய வாஃபிள் கோப்பை — லஸ்ஸி, மாங்கா இனிப்புகள் மற்றும் பழச்சாறு பானங்களுக்கு ஒரு சூரிய ஒளி மகிழ்ச்சி.',
    }),
    images: ['/images/mango-waffle-cup.png'],
    shelfLifeDays: 30,
    variants: [
      { size: 'SMALL', capacityMl: 65, heightMm: 53, topDiameterMm: 54, bottomDiameterMm: 40, weightG: 5, pricePaise: 1200, stockQty: 500 },
      { size: 'MEDIUM', capacityMl: 100, heightMm: 63, topDiameterMm: 61, bottomDiameterMm: 40, weightG: 7, pricePaise: 1700, stockQty: 500 },
      { size: 'LARGE', capacityMl: 175, heightMm: 75, topDiameterMm: 67, bottomDiameterMm: 40, weightG: 10, pricePaise: 2200, stockQty: 300 },
    ],
  },

  // ── 5. Orange ────────────────────────────────────────────
  {
    slug: 'orange-waffle-cup',
    category: 'ORANGE',
    name: bt({
      en: 'Orange Waffle Cup',
      ta: 'ஆரஞ்சு வாஃபிள் கோப்பை',
    }),
    description: bt({
      en: 'Zesty orange-flavoured edible waffle cup — a citrusy twist for fresh juices, cocktails, and light desserts. Refreshing and fully edible.',
      ta: 'சுவையான ஆரஞ்சு சுவை கொண்ட சாப்பிடக்கூடிய வாஃபிள் கோப்பை — புதிய ஜூஸ், காக்டெய்ல் மற்றும் லேசான இனிப்புகளுக்கு ஒரு சிட்ரஸ் முரண். புத்துணர்ச்சியூட்டும் மற்றும் முழுமையாக சாப்பிடக்கூடியது.',
    }),
    images: ['/images/orange-waffle-cup.png'],
    shelfLifeDays: 30,
    variants: [
      { size: 'SMALL', capacityMl: 65, heightMm: 53, topDiameterMm: 54, bottomDiameterMm: 40, weightG: 5, pricePaise: 1200, stockQty: 500 },
      { size: 'MEDIUM', capacityMl: 100, heightMm: 63, topDiameterMm: 61, bottomDiameterMm: 40, weightG: 7, pricePaise: 1700, stockQty: 500 },
      { size: 'LARGE', capacityMl: 175, heightMm: 75, topDiameterMm: 67, bottomDiameterMm: 40, weightG: 10, pricePaise: 2200, stockQty: 300 },
    ],
  },

  // ── 6. Custom Flavour ────────────────────────────────────
  {
    slug: 'custom-flavour-waffle-cup',
    category: 'CUSTOM_FLAVOUR',
    name: bt({
      en: 'Custom Flavour Waffle Cup',
      ta: 'தனிப்பயன் சுவை வாஃபிள் கோப்பை',
    }),
    description: bt({
      en: 'Made-to-order edible waffle cup in your choice of flavour. Contact us with your requirements and we\'ll craft a bespoke waffle cup tailored to your taste.',
      ta: 'உங்கள் தேர்வு சுவையில் தயாரிக்கப்படும் சாப்பிடக்கூடிய வாஃபிள் கோப்பை. உங்கள் தேவைகளுடன் எங்களைத் தொடர்பு கொள்ளுங்கள், உங்கள் சுவைக்கு ஏற்ப தனிப்பயனாக்கப்பட்ட வாஃபிள் கோப்பையை உருவாக்குவோம்.',
    }),
    images: ['/images/branded-cup-1.png'],
    shelfLifeDays: 30,
    variants: [
      { size: 'SMALL', capacityMl: 65, heightMm: 53, topDiameterMm: 54, bottomDiameterMm: 40, weightG: 5, pricePaise: 1500, stockQty: 200 },
      { size: 'MEDIUM', capacityMl: 100, heightMm: 63, topDiameterMm: 61, bottomDiameterMm: 40, weightG: 7, pricePaise: 2000, stockQty: 200 },
      { size: 'LARGE', capacityMl: 175, heightMm: 75, topDiameterMm: 67, bottomDiameterMm: 40, weightG: 10, pricePaise: 2500, stockQty: 150 },
    ],
  },

  // ── 7. Logo Printed ─────────────────────────────────────
  {
    slug: 'logo-printed-waffle-cup',
    category: 'LOGO_PRINTED',
    name: bt({
      en: 'Logo Printed Waffle Cup',
      ta: 'லோகோ பிரிண்டட் வாஃபிள் கோப்பை',
    }),
    description: bt({
      en: 'Your brand logo printed on our premium edible waffle cups using food-safe edible ink. Upload your artwork at checkout — perfect for cafés, events, and corporate gifting.',
      ta: 'உணவு-பாதுகாப்பு சாப்பிடக்கூடிய மையைப் பயன்படுத்தி எங்கள் பிரீமியம் சாப்பிடக்கூடிய வாஃபிள் கோப்பைகளில் உங்கள் பிராண்ட் லோகோ. செக்கவுட்டில் உங்கள் கலைப்பணியை பதிவேற்றவும் — கஃபேக்கள், நிகழ்வுகள் மற்றும் நிறுவன பரிசுகளுக்கு ஏற்றது.',
    }),
    images: ['/images/branded-cup-1.png', '/images/branded-cup-2.png'],
    shelfLifeDays: 30,
    variants: [
      { size: 'SMALL', capacityMl: 65, heightMm: 53, topDiameterMm: 54, bottomDiameterMm: 40, weightG: 5, pricePaise: 2000, stockQty: 200 },
      { size: 'MEDIUM', capacityMl: 100, heightMm: 63, topDiameterMm: 61, bottomDiameterMm: 40, weightG: 7, pricePaise: 2500, stockQty: 200 },
      { size: 'LARGE', capacityMl: 175, heightMm: 75, topDiameterMm: 67, bottomDiameterMm: 40, weightG: 10, pricePaise: 3000, stockQty: 150 },
    ],
  },

  // ── 8. Custom Flavour + Logo ────────────────────────────
  {
    slug: 'custom-flavour-logo-waffle-cup',
    category: 'CUSTOM_FLAVOUR_LOGO',
    name: bt({
      en: 'Custom Flavour + Logo Waffle Cup',
      ta: 'தனிப்பயன் சுவை + லோகோ வாஃபிள் கோப்பை',
    }),
    description: bt({
      en: 'The ultimate bespoke edible waffle cup — choose your flavour AND add your brand logo. A premium product for businesses that want full customisation.',
      ta: 'மிக உயர்ந்த தனிப்பயனாக்கப்பட்ட சாப்பிடக்கூடிய வாஃபிள் கோப்பை — உங்கள் சுவையைத் தேர்ந்தெடுக்கவும் மற்றும் உங்கள் பிராண்ட் லோகோவைச் சேர்க்கவும். முழுமையான தனிப்பயனாக்கம் விரும்பும் வணிகங்களுக்கான பிரீமியம் தயாரிப்பு.',
    }),
    images: ['/images/branded-cup-1.png', '/images/branded-cup-2.png', '/images/potrait-cup-1.png'],
    shelfLifeDays: 30,
    variants: [
      { size: 'SMALL', capacityMl: 65, heightMm: 53, topDiameterMm: 54, bottomDiameterMm: 40, weightG: 5, pricePaise: 2500, stockQty: 100 },
      { size: 'MEDIUM', capacityMl: 100, heightMm: 63, topDiameterMm: 61, bottomDiameterMm: 40, weightG: 7, pricePaise: 3000, stockQty: 100 },
      { size: 'LARGE', capacityMl: 175, heightMm: 75, topDiameterMm: 67, bottomDiameterMm: 40, weightG: 10, pricePaise: 3500, stockQty: 80 },
    ],
  },
];

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function seed() {
  console.log('Seeding products...\n');

  let productCount = 0;
  let variantCount = 0;

  for (const p of PRODUCTS) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        category: p.category,
        description: p.description,
        images: p.images,
        shelfLifeDays: p.shelfLifeDays,
        active: true,
      },
      create: {
        name: p.name,
        slug: p.slug,
        category: p.category,
        description: p.description,
        images: p.images,
        shelfLifeDays: p.shelfLifeDays,
        active: true,
        variants: {
          create: p.variants.map((v) => ({
            size: v.size,
            capacityMl: v.capacityMl,
            heightMm: v.heightMm,
            topDiameterMm: v.topDiameterMm,
            bottomDiameterMm: v.bottomDiameterMm,
            weightG: v.weightG,
            pricePaise: v.pricePaise,
            stockQty: v.stockQty,
            inStock: v.stockQty > 0,
          })),
        },
      },
    });
    productCount++;

    // Upsert variants individually so re-runs don't fail on duplicates
    for (const v of p.variants) {
      const existing = await prisma.productVariant.findFirst({
        where: { productId: product.id, size: v.size },
      });

      if (existing) {
        await prisma.productVariant.update({
          where: { id: existing.id },
          data: {
            capacityMl: v.capacityMl,
            heightMm: v.heightMm,
            topDiameterMm: v.topDiameterMm,
            bottomDiameterMm: v.bottomDiameterMm,
            weightG: v.weightG,
            pricePaise: v.pricePaise,
            stockQty: v.stockQty,
            inStock: v.stockQty > 0,
          },
        });
      } else {
        await prisma.productVariant.create({
          data: {
            productId: product.id,
            size: v.size,
            capacityMl: v.capacityMl,
            heightMm: v.heightMm,
            topDiameterMm: v.topDiameterMm,
            bottomDiameterMm: v.bottomDiameterMm,
            weightG: v.weightG,
            pricePaise: v.pricePaise,
            stockQty: v.stockQty,
            inStock: v.stockQty > 0,
          },
        });
      }
      variantCount++;
    }

    const sizes = p.variants.map((v) => `${v.size}(₹${v.pricePaise / 100})`).join(' / ');
    console.log(`  ✓ ${p.name.en} [${p.slug}] — ${sizes}`);
  }

  console.log(`\nDone — ${productCount} products, ${variantCount} variants upserted.`);
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
