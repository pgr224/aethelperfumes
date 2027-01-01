const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const pages = [
    {
      title: 'Our Story',
      slug: 'about-us',
      content: '<h2>The Essence of AETHEL PARFUMS</h2><p>AETHEL PARFUMS unites royal heritage with modern haute parfumerie. Every extrait de parfum is crafted for enduring projection and pan-India delivery.</p>'
    },
    {
      title: 'Terms & Conditions',
      slug: 'terms-conditions',
      content: '<h2>Terms of Service</h2><p>By accessing AETHEL PARFUMS, you agree to our terms. Physical orders ship exclusively within India; global visitors may browse our online catalogue.</p>'
    },
    {
      title: 'Shipping & Returns',
      slug: 'shipping-returns',
      content: '<h2>Shipping Information (India Only)</h2><p>We currently deliver exclusively to serviceable PIN codes across India via Delhivery, Shiprocket, and India Post SpeedPost.</p>'
    },
    {
      title: 'Privacy Policy',
      slug: 'privacy-policy',
      content: '<h2>Privacy Policy</h2><p>We respect your privacy and handle your data transparently, including disclosures for analytics and Google AdSense advertising cookies.</p>'
    },
    {
      title: 'Cookie Policy',
      slug: 'cookie-policy',
      content: '<h2>Cookie Policy</h2><p>We use essential, analytics, and optional advertising cookies. You can manage preferences at any time via your browser settings.</p>'
    },
    {
      title: 'Disclaimer',
      slug: 'disclaimer',
      content: '<h2>Disclaimer</h2><p>Editorial content is provided for informational purposes. Scent longevity varies by skin chemistry and climate.</p>'
    }
  ];

  for (const page of pages) {
    await prisma.staticPage.upsert({
      where: { slug: page.slug },
      update: {},
      create: page
    });
  }

  console.log('Static pages seeded.');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
