import { create } from 'zustand'
import { supabase } from '../lib/supabase'

export const useCartStore = create((set, get) => ({
  cart: null,
  items: [],
  loading: false,
  error: null,
  subscription: null,

  fetchCart: async (userId) => {
    set({ loading: true, error: null })
    try {
      // Get or create cart
      let { data: cart, error } = await supabase
        .from('carts')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (error && error.code === 'PGRST116') {
        // Cart doesn't exist, create one
        const { data: newCart, error: createError } = await supabase
          .from('carts')
          .insert({ user_id: userId })
          .select()
          .single()

        if (createError) throw createError
        cart = newCart
      } else if (error) {
        throw error
      }

      set({ cart })
      await get().fetchCartItems(cart.id)
      get().subscribeToCart(cart.id)
    } catch (err) {
      set({ error: err.message })
    } finally {
      set({ loading: false })
    }
  },

  fetchCartItems: async (cartId) => {
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          *,
          products (
            id, name, price, image_url, stock,
            discounts (percentage)
          )
        `)
        .eq('cart_id', cartId)

      if (error) throw error
      set({ items: data || [] })
    } catch (err) {
      set({ error: err.message })
    }
  },

  addToCart: async (productId, quantity = 1) => {
    const { cart, items } = get()
    if (!cart) return

    try {
      const existing = items.find(i => i.product_id === productId)

      if (existing) {
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: existing.quantity + quantity })
          .eq('id', existing.id)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('cart_items')
          .insert({ cart_id: cart.id, product_id: productId, quantity })

        if (error) throw error
      }

      await get().fetchCartItems(cart.id)
    } catch (err) {
      set({ error: err.message })
    }
  },

  updateQuantity: async (itemId, quantity) => {
    const { cart } = get()
    if (quantity < 1) {
      return get().removeFromCart(itemId)
    }

    try {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('id', itemId)

      if (error) throw error
      await get().fetchCartItems(cart.id)
    } catch (err) {
      set({ error: err.message })
    }
  },

  removeFromCart: async (itemId) => {
    const { cart } = get()
    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', itemId)

      if (error) throw error
      await get().fetchCartItems(cart.id)
    } catch (err) {
      set({ error: err.message })
    }
  },

  clearCart: async () => {
    const { cart } = get()
    if (!cart) return
    try {
      await supabase.from('cart_items').delete().eq('cart_id', cart.id)
      set({ items: [] })
    } catch (err) {
      set({ error: err.message })
    }
  },

  subscribeToCart: (cartId) => {
    const { subscription } = get()
    if (subscription) subscription.unsubscribe()

    const sub = supabase
      .channel(`cart:${cartId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'cart_items',
        filter: `cart_id=eq.${cartId}`
      }, () => {
        get().fetchCartItems(cartId)
      })
      .subscribe()

    set({ subscription: sub })
  },

  unsubscribe: () => {
    const { subscription } = get()
    if (subscription) {
      subscription.unsubscribe()
      set({ subscription: null })
    }
  },

  getTotal: () => {
    const { items } = get()
    return items.reduce((total, item) => {
      const price = item.products?.price || 0
      const discount = item.products?.discounts?.[0]?.percentage || 0
      const discountedPrice = price * (1 - discount / 100)
      return total + discountedPrice * item.quantity
    }, 0)
  },

  getItemCount: () => {
    const { items } = get()
    return items.reduce((count, item) => count + item.quantity, 0)
  },
}))
