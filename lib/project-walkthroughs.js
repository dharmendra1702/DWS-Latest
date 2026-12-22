// Use only the project scope already documented in WORK_DEFAULTS.
// Custom case-study text or blocks in the Vault take priority.
export const projectWalkthroughs = {
  "ssd-nursery": [
    ["Browse the nursery", "A shopper starts with the plant catalogue. Someone buying several plants can collect their choices in one cart and review the selection together."],
    ["Pay for the order", "The next step is checkout. The nursery uses Razorpay to take payment for the cart, so the shopper can go from choosing plants to paying for the order on the same shopping journey."],
    ["Run the store", "The nursery team works from an admin panel. Behind the storefront, Django handles the application, PostgreSQL stores its data and Cloudinary serves the product images."],
    ["Planning a similar store?", "Bring a sample product list and explain how you handle deliveries. For a nursery, one useful question is whether a large potted tree can travel to the same places as a packet of seeds."],
  ],
  "subio-foods": [
    ["Meet the maker", "The site introduces the story behind the artisan food brand alongside its range of products."],
    ["Move from browsing to ordering", "The product showcase leads into an online order flow, giving customers a way to act on their selection."],
  ],
  "diyami-productions": [
    ["See the work", "Video embeds let visitors watch the production house’s work within the portfolio."],
    ["Move through the portfolio", "The site combines React with GSAP for movement between pieces of visual content."],
  ],
  "ac5-construction": [
    ["Find a service", "Service listings organize the UK construction company’s work around what a prospective customer needs."],
    ["Start a conversation", "The contact flow gives visitors a way to bring a project enquiry to the company after reviewing the services."],
  ],
  "kaivalya-builders": [
    ["Find the right kind of project", "A visitor looking for land has a different question from someone who already owns a plot and needs a builder. Kaivalya Builders presents land, residential projects and construction services on one Bangalore website."],
    ["Move from browsing to a quote", "After exploring the relevant work, the visitor can request a quote. Construction costs depend on the individual project, so this step starts a conversation about the work involved."],
    ["Planning a builder website?", "Group examples by the decisions your customers make. A useful enquiry brief for a contractor might include the site location, the kind of construction and the stage of planning. Decide what your team needs before its first call."],
  ],
};
