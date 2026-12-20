// Owner-supplied product purposes. This never makes a hidden or missing app public.
const products = {
  lipi: {
    purpose: "Notes and productivity", category: "ProductivityApplication",
    help: "For help with a note, describe what you were doing and what you expected to see. Keep the contents of private notes out of your message.",
  },
  arthiq: {
    purpose: "Personal finance management", category: "FinanceApplication",
    help: "Use example amounts to describe a calculation or display issue. Leave out account numbers, statements, PINs and passwords.",
  },
  ownpath: {
    purpose: "Habits, routines and personal growth", category: "LifestyleApplication",
    help: "Tell us which part of your routine you were working on and what happened. A general example is enough. Keep personal journal entries private.",
  },
};

export function productInfo(app) {
  const key = app.name.trim().toLowerCase().replace(/\s+/g, "");
  return Object.hasOwn(products, key) ? products[key] : null;
}
