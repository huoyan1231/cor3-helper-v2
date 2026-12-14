import { z } from 'zod';
import type { LoadoutView } from '../../application/loadout/view.js';
import { VersionedRepository } from './versioned-repository.js';
import type { StorageArea } from './storage-area.js';

const KEY = 'v2.loadout.cache';
const loadoutViewSchema = z.custom<LoadoutView>((value) => typeof value === 'object' && value !== null);

/** Last successfully loaded loadout view, used to warm the UI before a game-tab refresh. */
export class LoadoutCacheStore {
    private readonly repo: VersionedRepository<LoadoutView>;

    constructor(
        area: StorageArea,
        clock: { now(): number } = { now: () => Date.now() },
        logger?: { warn(scope: string, message: string, data?: unknown): void },
    ) {
        this.repo = new VersionedRepository<LoadoutView>({
            area,
            key: KEY,
            schema: loadoutViewSchema,
            schemaVersion: 1,
            clock,
            ...(logger ? { logger } : {}),
        });
    }

    get(): Promise<LoadoutView | null> {
        return this.repo.get();
    }

    set(value: LoadoutView): Promise<void> {
        return this.repo.set(value);
    }

    clear(): Promise<void> {
        return this.repo.clear();
    }
}
