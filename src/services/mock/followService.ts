import type { FollowedFarm, FollowedUpdate, FollowService } from '@/services/contracts/customer';
import { ServiceError } from '@/services/contracts/errors';
import { generateId } from '@/lib/token';
import { followsDb, requireCustomer, updatesDb, type FollowRecord } from './db';
import { approvedFarms, liveProducts, toFarmRef, toPublicFarm } from './publicService';
import { awardStamp } from './stamps';
import { delay } from './storage';

const byNewest = <T extends { createdAt: string }>(a: T, b: T) => b.createdAt.localeCompare(a.createdAt);

/** The customer's follows that still point at a publicly visible farm. */
export function visibleFollows(userId: string) {
  const farms = new Map(approvedFarms().map((f) => [f.id, f]));
  return followsDb
    .all()
    .filter((f) => f.userId === userId)
    .flatMap((record) => {
      const farm = farms.get(record.farmId);
      return farm ? [{ record, farm }] : [];
    });
}

export function followedUpdates(userId: string, limit?: number): FollowedUpdate[] {
  const follows = visibleFollows(userId);
  const out = updatesDb
    .all()
    .flatMap((u) => {
      const hit = follows.find((f) => f.farm.id === u.farmId);
      return hit ? [{ id: u.id, title: u.title, body: u.body, createdAt: u.createdAt, farm: toFarmRef(hit.farm) }] : [];
    })
    .sort(byNewest);
  return limit ? out.slice(0, limit) : out;
}

export const mockFollowService: FollowService = {
  async listMine() {
    await delay();
    const user = requireCustomer();
    const counts = new Map<string, number>();
    liveProducts().forEach((p) => counts.set(p.farmId, (counts.get(p.farmId) ?? 0) + 1));
    const updates = updatesDb.all().sort(byNewest);
    const list: FollowedFarm[] = visibleFollows(user.id).map(({ record, farm }) => {
      const latest = updates.find((u) => u.farmId === farm.id);
      return {
        farm: toPublicFarm(farm, counts.get(farm.id) ?? 0),
        followedAt: record.followedAt,
        notify: record.notify,
        latestUpdate: latest && { id: latest.id, title: latest.title, body: latest.body, createdAt: latest.createdAt },
      };
    });
    return list.sort((a, b) => b.followedAt.localeCompare(a.followedAt));
  },

  async follow(farmId) {
    await delay();
    const user = requireCustomer();
    const farm = approvedFarms().find((f) => f.id === farmId);
    if (!farm) throw new ServiceError('not_found');
    const all = followsDb.all();
    if (!all.some((f) => f.userId === user.id && f.farmId === farmId)) {
      const record: FollowRecord = {
        id: generateId('fo'), userId: user.id, farmId, followedAt: new Date().toISOString(), notify: true,
      };
      followsDb.save([...all, record]);
    }
    // One stamp per farm, ever: unfollowing and following again does not earn another.
    awardStamp(user.id, 'farm_follow', farmId, { farmId });
  },

  async unfollow(farmId) {
    await delay();
    const user = requireCustomer();
    followsDb.save(followsDb.all().filter((f) => !(f.userId === user.id && f.farmId === farmId)));
  },

  async setNotify(farmId, notify) {
    await delay(60);
    const user = requireCustomer();
    const all = followsDb.all();
    if (!all.some((f) => f.userId === user.id && f.farmId === farmId)) throw new ServiceError('not_found');
    followsDb.save(all.map((f) => (f.userId === user.id && f.farmId === farmId ? { ...f, notify } : f)));
  },

  async listUpdates(limit) {
    await delay();
    return followedUpdates(requireCustomer().id, limit);
  },
};
