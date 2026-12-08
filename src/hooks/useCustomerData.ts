import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface ShippingAddress {
  id: string;
  user_id: string;
  full_name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  status: string;
  subtotal: number;
  shipping_cost: number;
  tax: number;
  total: number;
  created_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  product_image: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface PaymentPreferences {
  id: string;
  preferred_payment_method: string;
  stripe_customer_id: string | null;
  save_payment_info: boolean;
}

export function useCustomerData() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [paymentPrefs, setPaymentPrefs] = useState<PaymentPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all customer data
  const fetchCustomerData = useCallback(async () => {
    if (!user) {
      setAddresses([]);
      setOrders([]);
      setPaymentPrefs(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const [addressRes, orderRes, prefsRes] = await Promise.all([
        supabase
          .from("shipping_addresses")
          .select("*")
          .eq("user_id", user.id)
          .order("is_default", { ascending: false }),
        supabase
          .from("orders")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("payment_preferences")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

      if (addressRes.data) {
        setAddresses(
          addressRes.data.map((a) => ({ ...a, is_default: a.is_default ?? false }))
        );
      }
      if (orderRes.data) {
        // Fetch order items for each order
        const ordersWithItems = await Promise.all(
          orderRes.data.map(async (order) => {
            const { data: items } = await supabase
              .from("order_items")
              .select("*")
              .eq("order_id", order.id);
            return {
              ...order,
              shipping_cost: order.shipping_cost ?? 0,
              tax: order.tax ?? 0,
              items: items || [],
            };
          })
        );
        setOrders(ordersWithItems);
      }
      if (prefsRes.data) {
        setPaymentPrefs({
          ...prefsRes.data,
          preferred_payment_method: prefsRes.data.preferred_payment_method ?? "",
          save_payment_info: prefsRes.data.save_payment_info ?? false,
        });
      }
    } catch (error) {
      console.error("Error fetching customer data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCustomerData();
  }, [fetchCustomerData]);

  // Add a new shipping address
  const addAddress = async (address: Omit<ShippingAddress, "id" | "user_id" | "created_at" | "updated_at">) => {
    if (!user) return null;

    try {
      // If this is the first address or marked as default, update others
      if (address.is_default) {
        await supabase
          .from("shipping_addresses")
          .update({ is_default: false })
          .eq("user_id", user.id);
      }

      const { data, error } = await supabase
        .from("shipping_addresses")
        .insert({
          ...address,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      
      await fetchCustomerData();
      toast({ title: "Address saved successfully" });
      return data;
    } catch (error) {
      console.error("Error adding address:", error);
      toast({ title: "Failed to save address", variant: "destructive" });
      return null;
    }
  };

  // Update an existing address
  const updateAddress = async (id: string, updates: Partial<ShippingAddress>) => {
    if (!user) return false;

    try {
      if (updates.is_default) {
        await supabase
          .from("shipping_addresses")
          .update({ is_default: false })
          .eq("user_id", user.id);
      }

      const { error } = await supabase
        .from("shipping_addresses")
        .update(updates)
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
      
      await fetchCustomerData();
      toast({ title: "Address updated successfully" });
      return true;
    } catch (error) {
      console.error("Error updating address:", error);
      toast({ title: "Failed to update address", variant: "destructive" });
      return false;
    }
  };

  // Delete an address
  const deleteAddress = async (id: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("shipping_addresses")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;
      
      await fetchCustomerData();
      toast({ title: "Address deleted successfully" });
      return true;
    } catch (error) {
      console.error("Error deleting address:", error);
      toast({ title: "Failed to delete address", variant: "destructive" });
      return false;
    }
  };

  // Create a new order
  const createOrder = async (orderData: {
    subtotal: number;
    shipping_cost: number;
    tax: number;
    total: number;
    discount?: number;
    promo_code?: string | null;
    shipping_method?: "standard" | "express";
    shipping_address_id?: string;
    stripe_session_id?: string;
    stripe_payment_intent_id?: string;
    notes?: string;
    items: {
      product_id: string;
      product_name: string;
      product_image?: string;
      quantity: number;
      unit_price: number;
      total_price: number;
    }[];
  }) => {
    if (!user) return null;

    try {
      // Order writes are performed exclusively server-side so prices come
      // from the products table, not the client.
      const { data, error } = await supabase.functions.invoke("create-order", {
        body: {
          items: orderData.items.map((i) => ({
            product_id: i.product_id,
            quantity: i.quantity,
            product_image: i.product_image,
          })),
          promo_code: orderData.promo_code ?? null,
          shipping_method: orderData.shipping_method ?? "standard",
          shipping_address_id: orderData.shipping_address_id,
          notes: orderData.notes,
        },
      });
      if (error) throw error;
      await fetchCustomerData();
      return (data as { order?: unknown })?.order ?? null;
    } catch (error) {
      console.error("Error creating order:", error);
      // Show the server's reason (e.g. promo code rejected) when available.
      let reason = "Please try again or contact support.";
      try {
        const ctx = (error as { context?: Response })?.context;
        if (ctx && typeof ctx.json === "function") {
          const body = await ctx.json();
          if (body?.error && typeof body.error === "string") reason = body.error;
        }
      } catch {
        /* keep default reason */
      }
      toast({ title: "Order could not be placed", description: reason, variant: "destructive" });
      return null;
    }
  };

  // Update payment preferences
  const updatePaymentPrefs = async (prefs: Partial<PaymentPreferences>) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("payment_preferences")
        .upsert({
          user_id: user.id,
          ...prefs,
        });

      if (error) throw error;
      
      await fetchCustomerData();
      return true;
    } catch (error) {
      console.error("Error updating payment preferences:", error);
      return false;
    }
  };

  // Get default address
  const defaultAddress = addresses.find((a) => a.is_default) || addresses[0] || null;

  return {
    addresses,
    orders,
    paymentPrefs,
    isLoading,
    defaultAddress,
    addAddress,
    updateAddress,
    deleteAddress,
    createOrder,
    updatePaymentPrefs,
    refetch: fetchCustomerData,
  };
}
