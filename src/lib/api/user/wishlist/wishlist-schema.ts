import { z } from "zod";

export const wishlistItemSchema = z.object({
  id: z.string(),
  product: z.object({
    id: z.string(),
    name: z.string(),
    price: z.number(),
    originalPrice: z.number(),
    discount: z.number(),
    image: z.string(),
    rating: z.number(),
    reviewCount: z.number(),
    isAvailable: z.boolean(),
    category: z.string(),
    brand: z.string(),
  }),
  addedAt: z.string().datetime(),
});

export type WishlistItem = z.infer<typeof wishlistItemSchema>;

export const wishlistSchema = z.array(wishlistItemSchema);

export type Wishlist = z.infer<typeof wishlistSchema>;
