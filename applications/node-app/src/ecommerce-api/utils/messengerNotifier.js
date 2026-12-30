// Sends a new-order alert to the shop manager's Messenger, from the ME Mart Page.
// Settings (in the .env file next to docker-compose.yml):
//   FB_PAGE_ACCESS_TOKEN  the Page access token from developers.facebook.com
//   FB_ADMIN_PSID         the manager's Page-Scoped ID (run this file to find it)
//
// Meta's rule: a Page may message a person only within 24 hours of that person's
// last message to the Page. The manager must message the Page once a day,
// otherwise alerts are refused. Orders are still saved and shown in Order List.
const GRAPH = 'https://graph.facebook.com';
const version = () => process.env.FB_GRAPH_VERSION || 'v25.0';
const PAYMENT = { COD: 'Cash on Delivery', BKASH: 'bKash', NAGAD: 'Nagad', STRIPE: 'Card' };
const AREAS = { inside_dhaka: 'Inside Dhaka', outside_dhaka: 'Outside Dhaka' };
const MAX_LENGTH = 2000; // Messenger's limit for one text message

const isConfigured = () => !!(process.env.FB_PAGE_ACCESS_TOKEN && process.env.FB_ADMIN_PSID);

const warnIfNotConfigured = () => {
  if (!isConfigured()) {
    console.warn('[messenger] Order alerts are OFF: set FB_PAGE_ACCESS_TOKEN and FB_ADMIN_PSID.');
  }
};

const formatOrder = (order) => {
  const head = [
    '🛍️ New Order on ME Mart!',
    `Order ID: #${String(order._id).slice(-8).toUpperCase()}`,
    `Customer: ${order.customerName || 'Not given'} (${order.phone || 'no phone'})`,
    `Address: ${order.address || 'Not given'}`,
    'Items:',
  ].join('\n');
  const items = order.items.map((i) => `- ${i.name} x ${i.quantity} = ৳${i.price * i.quantity}`).join('\n');
  const tail = [
    `Delivery: ${AREAS[order.deliveryArea] || 'Not given'} (৳${order.deliveryCharge})`,
    `Total: ৳${order.totalAmount} (${PAYMENT[order.paymentMethod] || order.paymentMethod} - ${order.paymentStatus})`,
    order.transactionId && `TrxID: ${order.transactionId} (from ${order.senderNumber})`,
  ].filter(Boolean).join('\n');
  const room = MAX_LENGTH - head.length - tail.length - 2;
  const list = items.length > room ? `${items.slice(0, room - 30)}\n...see Order List for more` : items;
  return `${head}\n${list}\n${tail}`;
};

// Calls the Graph API. Errors never include the token.
const graph = async (path, options) => {
  const separator = path.includes('?') ? '&' : '?';
  const url = `${GRAPH}/${version()}/${path}${separator}access_token=${encodeURIComponent(process.env.FB_PAGE_ACCESS_TOKEN)}`;
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10000) });
  const data = await response.json();
  if (!response.ok) {
    const e = data.error || {};
    const hint = e.error_subcode === 2018278 || e.code === 10
      ? ' Hint: the manager has not messaged the Page in the last 24 hours, or a permission is missing.'
      : e.code === 190 ? ' Hint: the Page access token is wrong or expired.' : '';
    throw new Error(`Meta error ${e.code ?? response.status}: ${e.message ?? 'request failed'}${hint}`);
  }
  return data;
};

const sendText = (text) =>
  graph('me/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      recipient: { id: process.env.FB_ADMIN_PSID },
      messaging_type: 'UPDATE',
      message: { text },
    }),
  });

// Never throws: a failed alert must not fail the customer's order
const sendOrderToMessenger = async (order) => {
  try {
    if (!isConfigured()) return warnIfNotConfigured();
    await sendText(formatOrder(order));
    console.log(`[messenger] Alert sent for order #${String(order._id).slice(-8).toUpperCase()}`);
  } catch (error) {
    console.error(`[messenger] Alert not sent for order ${order?._id}. ${error.message}`);
  }
};

module.exports = { sendOrderToMessenger, formatOrder, warnIfNotConfigured };

// Setup helper: docker compose exec backend node dist/utils/messengerNotifier.js
if (require.main === module) {
  require('dotenv').config({ quiet: true });
  (async () => {
    if (!process.env.FB_PAGE_ACCESS_TOKEN) return console.log('Set FB_PAGE_ACCESS_TOKEN first.');
    if (!process.env.FB_ADMIN_PSID) {
      const page = await graph('me?fields=id');
      const { data } = await graph('me/conversations?platform=messenger&fields=participants');
      console.log('People who have messaged the Page (put the manager\'s ID in FB_ADMIN_PSID):');
      data.flatMap((c) => c.participants.data)
        .filter((p) => p.id !== page.id)
        .forEach((p) => console.log(`  ${p.id}  ${p.name}`));
      return undefined;
    }
    await sendText('✅ ME Mart order alerts are working.');
    return console.log('Test message sent. Check Messenger.');
  })().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
