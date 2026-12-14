import { z } from 'zod';
import type { InventoryView } from '../../application/popup/portal.js';
import { VersionedRepository } from './versioned-repository.js';
import type { StorageArea } from './storage-area.js';

const KEY = 'v2.inventory.cache';
const inventoryViewSchema = z.custom<InventoryView>((value) => typeof value === 'object' && value !== null);

/** Last successfully loaded warehouse view, used to warm the UI before a game-tab refresh. */
export class InventoryCacheStore {
    private readonly repo: VersionedRepository<InventoryView>;

    constructor(
        area: StorageArea,
        clock: { now(): number } = { now: () => Date.now() },
        logger?: { warn(scope: string, message: string, data?: unknown): void },
    ) {
        this.repo = new VersionedRepository<InventoryView>({
            area,
            key: KEY,
            schema: inventoryViewSchema,
            schemaVersion: 1,
            clock,
            ...(logger ? { logger } : {}),
        });
    }

    get(): Promise<InventoryView | null> {
        return this.repo.get();
    }

    set(value: InventoryView): Promise<void> {
        return this.repo.set(value);
    }

    clear(): Promise<void> {
        return this.repo.clear();
    }
}
