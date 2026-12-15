# FRESH CHICKEN — Phase 1 Research & Phase 2 Strategy

Market: Serbia · Language: Serbian (Latin script) · Currency: RSD
Method: Each reference was loaded in a real browser (desktop 1440px and mobile 390px). Screenshots are in `research/shots/`, and computed typography and colours were extracted from the DOM. Nothing below is assumed beyond what was observed.

---

## 1. Reference analysis

### REF 1 — porterandyork.com (homepage: structure, hero, navigation, shopping experience)

**What makes it excellent**
- The hero states the promise in one line: "Premium Meat. Delivered. Without Compromise." It sits over a dark, moody food shot (a steak in a cast-iron pan), so the category is unmistakable within a second.
- A **single repeated CTA**, "Start Your Order", appears in the hero, the header and after "How it works". There is only one decision to make.
- The page follows a strong narrative order: promise → provenance ("we supply chop houses") → process (aged, hand-cut, packed at 40°F) → categories → chef endorsement → "How it works" in 3 steps → CTA.
- **Process proof as visual storytelling**: an animated box opening makes the cold-chain packaging tangible.

**Weaknesses we avoid** (observed)
- Mobile shows a 10%-off email popup on top of a full-screen cookie wall. The first mobile screen contains no product at all.
- The hero has no direct route to products (no categories or prices), which costs one extra click.
- The two-tier navigation lists 8 meat categories plus 5 utility links, which is heavy.
- The category page has leftover "Lorem ipsum" in its FAQ, which damages trust.

**What we take → where**
| Element | Why it works | Our implementation |
|---|---|---|
| One-line promise over dark, appetizing photography | Instant category recognition, premium cue | Home hero: dark ink background, whole fresh chicken shot, condensed headline |
| Single, repeated primary CTA | Removes decision friction | "Poruči sada" (Order now) in header, hero, after "Kako funkcioniše" and in the final CTA |
| 3-step "How it works" | Cuts uncertainty about online fresh-meat ordering | "Kako funkcioniše" section in Delivery info + on `/dostava` |
| Process and cold-chain story | Food-safety reassurance | "Zašto mi" section: cold chain, packaging, labelled packs |

### REF 2 — porterandyork.com/product-category/buy-chicken-online (product cards, photography, PDP)

**What makes it excellent**
- The category intro opens with **reasons, not products**: "Not all chicken is created equal" with three icon pillars (Air-chilled · Skin-on · Completely natural). This is category education that justifies a premium price.
- The PDP shows a **serving hint beside the quantity** ("Serves 8"), a storage promise ("good in the fridge for 5–6 days"), and "Choose your delivery date at checkout."
- The PDP gallery mixes raw product with cooked serving shots, which sells the result and not only the raw cut.

**Weaknesses we avoid**
- Cards have only a "View product" button with **no add-to-cart, no weight and no per-kg price**. That forces a PDP visit for every item.
- Inconsistent image crops (300×225 next to 300×300), duplicated category tiles and placeholder images.

**What we take → where**
| Element | Why | Our implementation |
|---|---|---|
| Category education pillars | Justify premium, build trust | "Šta znači sveže kod nas" strip on shop page + PDP icon row |
| "Serves N" next to quantity | Converts kg into meals, which is easier to judge | "≈ 4 porcije" label under each weight option |
| Storage and shelf-life line on the PDP | Answers the #1 fresh-food objection | "Čuvanje" block plus "Rok trajanja" chip on the PDP |
| Raw + cooked gallery | Sells the outcome | PDP gallery: raw first, serving suggestion second (labelled "Predlog serviranja") |

### REF 3 — crowdcow.com (visual identity, typography, premium elements, interactions)

Observed tokens: the display face is a **heavy condensed grotesk** (h1 90px/700). The body face is a neutral sans. The palette is near-black `#131313`, cream `#FBF4EA` and deep burgundy `#4A0000`/`#6E1A14`, with a coral accent on category labels.

**What makes it excellent**
- **Confident typographic scale.** Huge condensed headlines ("All Our Best Sellers") make the store feel like a brand, not a template.
- **Restraint.** Three colours, generous whitespace and photography doing the emotional work.
- Product photography is consistent: top-down, light background, styled with herbs, one product per frame. A uniform crop makes the grid feel curated.
- On mobile the image comes first, then headline and CTA, with a full-width primary button.
- Small uppercase "eyebrow" labels (HOLIDAY SALE, THE HOLIDAY SHOP) structure the page.

**What we take → where**
| Element | Why | Our implementation |
|---|---|---|
| Heavy condensed display type plus a neutral body face | Premium, food-retail confidence | Archivo Condensed 800 for display, Archivo for body (one variable family, full č/ć/š/ž/đ support) |
| Restrained three-colour system | Premium and calm, so the photography carries the emotion | Ink + Bone + Paprika (CTA), with Herb green reserved for freshness and trust signals |
| Uniform product crops | Curated feel | All card images 4:3 with `object-cover`, same art direction |
| Eyebrow labels | Scannable hierarchy | Every section gets an eyebrow + headline + one-line subhead |

### REF 4 — crowdcow.com/shop/all (sales psychology, offers, bundles, trust, checkout)

**What makes it excellent**
- **Add-to-cart on the card.** Each card shows the weight pill and "+ Add to Box", so purchase is possible without a PDP visit.
- Up to two **badges per card** (a discount and a quality claim, e.g. "20% OFF · PASTURE RAISED").
- The **compare-at price** is struck through next to the sale price.
- **Category chips + Filters + Sort** ("Best selling, Best deals, Highest rated, Price"), with filters by *cooking method* and *occasion* (BBQ, Weeknight), not just by cut.
- Curated bundles ("Steak Lover Box") carry a **free-shipping badge**, which raises average order value.
- **Social proof at scale**: "Rated 4.6/5 from 176,000+ ratings", with each review linked to the product and farm.
- On the PDP: a **delivery date estimate tied to the postcode** ("Delivers by Thursday, Dec 17th to 95110").
- An announcement bar carries a deadline-driven shipping message.

**What we take → where**
| Element | Why | Our implementation |
|---|---|---|
| Add-to-cart directly on cards with weight pills | Removes a click; the biggest CRO lever in grocery | Every product card: weight chips → "Dodaj u korpu" → inline quantity stepper |
| Max two badges per card | Scannable, not noisy | `labels[]` in data, rendered max 2 |
| Filter by occasion and cooking method | Matches how people actually shop for dinner | Shop filters: Kategorija · Priprema (Roštilj, Rerna, Tiganj) · Prilika (Brza večera, Roštilj, Porodični ručak) |
| Bundles with clear value | Raises average order value | 4 bundles with savings *computed* from component prices |
| Delivery date estimate on the PDP | Concreteness beats vague promises | "Poručite do {cutoff} → isporuka {next slot}" from config |
| Linked review social proof | Trust | Review section linked to products, **only with real reviews** |

---

## 2. Synthesis: our original direction

**Concept: "Sveže. Precizno. Od poverenja."** (Fresh. Precise. Trusted.)
This is a modern Serbian butcher's counter, digitized: the confidence of a premium brand, the clarity of a pharmacy label and the warmth of Sunday lunch.

Distinctive (non-template) elements:
1. **Butcher-label system.** Weights, per-kg prices, storage temperature and shelf life appear in a monospaced "label" style, like a printed meat-counter ticket. It is a functional *and* recognisable brand device.
2. **Hero with live buy box.** The hero image carries a floating, functional product card for the #1 bestseller (choose weight, add to cart). A visitor can buy from the first screen.
3. **Free-delivery progress bar** in the cart drawer and on the mobile cart bar (shown only when enabled in config).
4. **Meal math.** Every weight option shows estimated portions ("≈ 4 porcije"), and bundles show "obroka za porodicu od 4".

## 3. Conversion strategy (every section has a job)

| Section | Commercial job | KPI it serves |
|---|---|---|
| Announcement bar | Delivery cut-off + free-delivery threshold | Conversion rate, average order value |
| Sticky header + search + cart count | Always one tap from buying | Conversion rate |
| Hero (promise + live buy box + category chips) | Instant understanding plus a buy path above the fold | Conversion rate |
| Bestsellers (add-to-cart on cards) | Fastest path to cart | Conversion rate |
| Bundles (computed savings, portions) | Raise basket size | Average order value |
| Why us (verifiable claims only) | Overcome the "buying raw meat online" fear | Trust |
| Offers (real, dated promotions from config) | Urgency without deception | Conversion rate, average order value |
| Reviews (real only; preview in test mode) | Social proof | Trust |
| Delivery info (steps, zones, slots, FAQ) | Remove logistics friction | Trust, conversion rate |
| Final CTA | Catch scrollers who are ready to buy | Conversion rate |
| Cart drawer: threshold bar + smart upsells | Raise basket size at the moment of intent | Average order value |
| One-page mobile checkout, cash on delivery available | Minimal friction; matches Serbian payment habits | Conversion rate |
| Confirmation: "add to next order" plus reorder | Repeat purchase | Repeat rate |

**Ethics guardrails (enforced in code):**
- Compare-at prices render only if `compareAtPrice` is set in data.
- Countdown timers render only for offers with a real `endsAt` date.
- The review section renders real reviews only. In test mode it shows clearly labelled examples ("PRIMER").
- Bundle savings are computed, never typed in.
- "Low stock" signals come from actual `stock` values only.

## 4. Payments for Serbia

- **Plaćanje pouzećem** (cash or card to the courier) remains a dominant method in Serbia, so it is included as a first-class option.
- **Online card payments**: Stripe does not onboard Serbian merchants. Local acquirers use hosted 3-D Secure payment pages; typical choices are Payten/NestPay (via banks such as Banca Intesa), AllSecure, Monri and ChipCard. The store has a `PaymentProvider` interface. A **mock test gateway** is implemented now (test mode only). A real provider is a single adapter that is added once you have a merchant contract.
- Test and production modes are strictly separated through env vars. In production mode the mock gateway is unavailable, and test orders are flagged.
- Planned (roadmap): NBS IPS QR ("IPS skeniraj") instant payments.

## 5. Placeholders that need real business input

Brand name · legal entity (PIB, matični broj, address) · delivery zones and fees · delivery cut-off and slots · free-delivery threshold (only if economics allow) · minimum order · real prices and stock · real reviews · payment provider contract · final product photography · Terms, privacy and returns text (perishable goods exception: legal review required).
