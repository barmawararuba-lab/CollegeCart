export function contactSellerDefaultMessage(item, buyerName) {
  const buyer = String(buyerName || '').trim();
  const introduction = buyer ? `I am ${buyer}. ` : '';
  return `Hi ${item.seller.name}, ${introduction}I am interested in buying your ${item.title}. Can we arrange a campus meetup?`;
}
