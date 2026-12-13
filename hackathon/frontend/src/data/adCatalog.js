// External comparison catalog: the ad patterns that already run everywhere,
// organised by industry and category. Each entry is a generic pattern seen
// across public ad libraries (Meta Ad Library, TikTok Creative Center,
// YouTube Ads), not one specific brand's ad. Replace or extend with a real
// export from those libraries; the shape stays the same.

const p = (id, industry, category, pattern, hook, script, structure, tags, visual, style, bpm) => ({
  id,
  industry,
  category,
  pattern,
  hook,
  script,
  structure,
  tags,
  visual,
  music: { style, bpm },
});

export const AD_CATALOG = [
  // Beauty & Cosmetics / Personal Care
  p("beauty-ba", "Beauty & Cosmetics", "Social proof", "Before/after selfie", "I used this for 7 days and look at my skin.", "Day one, my skin was dull. Day seven, it's glowing. No filter. Link in bio.", "NSNC", ["skin", "glow", "results", "days", "filter", "routine"], ["talking-head", "selfie", "before-after", "text-overlay"], "minimal-synth", 105),
  p("beauty-grwm", "Beauty & Cosmetics", "Lifestyle", "Get ready with me", "Get ready with me using only three products.", "Step one, cleanse. Step two, serum. Step three, moisturise. Shop the routine.", "BNNNC", ["routine", "products", "steps", "morning", "serum"], ["talking-head", "mirror", "close-up"], "minimal-synth", 100),
  p("beauty-derm", "Beauty & Cosmetics", "Education", "Expert explains the ingredient", "A dermatologist explains why vitamin C works.", "Most serums oxidise. Ours is stabilised. Here's the science. Try it today.", "BXNC", ["ingredient", "science", "dermatologist", "vitamin", "serum"], ["talking-head", "lab", "text-overlay"], "minimal-synth", 96),
  p("care-asmr", "Personal Care", "Lifestyle", "ASMR texture shot", "The texture says it all.", "Close-up pump. Swatch. Rub in. Shop now.", "BBBC", ["texture", "asmr", "close", "feel"], ["close-up", "macro", "asmr"], "ambient", 80),

  // Fitness & Sports / Health & Wellness
  p("fit-transform", "Fitness & Sports", "Social proof", "Transformation reel", "12 weeks. Same person. Here's what changed.", "Week one I couldn't run a mile. Week twelve, I ran a half marathon. Join the program.", "NSNC", ["transformation", "weeks", "results", "program", "body"], ["before-after", "b-roll", "text-overlay"], "percussion", 128),
  p("fit-mistakes", "Fitness & Sports", "Education", "3 mistakes countdown", "Stop doing these 3 exercises.", "Mistake three. Mistake two. Mistake one is the worst. Follow for more.", "XNNNC", ["mistakes", "exercises", "stop", "workout"], ["talking-head", "gym", "text-overlay", "fast-cuts"], "percussion", 130),
  p("well-routine", "Health & Wellness", "Lifestyle", "Calm morning routine", "My 5am routine that changed everything.", "Water first. Ten minutes of breathing. Then journaling. Start tomorrow.", "BNBBC", ["routine", "morning", "calm", "habits", "change"], ["b-roll", "voice-over", "warm-grade"], "ambient", 85),
  p("well-pain", "Health & Wellness", "Problem/solution", "If you struggle with...", "If you wake up tired every day, watch this.", "It's not your sleep. It's your evenings. Here's the fix. Book a free call.", "QXBC", ["tired", "sleep", "struggle", "fix", "energy"], ["talking-head", "text-overlay"], "minimal-synth", 100),

  // Food & Beverage / Hospitality
  p("food-pour", "Food & Beverage", "Product launch", "Slow-motion pour", "This is the drink everyone is talking about.", "Slow pour. Ice. First sip reaction. Available now.", "BBSC", ["drink", "taste", "new", "summer", "refreshing"], ["slow-motion", "close-up", "product-shot"], "electronic", 118),
  p("food-recipe", "Food & Beverage", "Education", "60-second recipe", "Dinner in 15 minutes with 4 ingredients.", "Four ingredients. One pan. Fifteen minutes. Save this recipe.", "NNBC", ["recipe", "dinner", "ingredients", "quick", "easy"], ["top-down", "hands", "fast-cuts"], "electronic", 120),
  p("food-taste", "Food & Beverage", "Social proof", "Blind taste test", "We asked strangers to taste ours vs the leading brand.", "Cup A or cup B? Everyone picked ours. Try it yourself.", "QBSC", ["taste", "test", "strangers", "blind", "brand"], ["street", "handheld", "reaction"], "percussion", 124),
  p("hosp-tour", "Hospitality & Tourism", "Lifestyle", "POV room tour", "POV: you just checked in.", "Door opens. Ocean view. Breakfast on the terrace. Book your stay.", "BBBC", ["pov", "room", "view", "stay", "escape"], ["pov", "gimbal", "drone"], "ambient", 90),

  // Technology & Software / Professional Services
  p("tech-demo", "Technology & Software", "Product launch", "Screen-recording demo", "This tool does in 5 minutes what took me 5 hours.", "Here's the old way. Here's the new way. Start your free trial.", "NXBC", ["tool", "time", "hours", "automate", "workflow", "free", "trial"], ["screen-recording", "talking-head", "zoom-ins"], "electronic", 122),
  p("tech-pain", "Technology & Software", "Problem/solution", "Spreadsheet chaos", "Still managing everything in spreadsheets?", "Five tabs. Ten versions. Zero clarity. There's a better way. Try it free.", "QNXC", ["spreadsheets", "chaos", "manage", "better", "team"], ["screen-recording", "text-overlay"], "electronic", 118),
  p("svc-founder", "Professional Services", "Social proof", "Founder talking head", "I built this agency because nobody explained marketing honestly.", "When I started, everyone sold magic. We show the numbers. Book a call.", "SXNC", ["founder", "agency", "honest", "numbers", "clients"], ["talking-head", "office"], "minimal-synth", 100),
  p("svc-objection", "Professional Services", "Education", "Is it worth it?", "Is hiring an agency actually worth it?", "Short answer: depends. Here's how to tell. Book a free audit.", "QBBC", ["worth", "hiring", "agency", "cost", "audit"], ["talking-head", "text-overlay"], "minimal-synth", 98),

  // Fashion & Apparel / Retail & E-commerce / Luxury
  p("fash-haul", "Fashion & Apparel", "Lifestyle", "Try-on haul", "Trying on the new collection so you don't have to.", "Look one. Look two. Look three is my favourite. Shop the link.", "BNNNC", ["try", "collection", "looks", "outfit", "style"], ["mirror", "fast-cuts", "transitions"], "electronic", 124),
  p("fash-transition", "Fashion & Apparel", "Product launch", "Outfit transition snap", "One snap, new outfit.", "Snap. Outfit change. Snap. Another. Drop is live.", "BBBC", ["outfit", "drop", "transition", "new"], ["transitions", "fast-cuts", "full-body"], "percussion", 132),
  p("retail-unbox", "Retail & E-commerce", "Social proof", "Unboxing first impression", "Unboxing the product with 10,000 five-star reviews.", "Box. Packaging. First touch. Honest verdict. Link below.", "NBBSC", ["unboxing", "reviews", "stars", "honest", "verdict"], ["hands", "close-up", "top-down"], "minimal-synth", 104),
  p("retail-offer", "Retail & E-commerce", "Offer/discount", "Limited-time offer", "48 hours only: 30% off everything.", "Bestsellers are back. Thirty percent off. Ends Sunday. Shop now.", "NBNC", ["offer", "discount", "sale", "limited", "hours"], ["product-shot", "text-overlay", "countdown"], "percussion", 128),
  p("lux-cinematic", "Luxury & Premium Goods", "Brand story", "Cinematic craft story", "Every piece takes 40 hours by hand.", "Leather selected. Stitched by hand. Signed by the maker. Discover the collection.", "NBBC", ["craft", "hand", "hours", "heritage", "premium"], ["cinematic", "macro", "slow-motion", "warm-grade"], "ambient", 80),

  // Real Estate / Home & Interior / Architecture
  p("re-tour", "Real Estate", "Product launch", "Walkthrough tour", "Inside a $1.2M home with a hidden room.", "Front door. Kitchen. Then this secret door. Book a viewing.", "NBSC", ["home", "tour", "inside", "hidden", "viewing"], ["gimbal", "pov", "wide"], "electronic", 110),
  p("re-tips", "Real Estate", "Education", "First-time buyer tips", "3 things I wish I knew before buying my first home.", "One, get pre-approved. Two, inspect everything. Three, negotiate. DM me.", "NNNNC", ["buyer", "tips", "home", "first", "mortgage"], ["talking-head", "text-overlay"], "minimal-synth", 100),
  p("home-makeover", "Home & Interior Design", "Social proof", "Room makeover reveal", "We transformed this room for under $500.", "Before. Paint. Shelves. Lighting. After. Get the guide.", "NBBBNC", ["makeover", "room", "budget", "before", "after"], ["before-after", "timelapse", "wide"], "electronic", 116),

  // Education / Finance
  p("edu-hack", "Education & E-learning", "Education", "Study hack", "This study method doubled my grades.", "Active recall. Spaced repetition. Teach it back. Join the course.", "NBBBC", ["study", "method", "grades", "learn", "course"], ["talking-head", "text-overlay", "b-roll"], "minimal-synth", 100),
  p("edu-myth", "Education & E-learning", "Problem/solution", "Myth vs fact", "You don't need talent to learn languages.", "Myth: talent. Fact: method. Here's the method. Start free.", "XXBC", ["myth", "fact", "learn", "talent", "method"], ["talking-head", "split-screen"], "minimal-synth", 98),
  p("fin-numbers", "Finance & Fintech", "Education", "Money math", "If you save $5 a day, here's what happens in 10 years.", "Five dollars a day. Invested. Ten years later. Open your account.", "NNNC", ["save", "money", "invest", "years", "account"], ["text-overlay", "motion-graphics"], "electronic", 112),
  p("fin-fear", "Finance & Fintech", "Problem/solution", "Hidden fees", "Your bank is charging you fees you don't know about.", "Monthly fee. Transfer fee. Exchange fee. Switch in 5 minutes.", "XNNNC", ["fees", "bank", "hidden", "switch", "charges"], ["talking-head", "screen-recording"], "minimal-synth", 104),

  // Automotive / Travel / Entertainment / Events
  p("auto-drive", "Automotive", "Product launch", "Cinematic drive", "Built for roads that don't exist yet.", "Mountain road. Engine sound. Logo reveal. Book a test drive.", "BBBC", ["drive", "road", "power", "new", "test"], ["cinematic", "drone", "slow-motion"], "percussion", 120),
  p("travel-list", "Travel & Lifestyle", "Education", "Top 5 places", "5 places you need to see before they get famous.", "Number five. Four. Three. Two. Number one will surprise you. Save this.", "NNNNNC", ["places", "travel", "hidden", "famous", "list"], ["drone", "fast-cuts", "text-overlay"], "electronic", 122),
  p("ent-trailer", "Entertainment & Media", "Product launch", "Trailer cut", "This summer, everything changes.", "Quick flashes. Rising music. Title card. Out now.", "BBBC", ["summer", "trailer", "new", "out"], ["cinematic", "fast-cuts", "title-card"], "percussion", 126),
  p("events-recap", "Events & Experiences", "Social proof", "Event recap", "This is what 2,000 people experienced last night.", "Doors open. Crowd. Peak moment. Next date announced. Get tickets.", "NBBNC", ["event", "crowd", "night", "tickets", "experience"], ["handheld", "fast-cuts", "crowd"], "electronic", 128),
];

export const AD_CATEGORIES = [...new Set(AD_CATALOG.map((a) => a.category))];
