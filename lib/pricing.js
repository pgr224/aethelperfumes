/**
 * Shared pricing utility for AETHEL PARFUMS.
 * Single source of truth for:
 *  - ml pack sizes & tiered luxury pricing (based on each product's 100ml price)
 *  - Collective / bundle pricing (automatic 20% off when buying 3+ items from the same collection)
 */

export const COLLECTION_DISCOUNT_MIN_ITEMS = 3;
export const COLLECTION_DISCOUNT_RATE = 0.20; // 20% off
export const DEFAULT_VOLUME = '100ml';

export const PACK_SIZES = [
    { value: '15ml', ml: 15, label: '15ml', subtitle: 'Travel Atomizer', multiplier: 0.29 },
    { value: '30ml', ml: 30, label: '30ml', subtitle: 'Compact Flacon', multiplier: 0.48 },
    { value: '50ml', ml: 50, label: '50ml', subtitle: 'Signature Flacon', multiplier: 0.68 },
    { value: '100ml', ml: 100, label: '100ml', subtitle: 'Sovereign Flacon', multiplier: 1.0 },
];

const PACK_SIZE_MAP = Object.fromEntries(PACK_SIZES.map((s) => [s.value, s]));

/**
 * Normalize a requested volume string to one of our supported pack sizes.
 */
export function normalizeVolume(volume) {
    if (!volume) return DEFAULT_VOLUME;
    const cleaned = String(volume).trim().toLowerCase().replace(/\s+/g, '');
    if (PACK_SIZE_MAP[cleaned]) return cleaned;
    const match = cleaned.match(/(\d+)\s*ml/);
    if (match && PACK_SIZE_MAP[`${match[1]}ml`]) {
        return `${match[1]}ml`;
    }
    return DEFAULT_VOLUME;
}

/**
 * Round derived sub-100ml INR prices cleanly to luxury endings (e.g., *49 or *99).
 */
export function roundLuxuryINR(value) {
    const n = Number(value) || 0;
    if (n <= 0) return 0;
    if (n < 100) return Math.round(n);
    const step = 50;
    return Math.max(49, Math.round(n / step) * step - 1);
}

/**
 * Get the base 100ml unit price (honoring salePrice when present).
 */
export function getBasePrice(product) {
    if (!product) return 0;
    const sale = product.salePrice != null && Number(product.salePrice) > 0 ? Number(product.salePrice) : null;
    const base = Number(product.price) || 0;
    return sale !== null ? sale : base;
}

/**
 * Compute individual price for a given product and ml pack size.
 */
export function getPriceForVolume(base100mlPrice, volume = DEFAULT_VOLUME) {
    const norm = normalizeVolume(volume);
    const pack = PACK_SIZE_MAP[norm] || PACK_SIZE_MAP[DEFAULT_VOLUME];
    const price = Number(base100mlPrice) || 0;
    if (pack.value === DEFAULT_VOLUME) return Math.round(price);
    return roundLuxuryINR(price * pack.multiplier);
}

/**
 * Compute full pack-size option list for a product, including individual and collective (3+ = 20% off) prices.
 */
export function getSizeOptions(product) {
    const baseCurrent = getBasePrice(product);
    const baseRegular = Number(product?.price) || baseCurrent;
    const hasSale = product?.salePrice != null && Number(product.salePrice) > 0 && Number(product.salePrice) < baseRegular;

    return PACK_SIZES.map((pack) => {
        const price = getPriceForVolume(baseCurrent, pack.value);
        const originalPrice = hasSale ? getPriceForVolume(baseRegular, pack.value) : null;
        const collectivePrice = Math.round(price * (1 - COLLECTION_DISCOUNT_RATE));
        const pricePerMl = Math.round((price / pack.ml) * 10) / 10;
        const collectivePerMl = Math.round((collectivePrice / pack.ml) * 10) / 10;

        return {
            ...pack,
            price,
            originalPrice,
            collectivePrice,
            collectiveSavings: price - collectivePrice,
            pricePerMl,
            collectivePerMl,
            isDefault: pack.value === DEFAULT_VOLUME,
        };
    });
}

/**
 * Authoritative unit price (and original non-sale price) for a product + volume.
 */
export function getUnitPriceForVolume(product, volume = DEFAULT_VOLUME) {
    const norm = normalizeVolume(volume);
    const baseCurrent = getBasePrice(product);
    const baseRegular = Number(product?.price) || baseCurrent;
    const hasSale = product?.salePrice != null && Number(product.salePrice) > 0 && Number(product.salePrice) < baseRegular;

    return {
        volume: norm,
        unitPrice: getPriceForVolume(baseCurrent, norm),
        originalUnitPrice: hasSale ? getPriceForVolume(baseRegular, norm) : null,
    };
}

/**
 * Format an INR amount cleanly (e.g. "₹3,499").
 */
export function formatINR(amount, symbol = '₹') {
    const num = Math.round(Number(amount) || 0);
    return `${symbol}${num.toLocaleString('en-IN')}`;
}

/**
 * Calculate collective vs individual pricing for a whole collection of products.
 */
export function calculateCollectionPricing(products = [], volume = DEFAULT_VOLUME) {
    const norm = normalizeVolume(volume);
    const itemCount = products.length;
    const qualifies = itemCount >= COLLECTION_DISCOUNT_MIN_ITEMS;
    const individualTotal = products.reduce((sum, p) => sum + getUnitPriceForVolume(p, norm).unitPrice, 0);
    const discountAmount = qualifies ? Math.round(individualTotal * COLLECTION_DISCOUNT_RATE) : 0;
    const collectiveTotal = individualTotal - discountAmount;

    return {
        volume: norm,
        itemCount,
        qualifies,
        discountPercent: qualifies ? Math.round(COLLECTION_DISCOUNT_RATE * 100) : 0,
        individualTotal,
        discountAmount,
        collectiveTotal,
    };
}

/**
 * Calculate full cart pricing including ml pack sizes and automatic 20% off
 * for any collection with 3 or more total items in the cart.
 */
export function calculateCartPricing(rawItems = []) {
    // 1. Compute base line amounts using normalized ml pack size
    const lines = rawItems.map((item) => {
        const product = item.product || item;
        const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);
        const { volume, unitPrice, originalUnitPrice } = getUnitPriceForVolume(product, item.volume);
        const lineSubtotal = unitPrice * quantity;
        const category = product?.category || null;
        const categoryId = category?.id ?? product?.categoryId ?? null;
        const categoryName = category?.name || 'Collection';
        const categorySlug = category?.slug || '';

        return {
            ...item,
            volume,
            quantity,
            unitPrice,
            originalUnitPrice,
            collectiveUnitPrice: Math.round(unitPrice * (1 - COLLECTION_DISCOUNT_RATE)),
            lineSubtotal,
            categoryId,
            categoryName,
            categorySlug,
        };
    });

    // 2. Group by collection to check 3+ item collective discount qualification
    const groups = new Map();
    for (const line of lines) {
        if (line.categoryId == null) continue;
        const existing = groups.get(line.categoryId) || {
            categoryId: line.categoryId,
            categoryName: line.categoryName,
            categorySlug: line.categorySlug,
            quantity: 0,
            subtotal: 0,
        };
        existing.quantity += line.quantity;
        existing.subtotal += line.lineSubtotal;
        groups.set(line.categoryId, existing);
    }

    const collectionBreakdown = Array.from(groups.values()).map((g) => {
        const qualified = g.quantity >= COLLECTION_DISCOUNT_MIN_ITEMS;
        const discount = qualified ? Math.round(g.subtotal * COLLECTION_DISCOUNT_RATE) : 0;
        return {
            ...g,
            qualified,
            discountRate: qualified ? COLLECTION_DISCOUNT_RATE : 0,
            discountPercent: qualified ? Math.round(COLLECTION_DISCOUNT_RATE * 100) : 0,
            discount,
            netSubtotal: g.subtotal - discount,
            neededForDiscount: Math.max(0, COLLECTION_DISCOUNT_MIN_ITEMS - g.quantity),
        };
    });

    const qualifiedMap = new Map(
        collectionBreakdown.filter((g) => g.qualified).map((g) => [g.categoryId, g])
    );

    // 3. Attribute discount per line (keep collection sum exact via remainder adjustment on last line)
    const allocatedByCat = new Map();
    const enrichedItems = lines.map((line, idx) => {
        const group = line.categoryId != null ? qualifiedMap.get(line.categoryId) : null;
        if (!group) {
            return {
                ...line,
                collectiveApplied: false,
                lineDiscount: 0,
                netLineTotal: line.lineSubtotal,
            };
        }

        const catState = allocatedByCat.get(line.categoryId) || { count: 0, allocated: 0 };
        const linesInCat = lines.filter((l) => l.categoryId === line.categoryId).length;
        catState.count += 1;

        let lineDiscount;
        if (catState.count === linesInCat) {
            lineDiscount = Math.max(0, group.discount - catState.allocated);
        } else {
            lineDiscount = Math.round(line.lineSubtotal * COLLECTION_DISCOUNT_RATE);
        }
        catState.allocated += lineDiscount;
        allocatedByCat.set(line.categoryId, catState);

        return {
            ...line,
            collectiveApplied: true,
            lineDiscount,
            netLineTotal: line.lineSubtotal - lineDiscount,
        };
    });

    const subtotal = enrichedItems.reduce((sum, l) => sum + l.lineSubtotal, 0);
    const collectionDiscount = collectionBreakdown.reduce((sum, g) => sum + g.discount, 0);
    const discountedSubtotal = Math.max(0, subtotal - collectionDiscount);

    return {
        items: enrichedItems,
        subtotal,
        collectionDiscount,
        discountedSubtotal,
        collectionBreakdown,
        hasCollectiveDiscount: collectionDiscount > 0,
        minItemsForDiscount: COLLECTION_DISCOUNT_MIN_ITEMS,
        discountPercent: Math.round(COLLECTION_DISCOUNT_RATE * 100),
    };
}
