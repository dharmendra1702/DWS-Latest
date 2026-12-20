// Use only the project scope already documented in WORK_DEFAULTS.
// Custom case-study text or blocks in the Vault take priority.
export const projectWalkthroughs = {
  "ssd-nursery": [
    ["Choose plants", "The nursery’s product catalogue is the starting point. A shopper can browse the selection and add plants to a cart before moving to payment."],
    ["Review the cart and pay", "The cart brings the selection together in one place. Checkout uses Razorpay for the payment step."],
    ["Manage the store", "The storefront is paired with an admin panel for the nursery team. The project combines Django and PostgreSQL with Cloudinary for media and Razorpay for checkout."],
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
    ["Compare project types", "The Bangalore builder’s site presents land, residential projects and construction services."],
    ["Request a quote", "A quote request flow gives a visitor a way to move from exploring the offering to discussing a project."],
  ],
};
