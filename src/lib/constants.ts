export const POST_CATEGORIES = [
  "Food",
  "Clothing",
  "Volunteering",
  "Donation",
  "Community Help",
  "Other",
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number];

export const REACTIONS = [
  { type: "LOVE", emoji: "❤️", label: "Love" },
  { type: "BLESSED", emoji: "🙏", label: "Blessed" },
  { type: "RESPECT", emoji: "👏", label: "Respect" },
  { type: "INSPIRED", emoji: "🌟", label: "Inspired" },
] as const;

export type ReactionType = (typeof REACTIONS)[number]["type"];

export const REWARD_CATALOG = [
  {
    id: "coffee-5",
    name: "$5 Coffee Gift Card",
    bpCost: 500,
    accent: "bg-sky/15 text-navy",
  },
  {
    id: "grocery-10",
    name: "$10 Grocery Gift Card",
    bpCost: 1000,
    accent: "bg-green/15 text-navy",
  },
  {
    id: "gift-25",
    name: "$25 Amazon/Target-style Gift Card",
    bpCost: 2500,
    accent: "bg-gold/20 text-navy",
  },
] as const;

export const BASE_POST_BP = 50;
export const REACTION_BP = 5;
