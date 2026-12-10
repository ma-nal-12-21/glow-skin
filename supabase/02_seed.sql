-- ==========================================================================
-- GlowSkin — Product seed
-- Generated from the bundled demo catalogue (31 products).
-- Idempotent: existing rows are never overwritten by re-running this file.
-- ==========================================================================

insert into public.products
  (id, name, category, short_description, description, price, original_price,
   images, ingredients, benefits, skin_type, concern, size, how_to,
   rating, review_count, stock_quantity, bestseller, is_new, active)
values
(
  'hydrating-moisturizer', 'Hydrating Moisturizer', 'skincare', 'Locks moisture all day', 'A cushiony, ceramide-rich cream that drenches skin in lasting hydration without a heavy finish. The kind of moisturiser you reach for without thinking, morning and night.',
  22.00, null,
  ARRAY['Assets/images/skincare1.jfif']::text[], ARRAY['Ceramides', 'Squalane', 'Glycerin', 'Oat extract']::text[], ARRAY['48 hours of continuous hydration', 'Supports the skin''s moisture barrier', 'Absorbs fully, with no residue']::text[],
  'Dry & dehydrated', 'Hydration', '50 ml / 1.7 fl oz', 'Warm a pea-sized amount between fingertips and press into clean skin, morning and evening.',
  4.80, 214, 15,
  true, false, true
),
(
  'gentle-face-cleanser', 'Gentle Face Cleanser', 'skincare', 'Removes impurities without drying', 'A silken amino-acid gel that dissolves sunscreen, excess oil and the day itself — then rinses away clean, leaving skin soft rather than stripped.',
  18.00, null,
  ARRAY['Assets/images/skincare2.jfif']::text[], ARRAY['Amino-acid cleansers', 'Ceramides', 'Niacinamide', 'Allantoin']::text[], ARRAY['Cleanses without stripping', 'Calms visible redness', 'Respects the skin barrier']::text[],
  'All skin types, including sensitive', 'Cleansing', '236 ml / 8 fl oz', 'Massage over damp skin, then rinse with lukewarm water. Use morning and night.',
  4.70, 186, 42,
  false, false, true
),
(
  'refreshing-toner', 'Refreshing Toner', 'skincare', 'Deep care for tired skin', 'A weightless veil of rose water and panthenol that replenishes skin after cleansing and readies it for everything that follows.',
  15.00, null,
  ARRAY['Assets/images/skincare3.jfif']::text[], ARRAY['Rose water', 'Panthenol', 'Allantoin']::text[], ARRAY['Replenishes after cleansing', 'Softens and preps the skin', 'Weightless, non-sticky finish']::text[],
  'All skin types', 'Dullness', '150 ml / 5 fl oz', 'Sweep a few drops over clean skin with your palms, then follow with serum.',
  4.60, 92, 39,
  false, false, true
),
(
  'nourishing-face-mask', 'Nourishing Face Mask', 'skincare', 'A weekly reset for tired skin', 'A rich, comfort-first treatment with shea butter and colloidal oat. Leave it on for ten quiet minutes and let the week melt away.',
  20.00, null,
  ARRAY['Assets/images/skincare4.jfif']::text[], ARRAY['Shea butter', 'Ceramides', 'Colloidal oat']::text[], ARRAY['Intensive, overnight-level nourishment', 'Soothes tightness and flaking', 'Plumps the look of fine lines']::text[],
  'Dry & mature', 'Nourishment', '75 ml / 2.5 fl oz', 'Apply an even layer to clean skin once or twice a week. Leave for 10 minutes, then massage in the excess.',
  4.70, 74, 34,
  false, false, true
),
(
  'daily-defense-spf-50', 'Daily Defense SPF 50', 'skincare', 'Weightless broad-spectrum protection', 'The invisible daily step that protects everything else you do for your skin. A fluid, no-white-cast formula that sits beautifully under makeup.',
  35.00, null,
  ARRAY['Assets/images/skincare5.jfif']::text[], ARRAY['Zinc oxide', 'Niacinamide', 'Vitamin E']::text[], ARRAY['Broad-spectrum SPF 50', 'Invisible on every skin tone', 'Comfortable under makeup']::text[],
  'All skin types', 'Protection', '50 ml / 1.7 fl oz', 'Apply generously as the final step of your morning routine, and reapply through the day.',
  4.90, 301, 36,
  true, false, true
),
(
  'luminous-eye-cream', 'Luminous Eye Cream', 'skincare', 'Cares for the delicate eye area', 'A cooling, silky cream with caffeine and peptides, made for the thinnest skin on your face. Pat it on and let the day look less tired.',
  10.00, null,
  ARRAY['Assets/images/skincare6.jfif']::text[], ARRAY['Caffeine', 'Peptides', 'Hyaluronic acid']::text[], ARRAY['Brightens tired-looking eyes', 'Softens the look of fine lines', 'Cooling, silky texture']::text[],
  'All skin types', 'Fine lines', '15 ml / 0.5 fl oz', 'Gently pat a small amount around the orbital bone morning and evening.',
  4.50, 58, 49,
  false, false, true
),
(
  'botanical-body-wash', 'Botanical Body Wash', 'skincare', 'A soft, plant-based daily cleanse', 'A sulphate-free wash with aloe and colloidal oat that turns an ordinary shower into a small ceremony. Skin is left soft, calm and lightly scented.',
  45.00, null,
  ARRAY['Assets/images/skincare7.jfif']::text[], ARRAY['Aloe vera', 'Colloidal oat', 'Coconut-derived cleansers']::text[], ARRAY['Gentle, sulphate-free lather', 'Leaves skin soft, never tight', 'Calming botanical scent']::text[],
  'All skin types', 'Body care', '250 ml / 8.4 fl oz', 'Massage onto damp skin, rinse well. Follow with Silk Body Lotion.',
  4.60, 63, 19,
  false, true, true
),
(
  'silk-body-lotion', 'Silk Body Lotion', 'skincare', 'Hydrates, softens and soothes', 'A fast-absorbing lotion with shea butter and vitamin E that keeps skin comfortable long after the bottle is out of reach.',
  10.00, null,
  ARRAY['Assets/images/skincare8.jfif']::text[], ARRAY['Shea butter', 'Vitamin E', 'Glycerin']::text[], ARRAY['Fast-absorbing hydration', 'Softens rough areas', 'Lightly scented, never heavy']::text[],
  'Normal to dry', 'Body care', '200 ml / 6.7 fl oz', 'Smooth over warm, damp skin after showering, paying attention to elbows and knees.',
  4.70, 88, 28,
  false, false, true
),
(
  'vitamin-c-serum', 'Vitamin C Serum', 'serums', 'Brightens & evens skin tone', 'A 15% vitamin C concentrate stabilised with ferulic acid — our most-loved formula for lifting dullness and revealing a clearer, more even tone over time.',
  28.00, null,
  ARRAY['Assets/images/serum1.jfif']::text[], ARRAY['15% Vitamin C', 'Ferulic acid', 'Vitamin E', 'Squalane']::text[], ARRAY['Brightens dull, tired skin', 'Evens tone and texture', 'Defends against daily stressors']::text[],
  'All skin types', 'Radiance', '30 ml / 1 fl oz', 'Apply 3–4 drops to clean skin before moisturiser, in the morning. Always follow with SPF.',
  4.90, 412, 39,
  true, false, true
),
(
  'hyaluronic-acid-serum', 'Hyaluronic Acid Serum', 'serums', 'Intense hydration boost', 'Three molecular weights of hyaluronic acid draw moisture into every layer of the skin, for a plumped, dewy finish that lasts all day.',
  24.00, null,
  ARRAY['Assets/images/serum2.jfif']::text[], ARRAY['Multi-weight hyaluronic acid', 'Panthenol', 'Glycerin']::text[], ARRAY['Deep, lasting hydration', 'Plumps the look of dehydration lines', 'Layers beautifully with any routine']::text[],
  'All skin types', 'Hydration', '30 ml / 1 fl oz', 'Press 2–3 drops into damp skin morning and evening, then seal with moisturiser.',
  4.80, 268, 18,
  false, false, true
),
(
  'niacinamide-serum', 'Niacinamide Serum', 'serums', 'Controls oil & minimizes pores', 'A 10% niacinamide and zinc formula that quietly balances oil, refines the look of pores and calms the occasional blemish.',
  22.00, null,
  ARRAY['Assets/images/serum3.jfif']::text[], ARRAY['10% Niacinamide', 'Zinc PCA', 'Panthenol']::text[], ARRAY['Balances excess oil', 'Minimises the look of pores', 'Calms blemishes']::text[],
  'Oily & combination', 'Oil & pores', '30 ml / 1 fl oz', 'Apply 3 drops to clean skin, morning or evening, before moisturiser.',
  4.70, 231, 19,
  false, false, true
),
(
  'retinol-serum', 'Retinol Serum', 'serums', 'Anti-aging & skin renewal', 'A gentle 0.5% retinol cushioned in squalane to support skin renewal while you sleep — with less of the usual drama.',
  35.00, null,
  ARRAY['Assets/images/serum4.jfif']::text[], ARRAY['0.5% Retinol', 'Squalane', 'Vitamin E', 'Bisabolol']::text[], ARRAY['Smooths the look of fine lines', 'Supports nightly cell renewal', 'Buffered for comfort']::text[],
  'Normal & mature', 'Fine lines', '30 ml / 1 fl oz', 'At night, apply 2–3 drops to clean, dry skin two to three times a week. Always wear SPF the next morning.',
  4.60, 143, 4,
  false, false, true
),
(
  'salicylic-acid-serum', 'Salicylic Acid Serum', 'serums', 'Clears pores & refines', 'A 2% salicylic acid treatment with green tea that travels into the pore to clear congestion and refine texture, without that tight feeling.',
  18.00, null,
  ARRAY['Assets/images/serum5.jfif']::text[], ARRAY['2% Salicylic acid', 'Green tea', 'Allantoin']::text[], ARRAY['Clears congested pores', 'Calms active breakouts', 'Refines uneven texture']::text[],
  'Oily & blemish-prone', 'Blemishes', '30 ml / 1 fl oz', 'Apply 2–3 drops to blemish-prone areas in the evening, two to three times a week.',
  4.70, 176, 45,
  false, false, true
),
(
  'alpha-arbutin-serum', 'Alpha Arbutin Serum', 'serums', 'Targets hyperpigmentation', 'A 2% alpha arbutin serum with hyaluronic acid, made to gently soften the look of dark spots and post-blemish marks.',
  30.00, null,
  ARRAY['Assets/images/serum6.jfif']::text[], ARRAY['2% Alpha arbutin', 'Hyaluronic acid', 'Licorice root']::text[], ARRAY['Fades the look of dark spots', 'Evens overall tone', 'Gentle enough for daily use']::text[],
  'All skin types', 'Dark spots', '30 ml / 1 fl oz', 'Apply to clean skin morning and evening, focusing on areas of concern. Follow with SPF in the morning.',
  4.60, 97, 14,
  false, false, true
),
(
  'ceramide-barrier-serum', 'Ceramide Barrier Serum', 'serums', 'Rebuilds the skin barrier', 'A replenishing blend of ceramides, cholesterol and fatty acids in the ratio skin recognises — for days when everything feels a little too much.',
  10.00, null,
  ARRAY['Assets/images/serum7.jfif']::text[], ARRAY['Ceramides', 'Cholesterol', 'Fatty acids', 'Panthenol']::text[], ARRAY['Restores a compromised barrier', 'Soothes sensitivity and redness', 'Reduces tightness']::text[],
  'Sensitive & reactive', 'Barrier repair', '30 ml / 1 fl oz', 'Apply 2–3 drops to clean skin morning and evening, before your moisturiser.',
  4.80, 121, 43,
  false, true, true
),
(
  'peptide-firming-serum', 'Peptide Firming Serum', 'serums', 'Strengthens collagen structure', 'A five-peptide complex with niacinamide that supports firmness and elasticity, so skin looks lifted and feels beautifully smooth.',
  20.00, null,
  ARRAY['Assets/images/serum8.jfif']::text[], ARRAY['5-Peptide complex', 'Niacinamide', 'Hyaluronic acid']::text[], ARRAY['Firmer-looking, springy skin', 'Smooths rough texture', 'Supports elasticity over time']::text[],
  'All skin types', 'Firmness', '30 ml / 1 fl oz', 'Apply 3 drops to clean skin morning and evening. Follow with moisturiser.',
  4.70, 108, 50,
  false, true, true
),
(
  'daily-face-wash', 'Daily Face Wash', 'daily-care', 'Gentle cleansing for everyday use', 'A soft, low-foam wash that handles the everyday without upsetting the balance of your skin. Simple, and quietly excellent.',
  20.00, null,
  ARRAY['Assets/images/dailycare2.jfif']::text[], ARRAY['Glycerin', 'Allantoin', 'Coconut-derived cleansers']::text[], ARRAY['Cleanses gently, every day', 'Leaves skin comfortable', 'Suitable for sensitive skin']::text[],
  'All skin types', 'Cleansing', '150 ml / 5 fl oz', 'Massage over damp skin morning and evening, then rinse with lukewarm water.',
  4.70, 142, 23,
  false, false, true
),
(
  'daily-uv-fluid', 'Daily UV Fluid SPF 50', 'daily-care', 'Lightweight daily sun protection', 'A barely-there UV fluid that makes the most important step of your routine the easiest one to keep.',
  18.00, null,
  ARRAY['Assets/images/dailycare3.jfif']::text[], ARRAY['UV filters', 'Niacinamide', 'Vitamin E']::text[], ARRAY['SPF 50 protection', 'Lightweight, non-greasy feel', 'Layers under makeup']::text[],
  'All skin types', 'Protection', '50 ml / 1.7 fl oz', 'Apply each morning as the last step in your routine, and reapply after sun exposure.',
  4.60, 118, 40,
  false, false, true
),
(
  'night-repair-cream', 'Night Repair Cream', 'daily-care', 'Restores skin overnight', 'A rich overnight cream that works while you rest, leaving skin restful, soft and replenished by morning.',
  24.00, null,
  ARRAY['Assets/images/dailycare4.jfif']::text[], ARRAY['Ceramides', 'Peptides', 'Shea butter']::text[], ARRAY['Deep overnight nourishment', 'Supports natural repair', 'Wakes skin soft and supple']::text[],
  'Dry & mature', 'Repair', '50 ml / 1.7 fl oz', 'Apply as the final step of your evening routine, pressing gently into skin.',
  4.80, 203, 14,
  false, false, true
),
(
  'essential-moisturizer', 'Essential Moisturizer', 'daily-care', 'Protects, hydrates and softens', 'The everyday moisturiser, distilled to what skin actually needs: enduring hydration and a calm, comfortable finish.',
  14.00, null,
  ARRAY['Assets/images/dailycare5.jfif']::text[], ARRAY['Ceramides', 'Hyaluronic acid', 'Glycerin']::text[], ARRAY['All-day hydration', 'Softens and smooths', 'Fragrance-free']::text[],
  'All skin types', 'Hydration', '50 ml / 1.7 fl oz', 'Apply to clean skin morning and evening, before SPF in the morning.',
  4.60, 115, 20,
  false, false, true
),
(
  'hydrating-lip-balm', 'Hydrating Lip Balm', 'lip-care', 'Daily moisture & protection', 'A buttery balm with shea and beeswax that keeps lips soft through cold mornings, long days and everything in between.',
  10.00, null,
  ARRAY['Assets/images/lipcare1.jfif']::text[], ARRAY['Shea butter', 'Beeswax', 'Vitamin E']::text[], ARRAY['All-day moisture', 'Soothes dry lips', 'Invisible, comfortable finish']::text[],
  'All skin types', 'Dryness', '4 g', 'Sweep over lips as often as needed, morning and night.',
  4.80, 156, 17,
  false, false, true
),
(
  'sugar-lip-scrub', 'Sugar Lip Scrub', 'lip-care', 'Exfoliates for soft lips', 'Fine sugar suspended in jojoba oil — a small ritual that leaves lips impossibly smooth and ready for balm.',
  14.00, null,
  ARRAY['Assets/images/lipcare2.jfif']::text[], ARRAY['Fine sugar', 'Jojoba oil', 'Shea butter']::text[], ARRAY['Gently buffs away flakes', 'Leaves lips smooth', 'Mess-free formula']::text[],
  'All skin types', 'Texture', '15 g', 'Massage over clean lips two to three times a week, then wipe away and apply balm.',
  4.70, 89, 31,
  false, false, true
),
(
  'overnight-lip-mask', 'Overnight Lip Mask', 'lip-care', 'Intense repair treatment', 'A thick, berry-tinted mask that works overnight, so you wake to lips that feel soft, full and cared for.',
  18.00, null,
  ARRAY['Assets/images/lipcare3.jfif']::text[], ARRAY['Berry wax', 'Hyaluronic acid', 'Vitamin E']::text[], ARRAY['Intensive overnight repair', 'Softens dry, cracked lips', 'Subtle berry tint']::text[],
  'All skin types', 'Repair', '20 g', 'Apply a generous layer before bed. Use the included applicator and rinse clean each morning.',
  4.90, 244, 6,
  true, false, true
),
(
  'nourishing-lip-oil', 'Nourishing Lip Oil', 'lip-care', 'Glossy shine with care', 'A glassy, non-sticky oil that looks like a gloss and behaves like a treatment, with a sheer rose flush.',
  16.00, null,
  ARRAY['Assets/images/lipcare4.jfif']::text[], ARRAY['Jojoba oil', 'Rosehip oil', 'Vitamin E']::text[], ARRAY['High-shine, glassy finish', 'Conditions and softens', 'Sheer rose tint']::text[],
  'All skin types', 'Dryness', '6 ml', 'Sweep over bare lips or layer over balm for extra shine.',
  4.70, 132, 46,
  false, true, true
),
(
  'nourishing-shampoo', 'Nourishing Shampoo', 'hair-care', 'Gentle daily cleanse', 'A creamy, sulphate-free shampoo with coconut milk that cleanses the scalp without leaving hair feeling stripped.',
  18.00, null,
  ARRAY['Assets/images/haircare1.jfif']::text[], ARRAY['Coconut milk', 'Amino-acid cleansers', 'Aloe vera']::text[], ARRAY['Gentle daily cleanse', 'Softens without weight', 'Calms the scalp']::text[],
  'All hair types', 'Cleansing', '300 ml / 10 fl oz', 'Massage into wet scalp, lather gently, then rinse thoroughly. Follow with conditioner.',
  4.70, 118, 40,
  false, false, true
),
(
  'hydrating-conditioner', 'Hydrating Conditioner', 'hair-care', 'Smooth & detangle hair', 'A weightless conditioner with argan and shea that smooths the cuticle, detangles knots and leaves hair soft to the touch.',
  20.00, null,
  ARRAY['Assets/images/haircare2.jfif']::text[], ARRAY['Shea butter', 'Argan oil', 'Panthenol']::text[], ARRAY['Detangles with ease', 'Smooths frizz', 'Weightless softness']::text[],
  'All hair types', 'Frizz', '300 ml / 10 fl oz', 'Apply to mid-lengths and ends after shampooing. Leave for two minutes, then rinse.',
  4.70, 104, 44,
  false, false, true
),
(
  'hair-repair-oil', 'Hair Repair Oil', 'hair-care', 'Boosts shine & strength', 'A few drops of camellia and argan oil, warmed between the palms — instant gloss, without a heavy film.',
  22.00, null,
  ARRAY['Assets/images/haircare3.jfif']::text[], ARRAY['Argan oil', 'Camellia oil', 'Vitamin E']::text[], ARRAY['Boosts natural shine', 'Tames flyaways', 'Lightweight, non-greasy']::text[],
  'All hair types', 'Shine', '50 ml / 1.7 fl oz', 'Warm two to three drops between palms and smooth through dry ends, or apply to damp hair before styling.',
  4.80, 87, 36,
  false, false, true
),
(
  'deep-hair-mask', 'Deep Hair Mask', 'hair-care', 'Weekly repair treatment', 'A rich weekly mask with keratin amino acids that helps rebuild the look of strength and softness in dry, overworked hair.',
  25.00, null,
  ARRAY['Assets/images/haircare4.jfif']::text[], ARRAY['Shea butter', 'Keratin amino acids', 'Macadamia oil']::text[], ARRAY['Deep weekly repair', 'Reduces the look of breakage', 'Silky, healthy finish']::text[],
  'Dry & damaged hair', 'Repair', '200 ml / 6.7 fl oz', 'Apply to damp hair once a week, leave for 10 minutes, then rinse thoroughly.',
  4.80, 93, 18,
  false, false, true
),
(
  'starter-glow-kit', 'Starter Glow Kit', 'bundles', 'Cleanser, toner & moisturizer', 'The three-step beginning, edited for you: a gentle cleanse, a refreshing tone and a moisturiser that holds it all together.',
  45.00, 55.00,
  ARRAY['Assets/images/bundle1.jfif']::text[], ARRAY['Gentle Face Cleanser', 'Refreshing Toner', 'Hydrating Moisturizer']::text[], ARRAY['Everything you need to start', 'Save $10 versus separates', 'Kind to every skin type']::text[],
  'All skin types', 'Routine', '3-piece set', 'Cleanse, tone, then moisturise morning and evening.',
  4.90, 164, 42,
  true, false, true
),
(
  'glow-routine-set', 'Glow Routine Set', 'bundles', 'A four-step routine for radiance', 'Our most complete everyday ritual: cleanse, treat, hydrate and protect — four formulas designed to work in sequence.',
  75.00, 95.00,
  ARRAY['Assets/images/bundle2.jfif']::text[], ARRAY['Gentle Face Cleanser', 'Vitamin C Serum', 'Hydrating Moisturizer', 'Daily Defense SPF 50']::text[], ARRAY['A complete morning routine', 'Save $20 versus separates', 'Formulas made to layer']::text[],
  'All skin types', 'Routine', '4-piece set', 'Cleanse, apply serum, moisturise, then finish with SPF each morning.',
  4.90, 209, 25,
  false, false, true
),
(
  'luxury-gift-set', 'Luxury Gift Set', 'bundles', 'The complete premium ritual', 'A considered edit of our favourites, presented in a keepsake box — the gift that feels like a quiet kind of luxury.',
  120.00, null,
  ARRAY['Assets/images/bundle3.jfif']::text[], ARRAY['Gentle Face Cleanser', 'Vitamin C Serum', 'Night Repair Cream', 'Overnight Lip Mask']::text[], ARRAY['A complete day-to-night ritual', 'Presented in a keepsake box', 'Gift-ready, always']::text[],
  'All skin types', 'Gifting', '4-piece gift set', 'Use as a complete routine, morning and evening.',
  4.80, 76, 3,
  false, false, true
)
on conflict (id) do nothing;

-- Shipping rules (mirrors Assets/js/commerce.js fallbacks)
insert into public.shipping_methods (id, label, fee, min_days, max_days, free_threshold, blurb, active)
values
  ('standard', 'Standard delivery', 6.95, 3, 5, 50, 'Tracked, carbon-neutral delivery.', true),
  ('express', 'Express delivery', 14.95, 1, 2, null, 'Priority dispatch, signature on arrival.', true)
on conflict (id) do update set
  label = excluded.label, fee = excluded.fee, min_days = excluded.min_days,
  max_days = excluded.max_days, free_threshold = excluded.free_threshold,
  blurb = excluded.blurb, active = excluded.active;

-- Demo coupon codes
insert into public.coupons (code, type, value, label, active)
values
  ('WELCOME10', 'percent', 10, '10% off formulas', true),
  ('GLOW15', 'percent', 15, '15% off formulas', true),
  ('FREESHIP', 'shipping', 0, 'Complimentary delivery', true)
on conflict (code) do update set
  type = excluded.type, value = excluded.value, label = excluded.label, active = excluded.active;
