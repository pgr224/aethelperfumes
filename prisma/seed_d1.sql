-- ============================================================
-- AETHEL PARFUMS - Idempotent Production D1 Seed SQL
-- ============================================================

-- 1. Seed Admin User (admin@aethel.com / aethel2026)
INSERT INTO "User" ("email", "password", "name", "firstName", "lastName", "role", "referralTier", "referralBalance", "refEmailNotifications", "refWhatsAppNotifications", "createdAt")
VALUES ('admin@aethel.com', '$2b$10$eOMwG8Yxyzmqh07vYd1dqOWqjrxJt8DaFvsH9H3857WioN46ekULG', 'Aethel Admin', 'Aethel', 'Admin', 'admin', 'BRONZE', 0, 1, 1, CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;

UPDATE "User"
SET
  "password" = '$2b$10$eOMwG8Yxyzmqh07vYd1dqOWqjrxJt8DaFvsH9H3857WioN46ekULG',
  "name" = 'Aethel Admin',
  "role" = 'admin',
  "referralTier" = 'BRONZE'
WHERE "email" = 'admin@aethel.com';

-- 2. Site Settings (INR, India-only delivery, AETHEL branding)
INSERT INTO "SiteSetting" ("key", "value") VALUES ('site_name', 'AETHEL PARFUMS')
  ON CONFLICT ("key") DO UPDATE SET "value" = 'AETHEL PARFUMS';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('tagline', 'Secret for a Luxurious Life')
  ON CONFLICT ("key") DO UPDATE SET "value" = 'Secret for a Luxurious Life';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('currency', 'INR')
  ON CONFLICT ("key") DO UPDATE SET "value" = 'INR';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('currencySymbol', '₹')
  ON CONFLICT ("key") DO UPDATE SET "value" = '₹';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('currency_symbol', '₹')
  ON CONFLICT ("key") DO UPDATE SET "value" = '₹';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('freeShippingThreshold', '2500')
  ON CONFLICT ("key") DO UPDATE SET "value" = '2500';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('shippingDomestic', '0')
  ON CONFLICT ("key") DO UPDATE SET "value" = '0';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('sampleShippingRate', '99')
  ON CONFLICT ("key") DO UPDATE SET "value" = '99';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('shippingCountryOnly', 'IN')
  ON CONFLICT ("key") DO UPDATE SET "value" = 'IN';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('contactEmail', 'concierge@aethelparfums.com')
  ON CONFLICT ("key") DO UPDATE SET "value" = 'concierge@aethelparfums.com';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('featuredTitle', 'AETHEL Royal Lineup')
  ON CONFLICT ("key") DO UPDATE SET "value" = 'AETHEL Royal Lineup';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('featuredSubtitle', 'Secret for a Luxurious Life')
  ON CONFLICT ("key") DO UPDATE SET "value" = 'Secret for a Luxurious Life';
INSERT INTO "SiteSetting" ("key", "value") VALUES ('upiId', 'aethelparfums@upi')
  ON CONFLICT ("key") DO UPDATE SET "value" = 'aethelparfums@upi';

-- 3. Categories (4 Aethel Collections)
INSERT INTO "Category" ("name", "slug", "description", "image", "productCount", "createdAt")
VALUES
  ('Kings Collection', 'kings-collection', 'Noble and commanding extraits inspired by legendary sovereigns.', '/images/aethel/kings_banner.png', 5, CURRENT_TIMESTAMP),
  ('Queens Collection', 'queens-collection', 'Ethereal and regal florals composed for the modern royal.', '/images/aethel/queens_banner.png', 5, CURRENT_TIMESTAMP),
  ('Kingdom Mystics Collection', 'kingdom-mystics-collection', 'Mysterious nocturnal blends of rare resins, oud, and spice.', '/images/aethel/mystics_banner.png', 5, CURRENT_TIMESTAMP),
  ('Noble Court Collection', 'noble-court-collection', 'Refined citrus, leather, and verdant woods for distinguished presence.', '/images/aethel/noble_banner.png', 5, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE SET
  "name" = excluded."name",
  "description" = excluded."description",
  "image" = excluded."image",
  "productCount" = excluded."productCount";

-- 4. Products (20 Aethel Extrait de Parfum fragrances)
INSERT INTO "Product" ("name", "slug", "description", "shortDesc", "price", "images", "categoryId", "notes", "volume", "stock", "inStock", "featured", "badge", "rating", "reviewCount", "createdAt")
VALUES
  -- Kings Collection (3D AETHEL-branded renders)
  ('ATHELSTAN', 'athelstan-imperial-oud', 'A majestic extrait blending aged imperial oud, warm saffron, and regal spices. Crafted for enduring presence. Pan-India delivery available.', 'Imperial Oud · Saffron · Spices', 3499, '["/images/aethel/athelstan.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kings-collection' LIMIT 1), 'Top: Saffron, Cardamom | Heart: Imperial Oud, Smoked Cedar | Base: Amber Resin, Musk', '100ml', 100, 1, 1, 'bestseller', 4.9, 128, CURRENT_TIMESTAMP),
  ('UHTRED', 'uhtred-warrior-smoke', 'A bold, smoky extrait evoking charred oak, black incense, and raw warrior spirit.', 'Warrior Smoke · Incense · Charred Oak', 3299, '["/images/aethel/uhtred.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kings-collection' LIMIT 1), 'Top: Black Pepper, Birch Tar | Heart: Smoked Incense, Labdanum | Base: Charred Oak, Vetiver', '100ml', 100, 1, 1, 'bestseller', 4.8, 96, CURRENT_TIMESTAMP),
  ('ATHELRED', 'athelred-dark-amber', 'Deep dark amber notes layered with ancient resins and gilded spice for evening wear.', 'Dark Amber · Ancient Resins', 3199, '["/images/aethel/athelred.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kings-collection' LIMIT 1), 'Top: Bergamot, Clove | Heart: Dark Amber, Myrrh | Base: Benzoin, Sandalwood', '100ml', 100, 1, 1, NULL, 4.8, 74, CURRENT_TIMESTAMP),
  ('ATHELWALD', 'athelwald-iron-wood', 'Cool metallic accords meet warm aged oak and cedar in a striking, architectural composition.', 'Iron Wood · Aged Oak · Cedar', 3199, '["/images/aethel/athelwald.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kings-collection' LIMIT 1), 'Top: Juniper Berry, Elemi | Heart: Iron Accord, Aged Oak | Base: Cedarwood, Moss', '100ml', 100, 1, 1, NULL, 4.7, 63, CURRENT_TIMESTAMP),
  ('ATHELRIC', 'athelric-noble-vetiver', 'Earthbound royal vetiver refined with crisp citrus and warm woods for the highest courts.', 'Noble Vetiver · Bergamot · Woods', 2999, '["/images/aethel/athelric.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kings-collection' LIMIT 1), 'Top: Calabrian Bergamot, Neroli | Heart: Bourbon Vetiver, Iris | Base: Patchouli, White Musk', '100ml', 100, 1, 1, 'new', 4.8, 52, CURRENT_TIMESTAMP),

  -- Queens Collection
  ('ATHELFLAED', 'athelflaed-velvet-amber', 'Soft yet commanding velvet amber lifted by warm peach blossom and silky floral undertones.', 'Velvet Amber · Floral Musk', 3299, '["/images/aethel/athelflaed.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'queens-collection' LIMIT 1), 'Top: Mandarin, White Peach | Heart: Velvet Amber, Magnolia | Base: Vanilla Bean, Sandalwood', '100ml', 100, 1, 1, 'new', 4.9, 84, CURRENT_TIMESTAMP),
  ('ATHELWYN', 'athelwyn-golden-musk', 'Luminous golden musk that shimmers warmly on the skin with honeyed white florals and soft pink pepper.', 'Golden Musk · White Florals', 3199, '["/images/aethel/athelwyn.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'queens-collection' LIMIT 1), 'Top: Pear, Pink Pepper | Heart: White Blossom, Honey | Base: Golden Musk, Cashmere Wood', '100ml', 100, 1, 1, NULL, 4.8, 69, CURRENT_TIMESTAMP),
  ('ATHELGIFU', 'athelgifu-royal-jasmine', 'Intoxicating royal jasmine absolute layered with creamy sandalwood, green tea, and sunlit neroli.', 'Royal Jasmine · Neroli', 3299, '["/images/aethel/athelgifu.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'queens-collection' LIMIT 1), 'Top: Neroli, Green Tea | Heart: Sambac Jasmine, Tuberose | Base: Sandalwood, Soft Amber', '100ml', 100, 1, 0, NULL, 4.8, 57, CURRENT_TIMESTAMP),
  ('ATHELTHRYTH', 'athelthryth-sacred-lily', 'Purity and quiet power combined in a luminous sacred lily and white iris bouquet.', 'Sacred Lily · White Iris', 2999, '["/images/aethel/athelthryth.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'queens-collection' LIMIT 1), 'Top: Aldehydes, Pear | Heart: Sacred Lily, Orris | Base: White Musk, Cedar', '100ml', 100, 1, 0, NULL, 4.7, 45, CURRENT_TIMESTAMP),
  ('ATHELBURG', 'athelburg-crimson-rose', 'A deep, passionate crimson rose extrait wrapped in dark velvet woods, saffron threads, and spiced amber.', 'Crimson Rose · Velvet Woods', 3399, '["/images/aethel/athelburg.jpg"]', (SELECT "id" FROM "Category" WHERE "slug" = 'queens-collection' LIMIT 1), 'Top: Lychee, Saffron | Heart: Crimson Rose, Peony | Base: Oud, Patchouli', '100ml', 100, 1, 0, 'new', 4.9, 61, CURRENT_TIMESTAMP),

  -- Kingdom Mystics Collection
  ('ATHEL NOIR', 'athel-noir-midnight-oud', 'Dark nocturnal oud distilled with smoked plum, black rose, and temple incense for commanding after-dark sillage. Individual bottle photography refreshes alongside collection set pricing (20% off any 3+ Mystics).', 'Midnight Oud · Black Rose · Incense', 3599, '["/images/aethel/mystics_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kingdom-mystics-collection' LIMIT 1), 'Top: Smoked Plum, Black Pepper, Bergamot | Heart: Midnight Oud, Black Rose, Clove | Base: Temple Incense, Dark Leather, Labdanum', '100ml', 100, 1, 1, 'bestseller', 4.9, 102, CURRENT_TIMESTAMP),
  ('ATHEL AUREA', 'athel-aurea-golden-amber', 'The mystical radiance of molten golden amber infused with Kashmiri saffron, Turkish rose, and roasted tonka bean.', 'Golden Amber · Saffron · Tonka', 3399, '["/images/aethel/mystics_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kingdom-mystics-collection' LIMIT 1), 'Top: Kashmiri Saffron, Bitter Orange, Nutmeg | Heart: Molten Amber, Labdanum, Turkish Rose | Base: Roasted Tonka, Madagascar Vanilla, Sandalwood', '100ml', 100, 1, 1, 'new', 4.8, 54, CURRENT_TIMESTAMP),
  ('ATHEL OBSIDIAN', 'athel-obsidian-dark-resin', 'Volcanic dark resin and sacred olibanum smoke anchored by guaiac wood and ambergris for enigmatic twilight presence.', 'Volcanic Resin · Olibanum · Guaiac', 3499, '["/images/aethel/mystics_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kingdom-mystics-collection' LIMIT 1), 'Top: Elemi, Coriander Seed, Black Cardamom | Heart: Obsidian Resin, Sacred Olibanum, Myrrh | Base: Guaiac Wood, Ambergris Accord, Dark Patchouli', '100ml', 100, 1, 0, NULL, 4.7, 48, CURRENT_TIMESTAMP),
  ('ATHEL EMBER', 'athel-ember-smoked-vanilla', 'Rich Madagascar bourbon vanilla tempered by smoldering cedarwood, myrrh, and freshly crushed green cardamom.', 'Smoked Vanilla · Cardamom · Cedar', 3299, '["/images/aethel/mystics_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kingdom-mystics-collection' LIMIT 1), 'Top: Green Cardamom, Ceylon Cinnamon, Pink Pepper | Heart: Smoked Bourbon Vanilla, Myrrh, Roasted Chestnut | Base: Warm Amber, Charred Cedarwood, Cashmere Musk', '100ml', 100, 1, 0, 'bestseller', 4.9, 77, CURRENT_TIMESTAMP),
  ('ATHEL FROST', 'athel-frost-frozen-lavender', 'Crisp glacier-cooled French lavender and icy mint anchored by smooth silver musk, vetiver, and white cedar.', 'Frozen Lavender · Icy Mint · Silver Musk', 2999, '["/images/aethel/mystics_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'kingdom-mystics-collection' LIMIT 1), 'Top: Glacier Mint, Calabrian Bergamot, Juniper | Heart: Frozen French Lavender, Clary Sage, Orris | Base: Silver Musk, Crisp Vetiver, White Cedar', '100ml', 100, 1, 0, 'new', 4.7, 41, CURRENT_TIMESTAMP),

  -- Noble Court Collection
  ('ATHEL CROWN', 'athel-crown-royal-citrus', 'Bright, zesty royal citrus with Italian bergamot, neroli, and polished white woods.', 'Royal Citrus · Neroli', 2899, '["/images/aethel/noble_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'noble-court-collection' LIMIT 1), 'Top: Bergamot, Amalfi Lemon | Heart: Neroli, Petitgrain | Base: White Cedar, Musk', '100ml', 100, 1, 0, NULL, 4.8, 66, CURRENT_TIMESTAMP),
  ('ATHEL GOLD', 'athel-gold-golden-rose', 'Luminous rose petals bathed in golden nectar, saffron threads, and warm musk.', 'Golden Rose · Saffron', 3299, '["/images/aethel/noble_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'noble-court-collection' LIMIT 1), 'Top: Bergamot, Saffron | Heart: Golden Rose, Jasmine | Base: Amber, White Musk', '100ml', 100, 1, 0, NULL, 4.8, 59, CURRENT_TIMESTAMP),
  ('ATHEL KNIGHT', 'athel-knight-leather-vetiver', 'Refined suede leather balanced with earthy vetiver and crisp juniper.', 'Leather · Vetiver · Juniper', 3399, '["/images/aethel/noble_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'noble-court-collection' LIMIT 1), 'Top: Juniper, Black Pepper | Heart: Suede Leather, Iris | Base: Vetiver, Oakmoss', '100ml', 100, 1, 0, NULL, 4.8, 62, CURRENT_TIMESTAMP),
  ('ATHEL FOREST', 'athel-forest-emerald-woods', 'Lush emerald pine, cypress, and ancient moss capturing the royal woodlands.', 'Emerald Woods · Cypress', 2999, '["/images/aethel/noble_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'noble-court-collection' LIMIT 1), 'Top: Pine Needle, Galbanum | Heart: Cypress, Cedar | Base: Oakmoss, Vetiver', '100ml', 100, 1, 0, NULL, 4.7, 44, CURRENT_TIMESTAMP),
  ('ATHEL LEGACY', 'athel-legacy-amber-crown', 'A timeless signature of royal amber, spiced woods, and warm vanilla resin.', 'Amber Crown · Spiced Woods', 3499, '["/images/aethel/noble_banner.png"]', (SELECT "id" FROM "Category" WHERE "slug" = 'noble-court-collection' LIMIT 1), 'Top: Cardamom, Mandarin | Heart: Amber Crown, Cinnamon | Base: Sandalwood, Vanilla', '100ml', 100, 1, 1, 'bestseller', 4.9, 91, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE SET
  "name" = excluded."name",
  "description" = excluded."description",
  "shortDesc" = excluded."shortDesc",
  "price" = excluded."price",
  "images" = excluded."images",
  "categoryId" = excluded."categoryId",
  "notes" = excluded."notes",
  "volume" = excluded."volume",
  "featured" = excluded."featured";

-- 5. AdSense-Compliant Legal & Policy Pages
INSERT INTO "StaticPage" ("title", "slug", "content", "updatedAt")
VALUES
  ('Privacy Policy', 'privacy-policy', '<h2>Privacy Policy — AETHEL PARFUMS</h2><p>Last updated: December 2026. AETHEL PARFUMS respects your privacy and is committed to protecting personal information collected when you browse our catalogue or place an order within India.</p><h3>Information We Collect</h3><p>We collect contact and shipping details you voluntarily provide during checkout, newsletter signup, or account registration. We also use standard cookies and anonymized analytics to improve site performance and user experience.</p><h3>Google AdSense & Third-Party Advertising</h3><p>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google''s use of advertising cookies enables it and its partners to serve ads to you based on your visits to our site and/or other sites on the Internet. You may opt out of personalized advertising by visiting Google Ads Settings.</p><h3>Contact Us</h3><p>For privacy inquiries, email concierge@aethelparfums.com.</p>', CURRENT_TIMESTAMP),
  ('Terms & Conditions', 'terms-conditions', '<h2>Terms & Conditions</h2><p>By accessing aethelparfums.com, you agree to these terms. International visitors are welcome to browse our online catalogue and fragrance journal; however, product orders and physical shipping are currently available exclusively within India.</p><h3>Pricing & Taxes</h3><p>All prices are displayed in Indian Rupees (INR) and are inclusive of applicable GST unless noted otherwise.</p><h3>Intellectual Property</h3><p>All AETHEL PARFUMS branding, product photography, descriptions, and editorial articles are protected by copyright and may not be reproduced without written permission.</p>', CURRENT_TIMESTAMP),
  ('Shipping & Returns', 'shipping-returns', '<h2>Shipping & Returns Policy (India Only)</h2><p><strong>Delivery Availability:</strong> AETHEL PARFUMS currently ships exclusively to serviceable PIN codes across India via Delhivery Express, Shiprocket Direct, and India Post SpeedPost. Visitors outside India may browse our website online, as international shipping is not currently offered.</p><h3>Estimated Delivery Timelines</h3><ul><li>Metro Cities (Delhi NCR, Mumbai, Bengaluru, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad): 2–3 business days</li><li>Standard Locations across India: 4–6 business days</li><li>Remote Locations: 6–8 business days (Prepaid only)</li></ul><h3>Returns & Damages</h3><p>Due to the hygienic nature of fine fragrances, opened bottles cannot be returned. Damaged or incorrect items reported within 48 hours of delivery with unboxing proof are eligible for a prompt replacement.</p>', CURRENT_TIMESTAMP),
  ('Cookie Policy', 'cookie-policy', '<h2>Cookie Policy</h2><p>AETHEL PARFUMS uses essential cookies to keep your shopping bag and account session working, plus optional analytics and advertising cookies to improve our content and support editorial operations.</p><p>You can manage your preferences at any time via your browser settings or our Privacy & Cookie Preferences banner.</p>', CURRENT_TIMESTAMP),
  ('Disclaimer', 'disclaimer', '<h2>Disclaimer</h2><p>The content published on AETHEL PARFUMS — including fragrance notes, layering guides, and editorial articles — is provided for informational and entertainment purposes only. Individual scent perception and skin longevity vary by body chemistry and climate. Always perform a small patch test if you have sensitive skin or fragrance allergies.</p>', CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE SET
  "title" = excluded."title",
  "content" = excluded."content",
  "updatedAt" = CURRENT_TIMESTAMP;

-- 6. Seed Editorial Blog Posts (if missing)
INSERT INTO "BlogPost" ("title", "slug", "excerpt", "content", "image", "author", "createdAt")
VALUES
  ('The Science of Imperial Oud: Why Aged Agarwood Defines Luxury', 'science-of-imperial-oud', 'Explore how rare resinous agarwood transforms over decades into one of perfumery''s deepest and most coveted olfactory notes.', '<p>Oud — often called liquid gold — is formed inside Aquilaria trees over decades. In AETHEL''s <strong>ATHELSTAN</strong> extrait, aged oud meets Kashmiri saffron and smoked cedar for commanding longevity in India''s varied climate.</p><p>Because extrait de parfum carries a higher aromatic concentration than standard Eau de Toilette, just two sprays on pulse points create a rich sillage that evolves smoothly from warm spice to deep woody amber.</p>', '/images/aethel/athelstan.jpg', 'AETHEL Editorial', CURRENT_TIMESTAMP),
  ('How to Choose and Layer Luxury Perfumes for Indian Weather', 'fragrance-layering-guide', 'From humid coastal evenings to crisp winter nights, master the art of pairing smoky, floral, and citrus extraits.', '<p>Matching your fragrance concentration to the season elevates both comfort and projection. Start with a crisp citrus or vetiver base like <strong>ATHELRIC</strong> for daytime warmth, then layer an amber or oud accent such as <strong>ATHELSTAN</strong> or <strong>ATHELRED</strong> for evening sophistication.</p><p>Apply onto moisturized skin and avoid rubbing your wrists together so the delicate top notes unfold naturally.</p>', '/images/aethel/athelric.jpg', 'AETHEL Editorial', CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;
