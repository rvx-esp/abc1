"use client";

import { useEffect, useRef } from "react";
import { useSession } from "@/lib/auth-client";
import { useWishlist } from "@/modules/products/hooks/use-wishlist";
import { useCart } from "@/modules/cart/hooks/use-cart";

export function AuthSync() {
  const { data: session, isPending } = useSession();
  const { syncAccount: syncWishlist, fetchWishlist, clearWishlist, items: wishlistItems } = useWishlist();
  const { syncAccount: syncCart, fetchCart, clearCart, items: cartItems } = useCart();
  const prevSessionRef = useRef(session);

  useEffect(() => {
    if (!isPending) {
      if (session && !prevSessionRef.current) {
        // Wishlist Sync
        if (wishlistItems.length > 0) {
          syncWishlist();
        } else {
          fetchWishlist();
        }

        // Cart Sync
        if (cartItems.length > 0) {
          syncCart();
        } else {
          fetchCart();
        }
      } else if (!session && prevSessionRef.current) {
        // User logged out: Reset client-side wishlist & cart so previous user items don't leak to the next session
        clearWishlist();
        clearCart();
      }
      prevSessionRef.current = session;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, isPending, wishlistItems.length, cartItems.length]);

  return null;
}
