import { MESSENGER_URL } from './brand';
import { formatPrice } from './helpers';

export const messengerLink = (text) => `${MESSENGER_URL}?text=${encodeURIComponent(text)}`;

export const productMessage = (product, quantity = 1) => {
  const price = product.finalPrice ?? product.price;
  return [
    'Assalamu Alaikum ME Mart! I want to order:',
    `${product.name} (Category: ${product.category}, Price: ${formatPrice(price)})`,
    `Quantity: ${quantity}`,
    `Total: ${formatPrice(price * quantity)} (delivery charge extra)`,
  ].join('\n');
};

export const cartMessage = (items, subtotal, area) =>
  [
    'Assalamu Alaikum ME Mart! I want to order:',
    ...items.map((i, n) => `${n + 1}. ${i.product.name} x ${i.quantity} = ${formatPrice(i.subtotal)}`),
    '',
    `Subtotal: ${formatPrice(subtotal)}`,
    `Delivery (${area.label}): ${formatPrice(area.charge)}`,
    `Grand Total: ${formatPrice(subtotal + area.charge)}`,
  ].join('\n');

// Copies without waiting, so the new tab still counts as opened by the click
const copyText = (text) => {
  const box = document.createElement('textarea');
  box.value = text;
  box.style.position = 'fixed';
  box.style.opacity = '0';
  document.body.appendChild(box);
  box.select();
  const copied = document.execCommand('copy');
  box.remove();
  return copied;
};

// Messenger does not always pre-fill the text, so we copy it too
export const openMessenger = (text) => {
  if (copyText(text)) window.dispatchEvent(new Event('order-text-copied'));
  window.open(messengerLink(text), '_blank', 'noopener,noreferrer');
};
