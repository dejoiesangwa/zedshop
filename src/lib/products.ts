import p1 from "@/assets/p1.jpg";
import p2 from "@/assets/p2.jpg";
import p3 from "@/assets/p3.jpg";
import p4 from "@/assets/p4.jpg";
import p5 from "@/assets/p5.jpg";
import p6 from "@/assets/p6.jpg";

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  rating: number;
  reviews: number;
  badge?: string;
  description: string;
};

export const products: Product[] = [
  { id: "woven-basket", name: "Handwoven Sisal Basket", category: "Home", price: 28, image: p1, rating: 4.9, reviews: 142, badge: "Bestseller", description: "Hand-coiled by artisans in the Northern Province. Each basket takes 18 hours of patient weaving from natural sisal and sweetgrass." },
  { id: "emerald-mug", name: "Emerald Glaze Ceramic Mug", category: "Kitchen", price: 22, image: p2, rating: 4.8, reviews: 89, badge: "New", description: "Wheel-thrown stoneware with a signature emerald celadon glaze and rich tobacco rim. Microwave and dishwasher safe." },
  { id: "leather-tote", name: "Full-Grain Leather Tote", category: "Bags", price: 96, image: p3, rating: 4.9, reviews: 211, badge: "Trending", description: "Vegetable-tanned leather that softens beautifully with age. Roomy enough for a 15\" laptop, a notebook, and your morning baguette." },
  { id: "single-origin-coffee", name: "Single-Origin Coffee · 250g", category: "Pantry", price: 14, image: p4, rating: 4.7, reviews: 308, description: "Washed Bourbon from Nyamasheke, roasted in small batches. Notes of brown sugar, blackcurrant, and bergamot." },
  { id: "kitenge-cloth", name: "Hand-Printed Kitenge Cloth", category: "Textiles", price: 38, image: p5, rating: 4.9, reviews: 67, badge: "Limited", description: "Two-yard panel of wax-resist printed cotton in our exclusive emerald and amber colorway. Sewn locally." },
  { id: "amber-necklace", name: "Amber & Glass Beaded Necklace", category: "Jewelry", price: 54, image: p6, rating: 5.0, reviews: 41, description: "Strand of polished amber, emerald glass, and ebony beads with a hand-wrought brass clasp. One-of-a-kind." },
];

export const categories = [
  { name: "Home", count: 124 },
  { name: "Kitchen", count: 86 },
  { name: "Bags", count: 52 },
  { name: "Pantry", count: 73 },
  { name: "Textiles", count: 41 },
  { name: "Jewelry", count: 38 },
];
