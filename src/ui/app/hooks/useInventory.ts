import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type {
    InventoryItemView,
    InventoryPreviewResult,
    InventorySummary,
    InventoryView,
    PopupPortal,
} from '../../../application/popup/portal.js';
import type { SpecialistPurchase, SpecialistState } from '../../../domains/specialists/model.js';
import type { TranslateSource } from '../../i18n-context.js';
import type { InventorySellTag, InventorySellTier } from '../../pages/InventoryPage.js';
import { useStashRenew, type StashRenewState } from './useStashRenew.js';

/**
 * Warehouse inventory, specialists and bulk selling (H8 phase 7).
 */

/** Game item name kept out of the one-click "sell everything" action. */
export const SELL_EXCLUDED_ITEM_NAME = 'Artificial milk';
const SELL_ALL_TIERS: readonly InventorySellTier[] = ['COMMON', 'RARE'];

export interface InventoryState {
    readonly inventory: InventorySummary | null;
    readonly inventoryItems: readonly InventoryItemView[];
    readonly inventoryFilter: string;
    readonly setInventoryFilter: (value: string) => void;
    readonly inventoryStatus: string;
    readonly setInventoryStatus: (value: string) => void;
    readonly inventoryBusy: boolean;
    readonly inventorySorting: boolean;
    readonly sortingTableItems: number;
    readonly specialists: SpecialistState | null;
    readonly specialistError: string | null;
    readonly specialistBusy: boolean;
    readonly stashRenew: StashRenewState;
    readonly sellTier: InventorySellTier;
    readonly sellTag: InventorySellTag;
    readonly sellPreview: InventoryPreviewResult | null;
    readonly sellConfirm: boolean;
    readonly sellingGroupKey: string | null;
    readonly loadInventory: () => Promise<void>;
    readonly refreshSpecialists: () => Promise<void>;
    readonly changeSellTier: (tier: InventorySellTier) => void;
    readonly changeSellTag: (tag: InventorySellTag) => void;
    readonly sellInventoryFilter: () => Promise<void>;
    readonly sellAllExceptMilk: () => Promise<void>;
    readonly sellAllExceptMilkConfirm: boolean;
    readonly sellAllExceptMilkPreview: InventoryPreviewResult | null;
    readonly cancelSellAllExceptMilk: () => void;
    readonly sellInventoryItem: (stacks: readonly InventoryItemView[], quantity: number, groupKey: string) => Promise<void>;
    readonly purchaseSpecialist: (purchase: SpecialistPurchase) => Promise<void>;
    readonly sortInventory: (mode: 'smart' | 'compact') => Promise<void>;
}

export function useInventory(portal: PopupPortal, tt: TranslateSource, initial: InventoryView | null = null): InventoryState {
    const [inventory, setInventory] = useState<InventorySummary | null>(initial?.summary ?? null);
    const [inventoryItems, setInventoryItems] = useState<readonly InventoryItemView[]>(initial?.items ?? []);
    const inventoryRef = useRef<InventoryView | null>(initial);
    const [inventoryFilter, setInventoryFilter] = useState('');
    const [specialists, setSpecialists] = useState<SpecialistState | null>(null);
    const [specialistError, setSpecialistError] = useState<string | null>(null);
    const [sellConfirm, setSellConfirm] = useState(false);
    const [sellAllExceptMilkConfirm, setSellAllExceptMilkConfirm] = useState(false);
    const [sellAllExceptMilkPreview, setSellAllExceptMilkPreview] = useState<InventoryPreviewResult | null>(null);
    const [sellingGroupKey, setSellingGroupKey] = useState<string | null>(null);
    const sellingGroupKeyRef = useRef<string | null>(null);
    const [inventoryBusy, setInventoryBusy] = useState(false);
    const [inventorySorting, setInventorySorting] = useState(false);
    const [specialistBusy, setSpecialistBusy] = useState(false);
    const [sellTier, setSellTier] = useState<InventorySellTier>('COMMON');
    const [sellTag, setSellTag] = useState<InventorySellTag>('none');
    const [sellPreview, setSellPreview] = useState<InventoryPreviewResult | null>(null);
    const [sortingTableItems, setSortingTableItems] = useState(initial?.sortingTableItems ?? 0);
    const [inventoryStatus, setInventoryStatus] = useState(initial ? 'Cached warehouse — refreshing' : 'Inventory not loaded');
    // The backend owns the renewal alarm; the panel only polls its status.
    const stashRenew = useStashRenew(portal, true);

    const refreshSpecialists = useCallback(async () => {
        const response = await portal.specialistView();
        if (response.ok) {
            setSpecialists(response.value);
            setSpecialistError(null);
        } else {
            setSpecialistError(response.error.message);
        }
    }, [portal]);

    // A background renewal changes the term without the user pressing refresh.
    const lastRenewedAt = stashRenew.status?.last?.status === 'renewed'
        ? stashRenew.status.last.at
        : null;
    useEffect(() => {
        if (lastRenewedAt === null) return;
        void refreshSpecialists();
    }, [lastRenewedAt, refreshSpecialists]);

    const loadInventory = useCallback(async () => {
        setInventoryBusy(true);
        const [view, specialistResponse] = await Promise.all([portal.inventoryView(), portal.specialistView()]);
        if (specialistResponse.ok) {
            setSpecialists(specialistResponse.value);
            setSpecialistError(null);
        } else {
            // Do not fake an "unavailable" feature when the request itself
            // failed. Keep the last good data (if any) and surface the error.
            setSpecialistError(specialistResponse.error.message);
        }
        if (view.ok) {
            inventoryRef.current = view.value;
            setInventory(view.value.summary);
            setInventoryItems(view.value.items);
            setSortingTableItems(view.value.sortingTableItems);
            // A fresh stash invalidates any pending sell confirmation.
            setSellConfirm(false);
            setSellAllExceptMilkConfirm(false);
            setSellAllExceptMilkPreview(null);
            setInventoryStatus('');
        } else if (inventoryRef.current) {
            // Keep the cached warehouse visible; a refresh failure only means
            // the displayed data may be stale.
            setInventoryStatus('Cached warehouse — refresh failed');
        } else {
            setInventoryStatus(view.error.message);
        }
        setInventoryBusy(false);
    }, [portal]);

    useEffect(() => {
        void loadInventory();
    }, [loadInventory]);

    const refreshSellPreview = useCallback(async (tier: InventorySellTier, tag: InventorySellTag) => {
        const response = await portal.previewInventoryFilter([tier], tag);
        if (response.ok) {
            setSellPreview(response.value);
            setSellConfirm(false);
        } else {
            setInventoryStatus(response.error.message);
        }
    }, [portal]);

    useEffect(() => {
        if (inventoryItems.length === 0) {
            setSellPreview(null);
            return;
        }
        const timer = setTimeout(() => { void refreshSellPreview(sellTier, sellTag); }, 150);
        return () => clearTimeout(timer);
    }, [inventoryItems, sellTier, sellTag, refreshSellPreview]);

    const changeSellTier = useCallback((tier: InventorySellTier) => {
        setSellTier(tier);
        setSellConfirm(false);
    }, []);

    const changeSellTag = useCallback((tag: InventorySellTag) => {
        setSellTag(tag);
        setSellConfirm(false);
    }, []);

    const sellInventoryFilter = useCallback(async () => {
        setInventoryBusy(true);
        let previewValue = sellPreview;
        if (!previewValue) {
            const preview = await portal.previewInventoryFilter([sellTier], sellTag);
            if (!preview.ok) {
                setInventoryStatus(preview.error.message);
                setInventoryBusy(false);
                return;
            }
            previewValue = preview.value;
            setSellPreview(previewValue);
        }
        const count = previewValue.stacks;
        if (count === 0) {
            setInventoryStatus(tt('No sellable items match the selected filters'));
            setInventoryBusy(false);
            return;
        }
        if (!sellConfirm) {
            setSellConfirm(true);
            setInventoryStatus(tt('Confirm selling {count} stack(s). Items above RARE are always skipped.', { count }));
            setInventoryBusy(false);
            return;
        }
        setSellConfirm(false);
        setInventoryStatus(tt('Selling filtered items...'));
        const response = await portal.sellInventoryFilter([sellTier], sellTag);
        if (response.ok) {
            setInventoryStatus(`${tt('Sold {stacks} stack(s), {quantity} item(s)', { stacks: response.value.soldStacks, quantity: response.value.soldQuantity })}: ${response.value.sellValue} cr${response.value.protectedStacks > 0 ? tt(' · {count} protected item(s) kept', { count: response.value.protectedStacks }) : ''}${response.value.failed.length > 0 ? tt(' · {count} failed', { count: response.value.failed.length }) : ''}${response.value.mailClaimed ? tt(' · mail claimed {count}', { count: response.value.mailClaimed }) : ''}`);
            setSellPreview(null);
            await loadInventory();
        } else {
            setInventoryStatus(response.error.message);
        }
        setInventoryBusy(false);
    }, [portal, sellTier, sellTag, sellPreview, sellConfirm, loadInventory, tt]);

    const sellAllExceptMilk = useCallback(async () => {
        if (inventoryBusy) return;
        const options = { excludeNames: [SELL_EXCLUDED_ITEM_NAME], allowCraft: true };
        if (!sellAllExceptMilkConfirm) {
            setInventoryBusy(true);
            const preview = await portal.previewInventoryFilter([...SELL_ALL_TIERS], 'any', options);
            setInventoryBusy(false);
            if (!preview.ok) {
                setInventoryStatus(preview.error.message);
                return;
            }
            if (preview.value.stacks === 0) {
                setInventoryStatus(tt('No sellable items match the selected filters'));
                return;
            }
            setSellAllExceptMilkPreview(preview.value);
            setSellAllExceptMilkConfirm(true);
            setInventoryStatus(tt('Review {count} item(s) except {name} before selling. Items above RARE are kept.', {
                count: preview.value.quantity,
                name: SELL_EXCLUDED_ITEM_NAME,
            }));
            return;
        }
        setSellAllExceptMilkConfirm(false);
        setSellAllExceptMilkPreview(null);
        setInventoryBusy(true);
        setInventoryStatus(tt('Selling all items except {name}...', { name: SELL_EXCLUDED_ITEM_NAME }));
        const response = await portal.sellInventoryFilter([...SELL_ALL_TIERS], 'any', options);
        if (response.ok) {
            setInventoryStatus(`${tt('Sold {stacks} stack(s), {quantity} item(s)', { stacks: response.value.soldStacks, quantity: response.value.soldQuantity })}: ${response.value.sellValue} cr${response.value.protectedStacks > 0 ? tt(' · {count} protected item(s) kept', { count: response.value.protectedStacks }) : ''}${response.value.failed.length > 0 ? tt(' · {count} failed', { count: response.value.failed.length }) : ''}${response.value.mailClaimed ? tt(' · mail claimed {count}', { count: response.value.mailClaimed }) : ''}`);
            await loadInventory();
        } else {
            setInventoryStatus(response.error.message);
        }
        setInventoryBusy(false);
    }, [portal, inventoryBusy, sellAllExceptMilkConfirm, loadInventory, tt]);

    const sellInventoryItem = useCallback(async (stacks: readonly InventoryItemView[], quantity: number, groupKey: string) => {
        if (sellingGroupKeyRef.current !== null) return;
        sellingGroupKeyRef.current = groupKey;
        setSellingGroupKey(groupKey);
        setInventoryBusy(true);
        let remaining = quantity;
        let soldQuantity = 0;
        let soldValue = 0;
        let lastName = '';
        let failure: string | null = null;
        try {
            for (const stack of stacks) {
                if (remaining <= 0) break;
                const response = await portal.sellInventoryItem(stack.id, Math.min(remaining, stack.quantity));
                if (!response.ok) {
                    failure = response.error.message;
                    break;
                }
                remaining -= response.value.quantity;
                soldQuantity += response.value.quantity;
                soldValue += response.value.sellValue;
                lastName = response.value.name;
            }
            if (soldQuantity > 0) await loadInventory();
            setInventoryStatus(soldQuantity > 0
                ? `${tt('Sold {quantity} × {name} for {value} credits', { quantity: soldQuantity, name: lastName, value: soldValue })}${remaining > 0 ? ` · ${tt('{count} item(s) not sold', { count: remaining })}` : ''}${failure ? ` · ${failure}` : ''}`
                : failure ?? tt('No items were sold'));
        } catch (cause) {
            setInventoryStatus(cause instanceof Error ? cause.message : String(cause));
        } finally {
            sellingGroupKeyRef.current = null;
            setSellingGroupKey(null);
            setInventoryBusy(false);
        }
    }, [portal, loadInventory, tt]);

    const purchaseSpecialist = useCallback(async (purchase: SpecialistPurchase) => {
        setSpecialistBusy(true);
        try {
            const response = await portal.purchaseSpecialist(purchase);
            if (response.ok) {
                setInventoryStatus(tt('Purchase sent. Refreshing warehouse expansion...'));
                await new Promise((resolve) => setTimeout(resolve, 2000));
                await loadInventory();
            } else {
                setInventoryStatus(response.error.message);
            }
        } finally {
            setSpecialistBusy(false);
        }
    }, [portal, loadInventory, tt]);

    const sortInventory = useCallback(async (mode: 'smart' | 'compact') => {
        setInventoryBusy(true);
        setInventorySorting(true);
        setInventoryStatus(tt('Planning {mode} layout...', { mode: mode === 'smart' ? tt('smart') : tt('compact') }));
        try {
            const response = await portal.sortInventory(mode);
            if (response.ok) {
                setInventoryStatus(`${response.value.mode}: ${response.value.moves}${response.value.fallback ? ` ${tt('(compact fallback)')}` : ''}${response.value.notice ? ` — ${response.value.notice}` : ''}`);
                await loadInventory();
            } else {
                setInventoryStatus(response.error.message);
            }
        } finally {
            setInventorySorting(false);
            setInventoryBusy(false);
        }
    }, [portal, loadInventory, tt]);

    const cancelSellAllExceptMilk = useCallback(() => {
        setSellAllExceptMilkConfirm(false);
        setSellAllExceptMilkPreview(null);
    }, []);

    return {
        inventory,
        inventoryItems,
        inventoryFilter,
        setInventoryFilter,
        inventoryStatus,
        setInventoryStatus,
        inventoryBusy,
        inventorySorting,
        sortingTableItems,
        specialists,
        specialistError,
        specialistBusy,
        stashRenew,
        sellTier,
        sellTag,
        sellPreview,
        sellConfirm,
        sellingGroupKey,
        loadInventory,
        refreshSpecialists,
        changeSellTier,
        changeSellTag,
        sellInventoryFilter,
        sellAllExceptMilk,
        sellAllExceptMilkConfirm,
        sellAllExceptMilkPreview,
        cancelSellAllExceptMilk,
        sellInventoryItem,
        purchaseSpecialist,
        sortInventory,
    };
}
