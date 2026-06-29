import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL,
    },
  },
});

async function main() {
  console.log('🌱 Seeding Bold City Tech Hub database...\n');

  // ─── Categories ───────────────────────────────────────────────
  console.log('📁 Creating categories...');

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'web-software' },
      update: {},
      create: { name: 'Web & Software', slug: 'web-software', description: 'Websites, systems, and custom applications', iconName: 'Globe', sortOrder: 1 },
    }),
    prisma.category.upsert({
      where: { slug: 'design-branding' },
      update: {},
      create: { name: 'Design & Branding', slug: 'design-branding', description: 'Logos, graphics, and visual identity', iconName: 'Palette', sortOrder: 2 },
    }),
    prisma.category.upsert({
      where: { slug: 'ai-productivity' },
      update: {},
      create: { name: 'AI & Productivity', slug: 'ai-productivity', description: 'AI tools and productivity solutions', iconName: 'Bot', sortOrder: 3 },
    }),
    prisma.category.upsert({
      where: { slug: 'digital-subscriptions' },
      update: {},
      create: { name: 'Digital Subscriptions', slug: 'digital-subscriptions', description: 'Streaming and cloud services', iconName: 'Play', sortOrder: 4 },
    }),
    prisma.category.upsert({
      where: { slug: 'connectivity' },
      update: {},
      create: { name: 'Connectivity', slug: 'connectivity', description: 'VPN, eSIM, and mobile solutions', iconName: 'Wifi', sortOrder: 5 },
    }),
    prisma.category.upsert({
      where: { slug: 'social-media' },
      update: {},
      create: { name: 'Social Media', slug: 'social-media', description: 'Accounts, management, and growth', iconName: 'Share2', sortOrder: 6 },
    }),
    prisma.category.upsert({
      where: { slug: 'accounts-numbers' },
      update: {},
      create: { name: 'Accounts & Numbers', slug: 'accounts-numbers', description: 'Verification and account services', iconName: 'Hash', sortOrder: 7 },
    }),
    prisma.category.upsert({
      where: { slug: 'hardware' },
      update: {},
      create: { name: 'Hardware', slug: 'hardware', description: 'Laptops and devices', iconName: 'Laptop', sortOrder: 8 },
    }),
  ]);

  console.log(`   ✅ ${categories.length} categories created`);

  // ─── Services ─────────────────────────────────────────────────
  console.log('🛍️  Creating services...');

  const webCat = categories.find((c) => c.slug === 'web-software')!;
  const designCat = categories.find((c) => c.slug === 'design-branding')!;
  const aiCat = categories.find((c) => c.slug === 'ai-productivity')!;
  const subCat = categories.find((c) => c.slug === 'digital-subscriptions')!;
  const connCat = categories.find((c) => c.slug === 'connectivity')!;
  const socialCat = categories.find((c) => c.slug === 'social-media')!;
  const acctCat = categories.find((c) => c.slug === 'accounts-numbers')!;

  const servicesData = [
    // Web & Software
    { categoryId: webCat.id, name: 'Website Development', slug: 'website-development', shortDescription: 'Professional websites built to impress and convert.', description: 'We design and develop fully responsive, modern websites tailored to your business needs. From landing pages to full multi-page sites with CMS integration.', price: 500, deliveryDays: 7, isFeatured: true, requiresFiles: true, sortOrder: 1 },
    { categoryId: webCat.id, name: 'School Management System', slug: 'school-management-system', shortDescription: 'Complete digital management solution for schools.', description: 'A comprehensive school management system covering student records, attendance, grades, and more. Built for Ghanaian schools with local requirements in mind.', price: 1500, deliveryDays: 21, isFeatured: true, requiresFiles: true, sortOrder: 2 },
    { categoryId: webCat.id, name: 'Custom Web Application', slug: 'custom-web-application', shortDescription: 'Bespoke web apps built to your exact specification.', description: 'Have a unique idea? We build custom web applications from scratch using modern technologies. Includes planning, design, development, and deployment.', price: 1000, deliveryDays: 14, requiresFiles: true, sortOrder: 3 },
    { categoryId: webCat.id, name: 'Website Maintenance', slug: 'website-maintenance', shortDescription: 'Keep your existing website updated and running smoothly.', description: 'Monthly website maintenance including content updates, plugin updates, security checks, and performance monitoring.', price: 150, deliveryDays: 2, sortOrder: 4 },
    { categoryId: webCat.id, name: 'Software Installation', slug: 'software-installation', shortDescription: 'Remote installation of any software on your device.', description: 'Professional remote software installation service. Includes troubleshooting and basic configuration.', price: 30, deliveryDays: 1, sortOrder: 5 },
    { categoryId: webCat.id, name: 'Microsoft Office Installation', slug: 'microsoft-office-installation', shortDescription: 'Genuine Microsoft Office installed and activated.', description: 'Full Microsoft Office suite installation including Word, Excel, PowerPoint, and Outlook. Remote installation with lifetime activation.', price: 80, deliveryDays: 1, isFeatured: true, sortOrder: 6 },
    // Design
    { categoryId: designCat.id, name: 'Graphic Design', slug: 'graphic-design', shortDescription: 'Logos, flyers, banners, and visual content for your brand.', description: 'Professional graphic design services for all your needs — logos, business cards, social media graphics, banners, and marketing materials.', price: 80, deliveryDays: 3, isFeatured: true, requiresFiles: true, sortOrder: 1 },
    { categoryId: designCat.id, name: 'Business Branding', slug: 'business-branding', shortDescription: 'Complete brand identity package for your business.', description: 'Full business branding package including logo, color palette, typography, brand guide, business card, and letterhead design.', price: 300, deliveryDays: 7, requiresFiles: true, sortOrder: 2 },
    // AI
    { categoryId: aiCat.id, name: 'AI Productivity Solutions', slug: 'ai-productivity-solutions', shortDescription: 'Set up AI tools to automate your business workflows.', description: 'We identify, set up, and configure AI tools tailored to your business operations — saving time and reducing manual work.', price: 200, deliveryDays: 5, sortOrder: 1 },
    { categoryId: aiCat.id, name: 'AI Consultation', slug: 'ai-consultation', shortDescription: '1-on-1 session to explore how AI can transform your work.', description: 'One hour AI consultation call with our expert. We analyse your business processes and recommend the best AI tools and strategies.', price: 50, deliveryDays: 2, sortOrder: 2 },
    // Subscriptions
    { categoryId: subCat.id, name: 'Netflix Subscription', slug: 'netflix-subscription', shortDescription: 'Netflix Premium shared plan — movies & series.', description: 'Access to Netflix Premium with 4K streaming. Shared slot on a managed account. 1 month plan.', price: 25, deliveryDays: 1, isFeatured: true, sortOrder: 1 },
    { categoryId: subCat.id, name: 'Spotify Premium', slug: 'spotify-premium', shortDescription: 'Spotify Premium — unlimited music, ad-free.', description: 'Spotify Premium for 1 month. Ad-free listening, offline downloads, and unlimited skips. Individual account upgrade.', price: 15, deliveryDays: 1, sortOrder: 2 },
    { categoryId: subCat.id, name: 'Apple Music', slug: 'apple-music', shortDescription: 'Apple Music — 90M+ songs, ad-free.', description: '1 month Apple Music subscription. Full catalogue access with Dolby Atmos spatial audio.', price: 15, deliveryDays: 1, sortOrder: 3 },
    { categoryId: subCat.id, name: 'Cloud Storage', slug: 'cloud-storage', shortDescription: 'Extra cloud storage for Google One or iCloud.', description: 'Additional cloud storage for your Google or Apple account. 100GB–2TB plans available. Specify in your order notes.', price: 20, deliveryDays: 1, sortOrder: 4 },
    // Connectivity
    { categoryId: connCat.id, name: 'VPN Service', slug: 'vpn-service', shortDescription: 'Secure VPN for private, unrestricted browsing.', description: 'Premium VPN account setup for secure and private internet browsing. Works on all devices. 1 month plan.', price: 20, deliveryDays: 1, sortOrder: 1 },
    { categoryId: connCat.id, name: 'eSIM Service', slug: 'esim-service', shortDescription: 'International eSIM for travel — activate instantly.', description: 'Digital SIM card for international travel. Specify your destination country and data requirement in order notes.', price: 35, deliveryDays: 1, sortOrder: 2 },
    // Social Media
    { categoryId: socialCat.id, name: 'Social Media Management', slug: 'social-media-management', shortDescription: 'Monthly social media management for your business.', description: 'Full social media management including content creation, posting, and engagement. Covers Instagram, Facebook, TikTok, and X.', price: 250, deliveryDays: 3, requiresFiles: true, sortOrder: 1 },
    { categoryId: socialCat.id, name: 'TikTok Account', slug: 'tiktok-account', shortDescription: 'Aged TikTok account ready for content creation.', description: 'Aged TikTok account with full access. Delivered within 24 hours with login credentials.', price: 15, deliveryDays: 1, sortOrder: 2 },
    { categoryId: socialCat.id, name: 'Facebook Page', slug: 'facebook-page', shortDescription: 'Ready-to-use Facebook Page for your business.', description: 'A set-up Facebook Business Page with cover photo, profile picture, and basic info filled in. Specify your business details in notes.', price: 20, deliveryDays: 1, requiresFiles: true, sortOrder: 3 },
    // Accounts & Numbers
    { categoryId: acctCat.id, name: 'Foreign Verification Number', slug: 'foreign-verification-number', shortDescription: 'Virtual number for SMS verification on any platform.', description: 'Foreign virtual phone numbers for SMS verification on platforms like WhatsApp, Telegram, Instagram, and more. Specify the platform in notes.', price: 10, deliveryDays: 1, sortOrder: 1 },
  ];

  let serviceCount = 0;
  for (const s of servicesData) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: s,
    });
    serviceCount++;
  }
  console.log(`   ✅ ${serviceCount} services created`);

  // ─── FAQs ─────────────────────────────────────────────────────
  console.log('❓ Creating FAQs...');

  const faqs = [
    { question: 'How do I place an order?', answer: 'Create a free account, browse our services, click "Order Now" on any service, fill in your requirements, and submit. You can track your order in real time from your dashboard.', category: 'Orders', sortOrder: 1 },
    { question: 'How long does delivery take?', answer: 'Delivery times vary by service — from 1 hour for digital accounts to 21 days for custom software. Each service clearly shows its estimated delivery time before you order.', category: 'Orders', sortOrder: 2 },
    { question: 'How do I pay?', answer: 'Currently we accept manual payments via bank transfer or mobile money. Our team will contact you with payment details after your order is confirmed. Stripe card payments are coming soon.', category: 'Payments', sortOrder: 3 },
    { question: 'Can I get a refund?', answer: 'Refunds are available within 24 hours of ordering if work has not started. For digital products that have been delivered, refunds are not available. Contact our support team for any issues.', category: 'Payments', sortOrder: 4 },
    { question: 'How do I track my order?', answer: 'Log in to your dashboard and go to "My Orders". Every order shows its current status with a full timeline. You will also receive notifications whenever your order status changes.', category: 'Orders', sortOrder: 5 },
    { question: 'What if I need to upload files?', answer: 'Some services (like design work) require you to upload files. After placing your order, you can upload files directly from the order detail page in your dashboard.', category: 'Technical', sortOrder: 6 },
    { question: 'Are your subscriptions safe?', answer: 'Yes. All digital subscriptions are managed securely. We never ask for your personal account passwords. Shared plan slots are carefully managed to ensure quality and continuity.', category: 'Services', sortOrder: 7 },
    { question: 'Do you offer custom pricing for bulk orders?', answer: 'Yes. If you need multiple services or have a large project, contact us via our support ticket system or the contact page for a custom quote.', category: 'Payments', sortOrder: 8 },
  ];

  for (const faq of faqs) {
    await prisma.fAQ.upsert({
      where: { id: faq.question },
      update: {},
      create: faq,
    }).catch(() =>
      prisma.fAQ.create({ data: faq })
    );
  }
  console.log(`   ✅ ${faqs.length} FAQs created`);

  // ─── Testimonials ─────────────────────────────────────────────
  console.log('⭐ Creating testimonials...');

  const testimonials = [
    { name: 'Kwame Asante', role: 'Business Owner', company: 'Asante Enterprises', content: 'Bold City built my business website in under a week and it looks incredible. The order tracking made the whole process stress-free. Highly recommend!', rating: 5, sortOrder: 1 },
    { name: 'Abena Mensah', role: 'School Administrator', company: 'Excel Preparatory School', content: "The school management system they built for us has completely transformed how we run our school. Student records, attendance, grades — all in one place.", rating: 5, sortOrder: 2 },
    { name: 'Kofi Boateng', role: 'Freelancer', content: 'I ordered a logo and branding package and got back exactly what I envisioned. Communication was easy through the portal and delivery was on time.', rating: 5, sortOrder: 3 },
    { name: 'Ama Darko', role: 'Content Creator', content: 'Got my Netflix and Spotify sorted in under an hour. The dashboard makes it super easy to manage everything. Will definitely be ordering more services.', rating: 5, sortOrder: 4 },
  ];

  for (const t of testimonials) {
    await prisma.testimonial.create({ data: t }).catch(() => {});
  }
  console.log(`   ✅ ${testimonials.length} testimonials created`);

  // ─── Default Settings ──────────────────────────────────────────
  console.log('⚙️  Creating default settings...');

  const settings = [
    { key: 'site_name', value: 'Bold City Tech Hub', group: 'general' },
    { key: 'site_tagline', value: 'Your One-Stop Digital Solutions Hub', group: 'general' },
    { key: 'contact_email', value: 'hello@boldcitytechhub.com', group: 'contact' },
    { key: 'currency', value: 'GHS', group: 'general' },
    { key: 'maintenance_mode', value: 'false', group: 'system' },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }
  console.log(`   ✅ ${settings.length} settings created`);

  console.log('\n✨ Database seeded successfully!');
  console.log('\nNext steps:');
  console.log('  1. Create an admin user in Supabase Auth');
  console.log('  2. Update their role to ADMIN or SUPER_ADMIN in the users table');
  console.log('  3. Run: pnpm dev\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
