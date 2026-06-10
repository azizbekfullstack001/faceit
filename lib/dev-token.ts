
/**
 * Stream user token generatsiya qilish
 * 
 * MUHIM: Stream Dashboard da "Disable Auth Checks" yoqilgan bo'lishi kerak
 * YOKI haqiqiy HMAC-SHA256 signature ishlatilishi kerak
 * 
 * Hozir biz dev token ishlatamiz - Dashboard da auth check off bo'lishi shart
 */
export function getTokenForUser(userId: string): string {
  // Stream devToken format 
  // Bu faqat "Disable Auth Checks" yoqilganda ishlaydi
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(JSON.stringify({ user_id: userId }));

  // Stream recognizes this as dev token
  return `${header}.${payload}.`;
}

function base64UrlEncode(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
