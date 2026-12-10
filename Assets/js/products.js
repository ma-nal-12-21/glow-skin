/* ==========================================================================
   GlowSkin — Central product catalogue
   All prices in USD. Every product opens the shared product view
   (serum-cart.html?id=...) so no card leads to a dead end.
   ========================================================================== */

(function () {
  "use strict";

  const COLLECTIONS = {
    skincare: { label: "Skincare", url: "skincare.html" },
    serums: { label: "Serums", url: "serums.html" },
    "daily-care": { label: "Daily Care", url: "daily-care.html" },
    "lip-care": { label: "Lip Care", url: "lip-care.html" },
    "hair-care": { label: "Hair Care", url: "hair-care.html" },
    bundles: { label: "Bundles", url: "bundles.html" }
  };

  const IMG = "Assets/images/";

  const CATEGORY_FALLBACK_IMAGE = {
    skincare: "skincare1.jfif",
    serums: "serum1.jfif",
    "daily-care": "dailycare1.jfif",
    "lip-care": "lipcare1.jfif",
    "hair-care": "haircare1.jfif",
    bundles: "bundle1.jfif"
  };

  const LIFESTYLE = {
    skincare: ["Skincare.jfif", "home6.jfif", "home7.jfif"],
    serums: ["serum.jfif", "home5.jfif", "serum2.jfif"],
    "daily-care": ["dailycare1.jfif", "home4.jfif", "home7.jfif"],
    "lip-care": ["lipcare.jfif", "home3.jfif", "lipcare2.jfif"],
    "hair-care": ["haircare.jfif", "haircare3.jfif", "home8.jfif"],
    bundles: ["bundle.jfif", "bundle3.jfif", "bundle2.jfif"]
  };

  const TAG_BY_CONCERN = {
    Hydration: ["Hydrating"],
    Radiance: ["Brightening"],
    "Dark spots": ["Brightening"],
    Dullness: ["Brightening"],
    "Fine lines": ["Anti-aging", "Firming"],
    Firmness: ["Firming"],
    Blemishes: ["Clarifying"],
    "Oil & pores": ["Clarifying"],
    "Barrier repair": ["Soothing"],
    Nourishment: ["Nourishing"],
    Repair: ["Repairing"],
    Protection: ["Protecting"],
    Cleansing: ["Cleansing"],
    Texture: ["Smoothing"],
    Dryness: ["Nourishing"],
    Frizz: ["Smoothing"],
    Shine: ["Smoothing"],
    Routine: ["Gifting"],
    Gifting: ["Gifting"],
    "Body care": ["Nourishing"]
  };

  const PRODUCTS = [
    /* ---------------- Skincare ---------------- */
    {
      id: "hydrating-moisturizer",
      name: "Hydrating Moisturizer",
      collection: "skincare",
      price: 22,
      image: IMG + "skincare1.jfif",
      desc: "Locks moisture all day",
      longDesc: "A cushiony, ceramide-rich cream that drenches skin in lasting hydration without a heavy finish. The kind of moisturiser you reach for without thinking, morning and night.",
      ingredients: ["Ceramides", "Squalane", "Glycerin", "Oat extract"],
      benefits: ["48 hours of continuous hydration", "Supports the skin's moisture barrier", "Absorbs fully, with no residue"],
      skinType: "Dry & dehydrated",
      concern: "Hydration",
      size: "50 ml / 1.7 fl oz",
      howTo: "Warm a pea-sized amount between fingertips and press into clean skin, morning and evening.",
      rating: 4.8,
      reviews: 214,
      bestseller: true
    },
    {
      id: "gentle-face-cleanser",
      name: "Gentle Face Cleanser",
      collection: "skincare",
      price: 18,
      image: IMG + "skincare2.jfif",
      desc: "Removes impurities without drying",
      longDesc: "A silken amino-acid gel that dissolves sunscreen, excess oil and the day itself — then rinses away clean, leaving skin soft rather than stripped.",
      ingredients: ["Amino-acid cleansers", "Ceramides", "Niacinamide", "Allantoin"],
      benefits: ["Cleanses without stripping", "Calms visible redness", "Respects the skin barrier"],
      skinType: "All skin types, including sensitive",
      concern: "Cleansing",
      size: "236 ml / 8 fl oz",
      howTo: "Massage over damp skin, then rinse with lukewarm water. Use morning and night.",
      rating: 4.7,
      reviews: 186
    },
    {
      id: "refreshing-toner",
      name: "Refreshing Toner",
      collection: "skincare",
      price: 15,
      image: IMG + "skincare3.jfif",
      desc: "Deep care for tired skin",
      longDesc: "A weightless veil of rose water and panthenol that replenishes skin after cleansing and readies it for everything that follows.",
      ingredients: ["Rose water", "Panthenol", "Allantoin"],
      benefits: ["Replenishes after cleansing", "Softens and preps the skin", "Weightless, non-sticky finish"],
      skinType: "All skin types",
      concern: "Dullness",
      size: "150 ml / 5 fl oz",
      howTo: "Sweep a few drops over clean skin with your palms, then follow with serum.",
      rating: 4.6,
      reviews: 92
    },
    {
      id: "nourishing-face-mask",
      name: "Nourishing Face Mask",
      collection: "skincare",
      price: 20,
      image: IMG + "skincare4.jfif",
      desc: "A weekly reset for tired skin",
      longDesc: "A rich, comfort-first treatment with shea butter and colloidal oat. Leave it on for ten quiet minutes and let the week melt away.",
      ingredients: ["Shea butter", "Ceramides", "Colloidal oat"],
      benefits: ["Intensive, overnight-level nourishment", "Soothes tightness and flaking", "Plumps the look of fine lines"],
      skinType: "Dry & mature",
      concern: "Nourishment",
      size: "75 ml / 2.5 fl oz",
      howTo: "Apply an even layer to clean skin once or twice a week. Leave for 10 minutes, then massage in the excess.",
      rating: 4.7,
      reviews: 74
    },
    {
      id: "daily-defense-spf-50",
      name: "Daily Defense SPF 50",
      collection: "skincare",
      price: 35,
      image: IMG + "skincare5.jfif",
      desc: "Weightless broad-spectrum protection",
      longDesc: "The invisible daily step that protects everything else you do for your skin. A fluid, no-white-cast formula that sits beautifully under makeup.",
      ingredients: ["Zinc oxide", "Niacinamide", "Vitamin E"],
      benefits: ["Broad-spectrum SPF 50", "Invisible on every skin tone", "Comfortable under makeup"],
      skinType: "All skin types",
      concern: "Protection",
      size: "50 ml / 1.7 fl oz",
      howTo: "Apply generously as the final step of your morning routine, and reapply through the day.",
      rating: 4.9,
      reviews: 301,
      bestseller: true
    },
    {
      id: "luminous-eye-cream",
      name: "Luminous Eye Cream",
      collection: "skincare",
      price: 10,
      image: IMG + "skincare6.jfif",
      desc: "Cares for the delicate eye area",
      longDesc: "A cooling, silky cream with caffeine and peptides, made for the thinnest skin on your face. Pat it on and let the day look less tired.",
      ingredients: ["Caffeine", "Peptides", "Hyaluronic acid"],
      benefits: ["Brightens tired-looking eyes", "Softens the look of fine lines", "Cooling, silky texture"],
      skinType: "All skin types",
      concern: "Fine lines",
      size: "15 ml / 0.5 fl oz",
      howTo: "Gently pat a small amount around the orbital bone morning and evening.",
      rating: 4.5,
      reviews: 58
    },
    {
      id: "botanical-body-wash",
      name: "Botanical Body Wash",
      collection: "skincare",
      price: 45,
      image: IMG + "skincare7.jfif",
      desc: "A soft, plant-based daily cleanse",
      longDesc: "A sulphate-free wash with aloe and colloidal oat that turns an ordinary shower into a small ceremony. Skin is left soft, calm and lightly scented.",
      ingredients: ["Aloe vera", "Colloidal oat", "Coconut-derived cleansers"],
      benefits: ["Gentle, sulphate-free lather", "Leaves skin soft, never tight", "Calming botanical scent"],
      skinType: "All skin types",
      concern: "Body care",
      size: "250 ml / 8.4 fl oz",
      howTo: "Massage onto damp skin, rinse well. Follow with Silk Body Lotion.",
      rating: 4.6,
      reviews: 63,
      isNew: true
    },
    {
      id: "silk-body-lotion",
      name: "Silk Body Lotion",
      collection: "skincare",
      price: 10,
      image: IMG + "skincare8.jfif",
      desc: "Hydrates, softens and soothes",
      longDesc: "A fast-absorbing lotion with shea butter and vitamin E that keeps skin comfortable long after the bottle is out of reach.",
      ingredients: ["Shea butter", "Vitamin E", "Glycerin"],
      benefits: ["Fast-absorbing hydration", "Softens rough areas", "Lightly scented, never heavy"],
      skinType: "Normal to dry",
      concern: "Body care",
      size: "200 ml / 6.7 fl oz",
      howTo: "Smooth over warm, damp skin after showering, paying attention to elbows and knees.",
      rating: 4.7,
      reviews: 88
    },

    /* ---------------- Serums ---------------- */
    {
      id: "vitamin-c-serum",
      name: "Vitamin C Serum",
      collection: "serums",
      price: 28,
      image: IMG + "serum1.jfif",
      desc: "Brightens & evens skin tone",
      longDesc: "A 15% vitamin C concentrate stabilised with ferulic acid — our most-loved formula for lifting dullness and revealing a clearer, more even tone over time.",
      ingredients: ["15% Vitamin C", "Ferulic acid", "Vitamin E", "Squalane"],
      benefits: ["Brightens dull, tired skin", "Evens tone and texture", "Defends against daily stressors"],
      skinType: "All skin types",
      concern: "Radiance",
      size: "30 ml / 1 fl oz",
      howTo: "Apply 3–4 drops to clean skin before moisturiser, in the morning. Always follow with SPF.",
      rating: 4.9,
      reviews: 412,
      bestseller: true
    },
    {
      id: "hyaluronic-acid-serum",
      name: "Hyaluronic Acid Serum",
      collection: "serums",
      price: 24,
      image: IMG + "serum2.jfif",
      desc: "Intense hydration boost",
      longDesc: "Three molecular weights of hyaluronic acid draw moisture into every layer of the skin, for a plumped, dewy finish that lasts all day.",
      ingredients: ["Multi-weight hyaluronic acid", "Panthenol", "Glycerin"],
      benefits: ["Deep, lasting hydration", "Plumps the look of dehydration lines", "Layers beautifully with any routine"],
      skinType: "All skin types",
      concern: "Hydration",
      size: "30 ml / 1 fl oz",
      howTo: "Press 2–3 drops into damp skin morning and evening, then seal with moisturiser.",
      rating: 4.8,
      reviews: 268
    },
    {
      id: "niacinamide-serum",
      name: "Niacinamide Serum",
      collection: "serums",
      price: 22,
      image: IMG + "serum3.jfif",
      desc: "Controls oil & minimizes pores",
      longDesc: "A 10% niacinamide and zinc formula that quietly balances oil, refines the look of pores and calms the occasional blemish.",
      ingredients: ["10% Niacinamide", "Zinc PCA", "Panthenol"],
      benefits: ["Balances excess oil", "Minimises the look of pores", "Calms blemishes"],
      skinType: "Oily & combination",
      concern: "Oil & pores",
      size: "30 ml / 1 fl oz",
      howTo: "Apply 3 drops to clean skin, morning or evening, before moisturiser.",
      rating: 4.7,
      reviews: 231
    },
    {
      id: "retinol-serum",
      name: "Retinol Serum",
      collection: "serums",
      price: 35,
      image: IMG + "serum4.jfif",
      desc: "Anti-aging & skin renewal",
      longDesc: "A gentle 0.5% retinol cushioned in squalane to support skin renewal while you sleep — with less of the usual drama.",
      ingredients: ["0.5% Retinol", "Squalane", "Vitamin E", "Bisabolol"],
      benefits: ["Smooths the look of fine lines", "Supports nightly cell renewal", "Buffered for comfort"],
      skinType: "Normal & mature",
      concern: "Fine lines",
      size: "30 ml / 1 fl oz",
      howTo: "At night, apply 2–3 drops to clean, dry skin two to three times a week. Always wear SPF the next morning.",
      rating: 4.6,
      reviews: 143,
      stock: 4
    },
    {
      id: "salicylic-acid-serum",
      name: "Salicylic Acid Serum",
      collection: "serums",
      price: 18,
      image: IMG + "serum5.jfif",
      desc: "Clears pores & refines",
      longDesc: "A 2% salicylic acid treatment with green tea that travels into the pore to clear congestion and refine texture, without that tight feeling.",
      ingredients: ["2% Salicylic acid", "Green tea", "Allantoin"],
      benefits: ["Clears congested pores", "Calms active breakouts", "Refines uneven texture"],
      skinType: "Oily & blemish-prone",
      concern: "Blemishes",
      size: "30 ml / 1 fl oz",
      howTo: "Apply 2–3 drops to blemish-prone areas in the evening, two to three times a week.",
      rating: 4.7,
      reviews: 176
    },
    {
      id: "alpha-arbutin-serum",
      name: "Alpha Arbutin Serum",
      collection: "serums",
      price: 30,
      image: IMG + "serum6.jfif",
      desc: "Targets hyperpigmentation",
      longDesc: "A 2% alpha arbutin serum with hyaluronic acid, made to gently soften the look of dark spots and post-blemish marks.",
      ingredients: ["2% Alpha arbutin", "Hyaluronic acid", "Licorice root"],
      benefits: ["Fades the look of dark spots", "Evens overall tone", "Gentle enough for daily use"],
      skinType: "All skin types",
      concern: "Dark spots",
      size: "30 ml / 1 fl oz",
      howTo: "Apply to clean skin morning and evening, focusing on areas of concern. Follow with SPF in the morning.",
      rating: 4.6,
      reviews: 97
    },
    {
      id: "ceramide-barrier-serum",
      name: "Ceramide Barrier Serum",
      collection: "serums",
      price: 10,
      image: IMG + "serum7.jfif",
      desc: "Rebuilds the skin barrier",
      longDesc: "A replenishing blend of ceramides, cholesterol and fatty acids in the ratio skin recognises — for days when everything feels a little too much.",
      ingredients: ["Ceramides", "Cholesterol", "Fatty acids", "Panthenol"],
      benefits: ["Restores a compromised barrier", "Soothes sensitivity and redness", "Reduces tightness"],
      skinType: "Sensitive & reactive",
      concern: "Barrier repair",
      size: "30 ml / 1 fl oz",
      howTo: "Apply 2–3 drops to clean skin morning and evening, before your moisturiser.",
      rating: 4.8,
      reviews: 121,
      isNew: true
    },
    {
      id: "peptide-firming-serum",
      name: "Peptide Firming Serum",
      collection: "serums",
      price: 20,
      image: IMG + "serum8.jfif",
      desc: "Strengthens collagen structure",
      longDesc: "A five-peptide complex with niacinamide that supports firmness and elasticity, so skin looks lifted and feels beautifully smooth.",
      ingredients: ["5-Peptide complex", "Niacinamide", "Hyaluronic acid"],
      benefits: ["Firmer-looking, springy skin", "Smooths rough texture", "Supports elasticity over time"],
      skinType: "All skin types",
      concern: "Firmness",
      size: "30 ml / 1 fl oz",
      howTo: "Apply 3 drops to clean skin morning and evening. Follow with moisturiser.",
      rating: 4.7,
      reviews: 108,
      isNew: true
    },

    /* ---------------- Daily care ---------------- */
    {
      id: "daily-face-wash",
      name: "Daily Face Wash",
      collection: "daily-care",
      price: 20,
      image: IMG + "dailycare2.jfif",
      desc: "Gentle cleansing for everyday use",
      longDesc: "A soft, low-foam wash that handles the everyday without upsetting the balance of your skin. Simple, and quietly excellent.",
      ingredients: ["Glycerin", "Allantoin", "Coconut-derived cleansers"],
      benefits: ["Cleanses gently, every day", "Leaves skin comfortable", "Suitable for sensitive skin"],
      skinType: "All skin types",
      concern: "Cleansing",
      size: "150 ml / 5 fl oz",
      howTo: "Massage over damp skin morning and evening, then rinse with lukewarm water.",
      rating: 4.7,
      reviews: 142
    },
    {
      id: "daily-uv-fluid",
      name: "Daily UV Fluid SPF 50",
      collection: "daily-care",
      price: 18,
      image: IMG + "dailycare3.jfif",
      desc: "Lightweight daily sun protection",
      longDesc: "A barely-there UV fluid that makes the most important step of your routine the easiest one to keep.",
      ingredients: ["UV filters", "Niacinamide", "Vitamin E"],
      benefits: ["SPF 50 protection", "Lightweight, non-greasy feel", "Layers under makeup"],
      skinType: "All skin types",
      concern: "Protection",
      size: "50 ml / 1.7 fl oz",
      howTo: "Apply each morning as the last step in your routine, and reapply after sun exposure.",
      rating: 4.6,
      reviews: 118
    },
    {
      id: "night-repair-cream",
      name: "Night Repair Cream",
      collection: "daily-care",
      price: 24,
      image: IMG + "dailycare4.jfif",
      desc: "Restores skin overnight",
      longDesc: "A rich overnight cream that works while you rest, leaving skin restful, soft and replenished by morning.",
      ingredients: ["Ceramides", "Peptides", "Shea butter"],
      benefits: ["Deep overnight nourishment", "Supports natural repair", "Wakes skin soft and supple"],
      skinType: "Dry & mature",
      concern: "Repair",
      size: "50 ml / 1.7 fl oz",
      howTo: "Apply as the final step of your evening routine, pressing gently into skin.",
      rating: 4.8,
      reviews: 203
    },
    {
      id: "essential-moisturizer",
      name: "Essential Moisturizer",
      collection: "daily-care",
      price: 14,
      image: IMG + "dailycare5.jfif",
      desc: "Protects, hydrates and softens",
      longDesc: "The everyday moisturiser, distilled to what skin actually needs: enduring hydration and a calm, comfortable finish.",
      ingredients: ["Ceramides", "Hyaluronic acid", "Glycerin"],
      benefits: ["All-day hydration", "Softens and smooths", "Fragrance-free"],
      skinType: "All skin types",
      concern: "Hydration",
      size: "50 ml / 1.7 fl oz",
      howTo: "Apply to clean skin morning and evening, before SPF in the morning.",
      rating: 4.6,
      reviews: 115
    },

    /* ---------------- Lip care ---------------- */
    {
      id: "hydrating-lip-balm",
      name: "Hydrating Lip Balm",
      collection: "lip-care",
      price: 10,
      image: IMG + "lipcare1.jfif",
      desc: "Daily moisture & protection",
      longDesc: "A buttery balm with shea and beeswax that keeps lips soft through cold mornings, long days and everything in between.",
      ingredients: ["Shea butter", "Beeswax", "Vitamin E"],
      benefits: ["All-day moisture", "Soothes dry lips", "Invisible, comfortable finish"],
      skinType: "All skin types",
      concern: "Dryness",
      size: "4 g",
      howTo: "Sweep over lips as often as needed, morning and night.",
      rating: 4.8,
      reviews: 156
    },
    {
      id: "sugar-lip-scrub",
      name: "Sugar Lip Scrub",
      collection: "lip-care",
      price: 14,
      image: IMG + "lipcare2.jfif",
      desc: "Exfoliates for soft lips",
      longDesc: "Fine sugar suspended in jojoba oil — a small ritual that leaves lips impossibly smooth and ready for balm.",
      ingredients: ["Fine sugar", "Jojoba oil", "Shea butter"],
      benefits: ["Gently buffs away flakes", "Leaves lips smooth", "Mess-free formula"],
      skinType: "All skin types",
      concern: "Texture",
      size: "15 g",
      howTo: "Massage over clean lips two to three times a week, then wipe away and apply balm.",
      rating: 4.7,
      reviews: 89
    },
    {
      id: "overnight-lip-mask",
      name: "Overnight Lip Mask",
      collection: "lip-care",
      price: 18,
      image: IMG + "lipcare3.jfif",
      desc: "Intense repair treatment",
      longDesc: "A thick, berry-tinted mask that works overnight, so you wake to lips that feel soft, full and cared for.",
      ingredients: ["Berry wax", "Hyaluronic acid", "Vitamin E"],
      benefits: ["Intensive overnight repair", "Softens dry, cracked lips", "Subtle berry tint"],
      skinType: "All skin types",
      concern: "Repair",
      size: "20 g",
      howTo: "Apply a generous layer before bed. Use the included applicator and rinse clean each morning.",
      rating: 4.9,
      reviews: 244,
      bestseller: true,
      stock: 6
    },
    {
      id: "nourishing-lip-oil",
      name: "Nourishing Lip Oil",
      collection: "lip-care",
      price: 16,
      image: IMG + "lipcare4.jfif",
      desc: "Glossy shine with care",
      longDesc: "A glassy, non-sticky oil that looks like a gloss and behaves like a treatment, with a sheer rose flush.",
      ingredients: ["Jojoba oil", "Rosehip oil", "Vitamin E"],
      benefits: ["High-shine, glassy finish", "Conditions and softens", "Sheer rose tint"],
      skinType: "All skin types",
      concern: "Dryness",
      size: "6 ml",
      howTo: "Sweep over bare lips or layer over balm for extra shine.",
      rating: 4.7,
      reviews: 132,
      isNew: true
    },

    /* ---------------- Hair care ---------------- */
    {
      id: "nourishing-shampoo",
      name: "Nourishing Shampoo",
      collection: "hair-care",
      price: 18,
      image: IMG + "haircare1.jfif",
      desc: "Gentle daily cleanse",
      longDesc: "A creamy, sulphate-free shampoo with coconut milk that cleanses the scalp without leaving hair feeling stripped.",
      ingredients: ["Coconut milk", "Amino-acid cleansers", "Aloe vera"],
      benefits: ["Gentle daily cleanse", "Softens without weight", "Calms the scalp"],
      skinType: "All hair types",
      concern: "Cleansing",
      size: "300 ml / 10 fl oz",
      howTo: "Massage into wet scalp, lather gently, then rinse thoroughly. Follow with conditioner.",
      rating: 4.7,
      reviews: 118
    },
    {
      id: "hydrating-conditioner",
      name: "Hydrating Conditioner",
      collection: "hair-care",
      price: 20,
      image: IMG + "haircare2.jfif",
      desc: "Smooth & detangle hair",
      longDesc: "A weightless conditioner with argan and shea that smooths the cuticle, detangles knots and leaves hair soft to the touch.",
      ingredients: ["Shea butter", "Argan oil", "Panthenol"],
      benefits: ["Detangles with ease", "Smooths frizz", "Weightless softness"],
      skinType: "All hair types",
      concern: "Frizz",
      size: "300 ml / 10 fl oz",
      howTo: "Apply to mid-lengths and ends after shampooing. Leave for two minutes, then rinse.",
      rating: 4.7,
      reviews: 104
    },
    {
      id: "hair-repair-oil",
      name: "Hair Repair Oil",
      collection: "hair-care",
      price: 22,
      image: IMG + "haircare3.jfif",
      desc: "Boosts shine & strength",
      longDesc: "A few drops of camellia and argan oil, warmed between the palms — instant gloss, without a heavy film.",
      ingredients: ["Argan oil", "Camellia oil", "Vitamin E"],
      benefits: ["Boosts natural shine", "Tames flyaways", "Lightweight, non-greasy"],
      skinType: "All hair types",
      concern: "Shine",
      size: "50 ml / 1.7 fl oz",
      howTo: "Warm two to three drops between palms and smooth through dry ends, or apply to damp hair before styling.",
      rating: 4.8,
      reviews: 87
    },
    {
      id: "deep-hair-mask",
      name: "Deep Hair Mask",
      collection: "hair-care",
      price: 25,
      image: IMG + "haircare4.jfif",
      desc: "Weekly repair treatment",
      longDesc: "A rich weekly mask with keratin amino acids that helps rebuild the look of strength and softness in dry, overworked hair.",
      ingredients: ["Shea butter", "Keratin amino acids", "Macadamia oil"],
      benefits: ["Deep weekly repair", "Reduces the look of breakage", "Silky, healthy finish"],
      skinType: "Dry & damaged hair",
      concern: "Repair",
      size: "200 ml / 6.7 fl oz",
      howTo: "Apply to damp hair once a week, leave for 10 minutes, then rinse thoroughly.",
      rating: 4.8,
      reviews: 93
    },

    /* ---------------- Bundles ---------------- */
    {
      id: "starter-glow-kit",
      name: "Starter Glow Kit",
      collection: "bundles",
      price: 45,
      compareAt: 55,
      image: IMG + "bundle1.jfif",
      desc: "Cleanser, toner & moisturizer",
      longDesc: "The three-step beginning, edited for you: a gentle cleanse, a refreshing tone and a moisturiser that holds it all together.",
      ingredients: ["Gentle Face Cleanser", "Refreshing Toner", "Hydrating Moisturizer"],
      benefits: ["Everything you need to start", "Save $10 versus separates", "Kind to every skin type"],
      skinType: "All skin types",
      concern: "Routine",
      size: "3-piece set",
      howTo: "Cleanse, tone, then moisturise morning and evening.",
      rating: 4.9,
      reviews: 164,
      bestseller: true
    },
    {
      id: "glow-routine-set",
      name: "Glow Routine Set",
      collection: "bundles",
      price: 75,
      compareAt: 95,
      image: IMG + "bundle2.jfif",
      desc: "A four-step routine for radiance",
      longDesc: "Our most complete everyday ritual: cleanse, treat, hydrate and protect — four formulas designed to work in sequence.",
      ingredients: ["Gentle Face Cleanser", "Vitamin C Serum", "Hydrating Moisturizer", "Daily Defense SPF 50"],
      benefits: ["A complete morning routine", "Save $20 versus separates", "Formulas made to layer"],
      skinType: "All skin types",
      concern: "Routine",
      size: "4-piece set",
      howTo: "Cleanse, apply serum, moisturise, then finish with SPF each morning.",
      rating: 4.9,
      reviews: 209
    },
    {
      id: "luxury-gift-set",
      name: "Luxury Gift Set",
      collection: "bundles",
      price: 120,
      image: IMG + "bundle3.jfif",
      desc: "The complete premium ritual",
      longDesc: "A considered edit of our favourites, presented in a keepsake box — the gift that feels like a quiet kind of luxury.",
      ingredients: ["Gentle Face Cleanser", "Vitamin C Serum", "Night Repair Cream", "Overnight Lip Mask"],
      benefits: ["A complete day-to-night ritual", "Presented in a keepsake box", "Gift-ready, always"],
      skinType: "All skin types",
      concern: "Gifting",
      size: "4-piece gift set",
      howTo: "Use as a complete routine, morning and evening.",
      rating: 4.8,
      reviews: 76,
      stock: 3
    }
  ];

  function hashCode(value) {
    let hash = 0;
    for (let i = 0; i < value.length; i += 1) {
      hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
    }
    return hash;
  }

  function asArray(value) {
    if (Array.isArray(value)) return value.filter(function (item) {
      return typeof item === "string" && item.trim();
    });
    if (typeof value === "string" && value.trim()) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) {
          return parsed.filter(function (item) {
            return typeof item === "string" && item.trim();
          });
        }
      } catch (error) {
        return value.split(/\r?\n|,/).map(function (item) {
          return item.trim();
        }).filter(Boolean);
      }
    }
    return [];
  }

  function decorate(product) {
    const collection = COLLECTIONS[product.collection] ? product.collection : "skincare";
    const images = asArray(product.images);
    const primary = product.image || images[0] || IMG + (CATEGORY_FALLBACK_IMAGE[collection] || "skincare1.jfif");

    product.collection = collection;
    product.image = primary;
    product.images = images.length ? images : [primary];
    product.url = "serum-cart.html?id=" + encodeURIComponent(product.id);
    product.category = collection;
    product.categoryLabel = COLLECTIONS[collection].label;
    product.categoryUrl = COLLECTIONS[collection].url;
    product.desc = product.desc || product.shortDescription || "Considered skincare, made for the daily ritual";
    product.longDesc = product.longDesc || product.description || product.desc;
    product.ingredients = asArray(product.ingredients);
    product.benefits = asArray(product.benefits);
    product.skinType = product.skinType || "All skin types";
    product.concern = product.concern || "Hydration";
    product.size = product.size || "";
    product.howTo = product.howTo || "Use as part of your morning and evening ritual.";
    product.rating = Number(product.rating) || 0;
    product.reviews = Number(product.reviews) || 0;
    product.discount = product.compareAt
      ? Math.round(100 - (product.price / product.compareAt) * 100)
      : 0;
    product.stock =
      typeof product.stock === "number" ? Math.max(0, Math.round(product.stock)) : 14 + (hashCode(product.id) % 37);
    product.inStock = product.stock > 0;
    product.maxQty = Math.max(0, Math.min(99, product.stock));
    product.benefitTags = TAG_BY_CONCERN[product.concern] || [];

    const lifestyle = (LIFESTYLE[collection] || []).map(function (file) {
      return IMG + file;
    });
    const sources = (images.length > 1 ? images : [primary].concat(lifestyle))
      .filter(function (src, index, list) {
        return typeof src === "string" && src && list.indexOf(src) === index;
      })
      .slice(0, 4);

    const seen = {};
    product.gallery = sources
      .filter(function (src) {
        if (seen[src]) return false;
        seen[src] = true;
        return true;
      })
      .map(function (src, index) {
        return {
          src: src,
          alt:
            index === 0
              ? product.name + " — " + product.desc
              : product.name + " — editorial view " + (index + 1)
        };
      });

    return product;
  }

  function fromRow(row) {
    return decorate({
      id: row.id,
      name: row.name,
      collection: row.category,
      price: Number(row.price) || 0,
      compareAt:
        row.original_price !== null && row.original_price !== undefined && Number(row.original_price) > Number(row.price)
          ? Number(row.original_price)
          : undefined,
      image: asArray(row.images)[0] || "",
      images: asArray(row.images),
      desc: row.short_description || "",
      longDesc: row.description || "",
      ingredients: asArray(row.ingredients),
      benefits: asArray(row.benefits),
      skinType: row.skin_type,
      concern: row.concern,
      size: row.size,
      howTo: row.how_to,
      rating: row.rating,
      reviews: row.review_count,
      stock: Number(row.stock_quantity) || 0,
      bestseller: !!row.bestseller,
      isNew: !!row.is_new,
      database: true
    });
  }

  PRODUCTS.forEach(decorate);

  let searchIndex = [];

  function buildSearchIndex() {
    searchIndex = PRODUCTS.map(function (product) {
      return {
        product: product,
        name: product.name.toLowerCase(),
        ingredients: product.ingredients.join(" ").toLowerCase(),
        haystack: [
          product.name,
          product.desc,
          product.longDesc,
          product.categoryLabel,
          product.concern,
          product.skinType,
          product.benefitTags.join(" ")
        ]
          .concat(product.ingredients)
          .concat(product.benefits)
          .join(" ")
          .toLowerCase()
      };
    });
  }

  buildSearchIndex();

  function hydrate(rows) {
    const next = (rows || [])
      .filter(function (row) {
        return row && typeof row.id === "string" && row.name;
      })
      .map(fromRow);
    if (!next.length) return false;
    PRODUCTS.length = 0;
    Array.prototype.push.apply(PRODUCTS, next);
    buildSearchIndex();
    return true;
  }

  const byId = function (id) {
    return PRODUCTS.find(function (product) {
      return product.id === id;
    });
  };

  const byCollection = function (collection) {
    return PRODUCTS.filter(function (product) {
      return product.collection === collection;
    });
  };

  const money = function (value) {
    return "$" + Number(value).toFixed(value % 1 === 0 ? 0 : 2);
  };

  const stars = function (rating) {
    return "★★★★★".slice(0, Math.max(1, Math.round(rating)));
  };

  const discountFor = function (product) {
    return product.compareAt
      ? Math.round(100 - (product.price / product.compareAt) * 100)
      : 0;
  };

  const stockLabel = function (product) {
    if (product.stock < 1) return { label: "Sold out", className: "is-out" };
    if (product.stock <= 8) {
      return {
        label: "Only " + product.stock + " left",
        className: "is-low"
      };
    }
    return { label: "In stock", className: "is-in" };
  };

  const badgeFor = function (product) {
    if (product.stock < 1) {
      return { label: "Sold out", className: "product-badge--muted" };
    }
    if (product.isNew) {
      return { label: "New", className: "product-badge--sage" };
    }
    if (product.bestseller) {
      return { label: "Bestseller", className: "" };
    }
    if (product.compareAt) {
      return { label: "Save " + discountFor(product) + "%", className: "product-badge--blush" };
    }
    return null;
  };

  const WISH_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.2C5 7.7 7 6 9.2 6c1.2 0 2.2.5 2.8 1.4C12.6 6.5 13.6 6 14.8 6 17 6 19 7.7 19 10.8 19 15.6 12 20 12 20Z"/></svg>';

  const cardHTML = function (product) {
    const badge = badgeFor(product);
    const stock = stockLabel(product);
    const price = product.compareAt
      ? money(product.price) + " <del>" + money(product.compareAt) + "</del>"
      : money(product.price);
    const lowStock =
      product.stock > 0 && product.stock <= 5
        ? '<span class="product-card__stock">Only ' + product.stock + " left</span>"
        : "";
    const soldOut = product.stock < 1;

    return (
      '<article class="product-card" data-product="' + product.id + '">' +
        '<div class="product-card__frame">' +
          '<a class="product-card__media" href="' + product.url + '" aria-label="View ' + product.name + '">' +
            (badge ? '<span class="product-badge ' + badge.className + '">' + badge.label + "</span>" : "") +
            '<img class="product-card__img" src="' + product.image + '" alt="' + product.name + " — " + product.desc + '" loading="lazy">' +
            lowStock +
          "</a>" +
          '<div class="product-card__actions">' +
            '<button class="card-action" type="button" data-wish="' + product.id + '" aria-pressed="false" aria-label="Save ' + product.name + ' to wishlist" title="Save to wishlist">' +
              WISH_ICON +
            "</button>" +
            '<button class="card-action" type="button" data-quick-view="' + product.id + '" aria-label="Quick view ' + product.name + '" title="Quick view">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg>' +
            "</button>" +
          "</div>" +
          '<button class="quick-add" type="button" data-add="' + product.id + '" aria-label="' + (soldOut ? product.name + " is sold out" : "Add " + product.name + " to bag") + '"' + (soldOut ? " disabled" : "") + ">" +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' +
          "</button>" +
        "</div>" +
        '<div class="product-card__body">' +
          '<p class="product-card__eyebrow">' + product.categoryLabel + "</p>" +
          '<h3 class="product-card__title"><a href="' + product.url + '">' + product.name + "</a></h3>" +
          '<p class="product-card__desc">' + product.desc + "</p>" +
          '<div class="product-card__meta" aria-label="Rated ' + product.rating + " out of 5 from " + product.reviews + ' reviews">' +
            '<span class="stars" aria-hidden="true">★★★★★</span>' +
            "<span>" + product.rating.toFixed(1) + " (" + product.reviews + ")</span>" +
          "</div>" +
          '<p class="product-card__price">' + price +
            (product.discount ? '<span class="product-card__save">Save ' + product.discount + "%</span>" : "") +
          "</p>" +
        "</div>" +
      "</article>"
    );
  };

  window.GlowCatalog = {
    products: PRODUCTS,
    collections: COLLECTIONS,
    byId: byId,
    byCollection: byCollection,
    hydrate: hydrate,
    money: money,
    stars: stars,
    badgeFor: badgeFor,
    discountFor: discountFor,
    stockLabel: stockLabel,
    cardHTML: cardHTML,
    search: function (query) {
      const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
      if (!terms.length) return [];
      return searchIndex
        .filter(function (entry) {
          return terms.every(function (term) {
            return entry.haystack.indexOf(term) !== -1;
          });
        })
        .map(function (entry) {
          const concern = entry.product.concern.toLowerCase();
          const skin = entry.product.skinType.toLowerCase();
          const category = entry.product.categoryLabel.toLowerCase();
          const benefits = entry.product.benefits.join(" ").toLowerCase();

          const score = terms.reduce(function (total, term) {
            if (entry.name.indexOf(term) === 0) return total + 8;
            if (entry.name.indexOf(term) !== -1) return total + 5;
            if (entry.ingredients.indexOf(term) !== -1) return total + 4;
            if (category.indexOf(term) !== -1) return total + 3;
            if (concern.indexOf(term) !== -1 || skin.indexOf(term) !== -1) return total + 2;
            if (benefits.indexOf(term) !== -1) return total + 1;
            return total;
          }, 0);

          return { product: entry.product, score: score };
        })
        .sort(function (a, b) {
          return b.score - a.score;
        })
        .map(function (entry) {
          return entry.product;
        });
    },
    benefitTags: function () {
      const tags = [];
      PRODUCTS.forEach(function (product) {
        product.benefitTags.forEach(function (tag) {
          if (tags.indexOf(tag) === -1) tags.push(tag);
        });
      });
      return tags.sort();
    },
    bestsellers: function (limit) {
      return PRODUCTS.filter(function (product) {
        return product.bestseller;
      }).slice(0, limit || 4);
    },
    newArrivals: function (limit) {
      return PRODUCTS.filter(function (product) {
        return product.isNew;
      }).slice(0, limit || 4);
    },
    featured: function (limit) {
      return PRODUCTS.slice()
        .sort(function (a, b) {
          return (
            (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0) ||
            (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) ||
            b.reviews - a.reviews
          );
        })
        .slice(0, limit || PRODUCTS.length);
    }
  };
})();
