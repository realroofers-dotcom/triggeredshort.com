/* BUILT 2026-12-10 · www-1a. One address for the whole site: www.8k10q.com -> 8k10q.com (301, path and query kept).
   Why: the rooms keep a visitor signed in for a year, but a browser keeps that per address, and Cloudflare showed
   visits split between www (1,080) and no-www (688) in one day - so a man signed in on one looked signed out on the
   other. Mark 12/10: "I originally thought i could jump in a room and discuss but i cannot because i have to sign up
   each time". The pages' canonical address is already https://8k10q.com. */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'www.8k10q.com') {
    url.hostname = '8k10q.com';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}