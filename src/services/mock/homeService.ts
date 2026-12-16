import type { CustomerHome, CustomerHomeService, CustomerNotification } from '@/services/contracts/customer';
import { announcementsDb, ordersDb, productsDb, requireCustomer, stampsDb, updatesDb, viewsDb } from './db';
import { listEventItems } from './eventService';
import { followedUpdates, visibleFollows } from './followService';
import { patchProfile, prefsFor, profileRecord } from './profileService';
import { approvedFarms, liveProducts, publicProducts, toFarmRef, toPublicFarm } from './publicService';
import { delay } from './storage';

const MAX_VIEWS = 12;
const MAX_NOTIFICATIONS = 30;
const OPEN = new Set(['pending', 'confirmed', 'ready', 'dispatched']);

export const mockCustomerHomeService: CustomerHomeService = {
  async getHome() {
    await delay();
    const user = requireCustomer();
    const follows = visibleFollows(user.id);
    const followedIds = new Set(follows.map((f) => f.farm.id));
    const orders = ordersDb.all().filter((o) => o.customerId === user.id);

    const counts = new Map<string, number>();
    liveProducts().forEach((p) => counts.set(p.farmId, (counts.get(p.farmId) ?? 0) + 1));
    // Farms you do not follow yet come first: this is for discovering, not repeating.
    const featuredFarms = approvedFarms()
      .sort((a, b) => Number(followedIds.has(a.id)) - Number(followedIds.has(b.id)) || a.slug.localeCompare(b.slug))
      .slice(0, 3)
      .map((f) => toPublicFarm(f, counts.get(f.id) ?? 0));

    // Recommended: available products from followed farms, then categories this customer has ordered before.
    const allProducts = productsDb.all();
    const orderedCategories = new Set(
      orders.flatMap((o) => o.items.map((i) => allProducts.find((p) => p.id === i.productId)?.category)).filter(Boolean),
    );
    const publics = publicProducts().filter((p) => p.availability !== 'out');
    const score = (p: (typeof publics)[number]) => (followedIds.has(p.farm.id) ? 2 : 0) + (orderedCategories.has(p.category) ? 1 : 0);
    const recommended = [...publics].sort((a, b) => score(b) - score(a) || b.createdAt.localeCompare(a.createdAt)).slice(0, 4);

    const visible = new Map(publicProducts().map((p) => [p.id, p]));
    const recentlyViewed = viewsDb
      .all()
      .filter((v) => v.userId === user.id)
      .sort((a, b) => b.at.localeCompare(a.at))
      .flatMap((v) => (visible.has(v.productId) ? [visible.get(v.productId)!] : []))
      .slice(0, 6);

    const home: CustomerHome = {
      featuredFarms,
      recommended,
      recentlyViewed,
      updates: followedUpdates(user.id, 4),
      upcomingEvents: listEventItems({}, user).slice(0, 3),
      announcements: announcementsDb.all().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 2),
      orders: { open: orders.filter((o) => OPEN.has(o.status)).length, awaitingFarm: orders.filter((o) => o.status === 'pending').length },
      followedCount: follows.length,
      passport: { stampCount: stampsDb.all().filter((s) => s.userId === user.id).length },
    };
    return home;
  },

  async recordProductView(productId) {
    await delay(30);
    // Anyone who is not an active customer is ignored: viewing a page must never fail for them.
    let user;
    try {
      user = requireCustomer();
    } catch {
      return;
    }
    if (!publicProducts().some((p) => p.id === productId)) return;
    const all = viewsDb.all();
    const mine = [
      { userId: user.id, productId, at: new Date().toISOString() },
      ...all.filter((v) => v.userId === user.id && v.productId !== productId),
    ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_VIEWS);
    viewsDb.save([...all.filter((v) => v.userId !== user.id), ...mine]);
  },

  async listNotifications() {
    await delay();
    const user = requireCustomer();
    const prefs = prefsFor(user.id);
    const seenAt = profileRecord(user.id)?.notificationsSeenAt ?? '';
    const items: CustomerNotification[] = []; // `read` is set below

    if (prefs.farmUpdates) {
      for (const { record, farm } of visibleFollows(user.id)) {
        if (!record.notify) continue;
        for (const u of updatesDb.all()) {
          // Only news published after the customer started following.
          if (u.farmId === farm.id && u.createdAt >= record.followedAt) {
            items.push({ id: `fu:${u.id}`, type: 'farm_update', at: u.createdAt, read: false, farm: toFarmRef(farm), title: u.title });
          }
        }
      }
    }
    if (prefs.orderStatus) {
      const farms = new Map(approvedFarms().map((f) => [f.id, f]));
      for (const o of ordersDb.all().filter((x) => x.customerId === user.id)) {
        const farm = farms.get(o.farmId);
        if (!farm) continue;
        // Skip the first entry (the request itself) and the customer's own cancellation.
        o.history.slice(1).filter((h) => !h.by).forEach((h) => {
          items.push({ id: `os:${o.id}:${h.status}`, type: 'order_status', at: h.at, read: false, farm: toFarmRef(farm), orderId: o.id, status: h.status });
        });
      }
    }
    const sorted = items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_NOTIFICATIONS);
    const withRead = sorted.map((n) => ({ ...n, read: n.at <= seenAt }));
    return { items: withRead, unread: withRead.filter((n) => !n.read).length };
  },

  async markNotificationsRead() {
    await delay(60);
    patchProfile(requireCustomer().id, { notificationsSeenAt: new Date().toISOString() });
  },
};
