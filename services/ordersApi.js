import axiosClient from "../api/axiosClient";

/**
 * Cash on delivery — creates the order directly.
 * Returns { status, message, data: { _id, cartItems, totalOrderPrice, ... } }
 */
export const createCashOrder = (cartId, shippingAddress) =>
  axiosClient
    .post(`/orders/${cartId}`, { shippingAddress })
    .then((r) => r.data);

/**
 * Online (Stripe) — creates a checkout session, returns { session: { url } }.
 * `url` is where Stripe redirects after payment.
 */
export const createCheckoutSession = (cartId, returnUrl) =>
  axiosClient
    .post(`/orders/checkout-session/${cartId}?url=${encodeURIComponent(returnUrl)}`)
    .then((r) => r.data);

/**
 * Fetch all orders for a specific user.
 */
export const getUserOrders = (userId) =>
  axiosClient.get(`/orders/user/${userId}`).then((r) => r.data);