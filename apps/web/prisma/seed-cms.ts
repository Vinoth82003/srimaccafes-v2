/**
 * CMS seed script — run with: npx tsx prisma/seed-cms.ts
 *
 * Upserts default EN/TA content for all policy pages, homepage highlights,
 * and the about page so the site renders real content out of the box.
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CMS_SEEDS: Array<{ key: string; content: Record<string, string> }> = [
  {
    key: 'policy.privacy',
    content: {
      en: `## Privacy Policy

Last updated: January 2025

Srimaccafes ("we", "our", "us") operates the srimaccafes.in website. This page informs you of our policies regarding the collection, use, and disclosure of personal information when you use our service.

### Information We Collect

We collect information you provide directly: name, email, phone number, shipping address, and payment information. We also collect usage data automatically (IP address, browser type, pages visited).

### How We Use Your Information

- To process and fulfil orders
- To communicate order status and updates
- To improve our products and services
- To send promotional communications (with your consent)

### Data Security

We implement appropriate security measures to protect your personal information. However, no method of transmission over the Internet is 100% secure.

### Contact Us

For privacy-related inquiries, contact us at hello@srimaccafes.in.`,
      ta: `## தனியுரிமைக் கொள்கை

கடைசியாகப் புதுப்பிக்கப்பட்டது: ஜனவரி 2025

ஸ்ரீமாக்காஃபிஸ் ("நாங்கள்", "எங்கள்") srimaccafes.in இணையதளத்தை இயக்குகிறது. எங்கள் சேவையைப் பயன்படுத்தும் போது உங்கள் தனிப்பட்ட தகவல்களை எவ்வாறு சேகரிக்கிறோம், பயன்படுத்துகிறோம் மற்றும் வெளியிடுகிறோம் என்பது குறித்த கொள்கைகளை இப்பக்கம் உங்களுக்குத் தெரிவிக்கிறது.

### நாங்கள் சேகரிக்கும் தகவல்

நீங்கள் நேரடியாக வழங்கும் தகவல்களை சேகரிக்கிறோம்: பெயர், மின்னஞ்சல், தொலைபேசி எண், ஷிப்பிங் முகவரி மற்றும் பணம் செலுத்தும் தகவல்கள்.

### தொடர்பு கொள்ளுங்கள்

தனியுரிமை தொடர்பான விசாரணைகளுக்கு, hello@srimaccafes.in என்ற முகவரியில் எங்களைத் தொடர்பு கொள்ளுங்கள்.`,
    },
  },
  {
    key: 'policy.terms',
    content: {
      en: `## Terms & Conditions

Last updated: January 2025

Welcome to Srimaccafes. These terms and conditions outline the rules and regulations for the use of our website and services.

### General Conditions

We reserve the right to refuse service to anyone for any reason at any time. Products are available exclusively online through our website.

### Product Information

We strive to display as accurately as possible the colours and images of our products. We cannot guarantee that your monitor's display of any colour will be accurate.

### Pricing

Prices for our products are subject to change without notice. We reserve the right to modify or discontinue any product at any time.

### Orders

We reserve the right to refuse or cancel any order you place with us. We may limit or cancel quantities purchased per person, per household, or per order.

### Contact

Questions about the Terms of Service should be sent to hello@srimaccafes.in.`,
      ta: `## விதிமுறைகள் & நிபந்தனைகள்

கடைசியாகப் புதுப்பிக்கப்பட்டது: ஜனவரி 2025

ஸ்ரீமாக்காஃபிஸ்-க்கு வரவேற்கிறோம். எங்கள் இணையதளம் மற்றும் சேவைகளைப் பயன்படுத்துவதற்கான விதிகள் மற்றும் விதிமுறைகளை இவை விளக்குகின்றன.

### தொடர்பு கொள்ளுங்கள்

சேவை விதிமுறைகள் பற்றிய கேள்விகளை hello@srimaccafes.in என்ற முகவரிக்கு அனுப்ப வேண்டும்.`,
    },
  },
  {
    key: 'policy.shipping',
    content: {
      en: `## Shipping Policy

Last updated: January 2025

### Shipping Coverage

We ship across India. International shipping is not available at this time.

### Processing Time

Orders are processed within 1-2 business days. Orders placed on weekends or holidays will be processed the next business day.

### Shipping Methods & Delivery

- **Prepaid orders:** Free shipping across India
- **COD orders:** Shipping charges apply based on delivery zone

Estimated delivery time is 5-7 business days after dispatch, depending on your location.

### Tracking

Once your order is shipped, you will receive a tracking ID via email and WhatsApp to track your shipment.

### Contact

For shipping inquiries, contact hello@srimaccafes.in.`,
      ta: `## ஷிப்பிங் கொள்கை

கடைசியாகப் புதுப்பிக்கப்பட்டது: ஜனவரி 2025

### ஷிப்பிங் கவரேஜ்

இந்தியா முழுவதும் நாங்கள் ஷிப் செய்கிறோம். சர்வதேச ஷிப்பிங் தற்போது கிடைக்கவில்லை.

### தொடர்பு கொள்ளுங்கள்

ஷிப்பிங் விசாரணைகளுக்கு, hello@srimaccafes.in என்ற முகவரியில் எங்களைத் தொடர்பு கொள்ளுங்கள்.`,
    },
  },
  {
    key: 'policy.returns',
    content: {
      en: `## Return & Replacement Policy

Last updated: January 2025

### Eligibility

Due to the nature of our food products, we have a limited return policy. You may request a replacement if:

- The product arrived damaged or broken
- You received the wrong product
- The product is expired upon delivery

### Replacement Process

Contact us within 48 hours of delivery with your order ID and photos/video of the issue. An unboxing video is required for damage claims.

### Non-Returnable Items

Opened or consumed products cannot be returned. Custom logo-printed products are non-returnable unless defective.

### Contact

For return requests, contact hello@srimaccafes.in or use the Replacement Request feature in your order details.`,
      ta: `## திரும்பி வருதல் & மாற்றுக் கொள்கை

கடைசியாகப் புதுப்பிக்கப்பட்டது: ஜனவரி 2025

எங்கள் உணவுப் பொருட்களின் தன்மை காரணமாக, வரம்புக்குட்பட்ட திரும்பப் பெறும் கொள்கை உள்ளது.

### தொடர்பு கொள்ளுங்கள்

திரும்பப் பெறும் கோரிக்கைகளுக்கு, hello@srimaccafes.in என்ற முகவரியில் எங்களைத் தொடர்பு கொள்ளுங்கள்.`,
    },
  },
  {
    key: 'policy.refund',
    content: {
      en: `## Refund Policy

Last updated: January 2025

### Refund Eligibility

Refunds are issued only when a replacement cannot be fulfilled. If your replacement request is approved, you will receive a refund to your original payment method within 5-7 business days.

### Non-Refundable

Shipping charges are non-refundable. Orders cancelled before dispatch will receive a full refund.

### Contact

For refund inquiries, contact hello@srimaccafes.in.`,
      ta: `## பணம் திரும்பப் பெறும் கொள்கை

கடைசியாகப் புதுப்பிக்கப்பட்டது: ஜனவரி 2025

### தொடர்பு கொள்ளுங்கள்

பணம் திரும்பப் பெறும் விசாரணைகளுக்கு, hello@srimaccafes.in என்ற முகவரியில் எங்களைத் தொடர்பு கொள்ளுங்கள்.`,
    },
  },
  {
    key: 'policy.cancellation',
    content: {
      en: `## Cancellation Policy

Last updated: January 2025

### Order Cancellation

You may cancel your order before it is dispatched. Once the order is dispatched, cancellation is not possible.

### How to Cancel

Contact us at hello@srimaccafes.in with your order ID to request cancellation.

### Refund on Cancellation

If cancelled before dispatch, a full refund will be issued to your original payment method within 5-7 business days.`,
      ta: `## ரத்துசெய்யும் கொள்கை

கடைசியாகப் புதுப்பிக்கப்பட்டது: ஜனவரி 2025

உங்கள் ஆர்டரை அனுப்பப்படுவதற்கு முன் ரத்துசெய்யலாம்.

### தொடர்பு கொள்ளுங்கள்

ரத்துசெய்யும் கோரிக்கைக்கு, hello@srimaccafes.in என்ற முகவரியில் எங்களைத் தொடர்பு கொள்ளுங்கள்.`,
    },
  },
  {
    key: 'policy.disclaimer',
    content: {
      en: `## Disclaimer

Last updated: January 2025

The information provided on the Srimaccafes website is for general informational purposes only. All information is provided in good faith; however, we make no representation or warranty of any kind regarding the accuracy, adequacy, validity, reliability, or completeness of any information on the site.

External links on this site may lead to external websites not operated by us. We have no control over the content and nature of these sites.

Product images are for illustration purposes. Actual products may vary slightly in appearance.`,
      ta: `## மறுப்பு

கடைசியாகப் புதுப்பிக்கப்பட்டது: ஜனவரி 2025

ஸ்ரீமாக்காஃபிஸ் இணையதளத்தில் வழங்கப்படும் தகவல் பொதுவான தகவல் நோக்கங்களுக்கு மட்டுமே.`,
    },
  },
  {
    key: 'policy.food-safety-disclaimer',
    content: {
      en: `## Food Safety Disclaimer

Last updated: January 2025

Srimaccafes edible waffle cups are made from food-grade ingredients and are safe for consumption. However, please note the following:

- Our products are manufactured in a facility that also processes wheat, milk, and soy.
- Individuals with allergies to these ingredients should exercise caution.
- Custom logo printing uses food-safe edible ink approved for consumption.
- Storage instructions: Store in an airtight container in a cool and dry place. Keep away from moisture and direct sunlight.
- Shelf life: 30 days from the date of manufacture when stored as directed.

For any food safety concerns, contact us at srimaccafes@gmail.com.`,
      ta: `## உணவு பாதுகாப்பு மறுப்பு

கடைசியாகப் புதுப்பிக்கப்பட்டது: ஜனவரி 2025

ஸ்ரீமாக்காஃபிஸ் சாப்பிடக்கூடிய வாஃபிள் கோப்பைகள் உணவு-தர பொருட்களில் இருந்து தயாரிக்கப்படுகின்றன.

- கோதுமை, பால் மற்றும் சோயா ஆகியவற்றை செயலாக்கும் வசதியில் எங்கள் தயாரிப்புகள் தயாரிக்கப்படுகின்றன.
- இந்த பொருட்களுக்கு ஒவ்வாமை உள்ள நபர்கள் எச்சரிக்கையாக இருக்க வேண்டும்.
- சேமிப்பு வழிகாட்டுதல்கள்: குளிர்ந்த மற்றும் உலர்ந்த இடத்தில் காற்று புகாத பாத்திரத்தில் வைக்கவும்.

உணவு பாதுகாப்பு தொடர்பான கவலைகளுக்கு, srimaccafes@gmail.com என்ற முகவரியில் எங்களைத் தொடர்பு கொள்ளுங்கள்.`,
    },
  },
  {
    key: 'policy.cod-policy',
    content: {
      en: `## Cash on Delivery (COD) Policy

Last updated: January 2025

### COD Availability

Cash on Delivery is available for select pin codes across India. You can check COD availability at checkout by entering your delivery pin code.

### COD Charges

A nominal COD handling fee may apply. Prepaid orders enjoy free shipping across India.

### How COD Works

1. Place your order online and select "Cash on Delivery" as your payment method.
2. Pay the full order amount in cash to the delivery partner at the time of delivery.
3. Please keep the exact change ready as delivery partners may not carry change.

### COD Limitations

COD orders may have a maximum order value limit. For orders exceeding this limit, please choose prepaid payment.

### Contact

For COD-related queries, contact us at srimaccafes@gmail.com.`,
      ta: `## கேஷ் ஆன் டெலிவரி (COD) கொள்கை

கடைசியாகப் புதுப்பிக்கப்பட்டது: ஜனவரி 2025

### கோட் கிடைப்பு

இந்தியா முழுவதும் தேர்ந்தெடுக்கப்பட்ட பின் குறியீடுகளுக்கு கேஷ் ஆன் டெலிவரி கிடைக்கிறது.

### தொடர்பு கொள்ளுங்கள்

COD தொடர்பான கேள்விகளுக்கு, srimaccafes@gmail.com என்ற முகவரியில் எங்களைத் தொடர்பு கொள்ளுங்கள்.`,
    },
  },
  {
    key: 'about.content',
    content: {
      en: `## Our Story

Founded in Chennai, Srimaccafes was born from a simple idea: enjoy your favourite beverage and then eat the cup. Our eco-friendly edible waffle cups are 100% biodegradable, made from premium ingredients, and customisable with your brand logo in food-safe edible ink.

From a small kitchen experiment to pan-India delivery, we've served thousands of happy customers — cafés, restaurants, corporates, and home users alike.

## Our Values

- **Sustainability:** Every cup is compostable. No plastic, no waste.
- **Quality:** Premium waffle, fresh ingredients, 30-day shelf life.
- **Partnership:** We work with B2B clients to create custom branded cups at scale.`,
      ta: `## எங்கள் கதை

சென்னையில் நிறுவப்பட்ட ஸ்ரீமாக்காஃபிஸ், ஒரு எளிய யோசனையில் இருந்து உருவானது: உங்கள் பிடித்த பானத்தை அனுபவித்துவிட்டு, கோப்பையைச் சாப்பிடுங்கள்.

சிறிய சமையலறை சோதனையில் இருந்து இந்தியா முழுவதும் டெலிவரி வரை, ஆயிரக்கணக்கான மகிழ்ச்சியான வாடிக்கையாளர்களுக்கு சேவை செய்துள்ளோம்.`,
    },
  },
  {
    key: 'homepage.highlights',
    content: {
      en: JSON.stringify([
        { icon: 'Leaf', title: 'Eco-Friendly', description: '100% biodegradable and sustainable materials' },
        { icon: 'Utensils', title: '100% Edible', description: 'Made from premium waffle — enjoy after your drink' },
        { icon: 'Truck', title: 'Pan India Delivery', description: 'Free shipping on prepaid orders across India' },
        { icon: 'Clock', title: '30-Day Shelf Life', description: 'Fresh products with extended shelf life' },
        { icon: 'Palette', title: 'Custom Logo Printing', description: 'Personalize with your brand logo in edible ink' },
      ]),
      ta: JSON.stringify([
        { icon: 'Leaf', title: 'சுற்றுச்சூழல் நட்பு', description: '100% உயிர்ச்சிதையக்கூடிய மற்றும் நிலையான பொருட்கள்' },
        { icon: 'Utensils', title: '100% சாப்பிடக்கூடியது', description: 'உயர்தர வாஃபிளில் இருந்து தயாரிக்கப்படுகிறது' },
        { icon: 'Truck', title: 'இந்தியா முழுவதும் டெலிவரி', description: 'முன்பதிவு செய்யப்பட்ட ஆர்டர்களுக்கு இலவச ஷிப்பிங்' },
        { icon: 'Clock', title: '30 நாள் ஆயுள்', description: 'நீட்டிக்கப்பட்ட ஆயுட்காலத்துடன் புதிய தயாரிப்புகள்' },
        { icon: 'Palette', title: 'தனிப்பயன் லோகோ பிரிண்டிங்', description: 'சாப்பிடக்கூடிய மையில் உங்கள் பிராண்ட் லோகோவை தனிப்பயனாக்குங்கள்' },
      ]),
    },
  },
];

async function seed() {
  console.log('Seeding CMS content...');

  for (const item of CMS_SEEDS) {
    await prisma.cMSContent.upsert({
      where: { key: item.key },
      create: { key: item.key, content: item.content },
      update: { content: item.content },
    });
    console.log(`  ✓ ${item.key}`);
  }

  console.log(`\nDone — ${CMS_SEEDS.length} CMS entries upserted.`);
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
