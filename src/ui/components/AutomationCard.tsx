import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useT } from '../i18n-context.js';
import { PanelCard } from './PanelCard.js';

export interface AutomationCardProps {
    readonly title: string;
    readonly description?: string;
    readonly enabled?: boolean;
    readonly busy?: boolean;
    readonly persistentSwitch?: boolean;
    readonly alwaysAvailable?: boolean;
    readonly defaultOpen?: boolean;
    readonly expanded?: boolean;
    readonly onOpenChange?: (open: boolean) => void;
    readonly onEnable?: () => void | Promise<void>;
    readonly onDisable?: () => void | Promise<void>;
    readonly children: ComponentChildren;
}

export function AutomationCard({
    title,
    description,
    enabled = false,
    busy = false,
    persistentSwitch = false,
    alwaysAvailable = false,
    defaultOpen = false,
    expanded,
    onOpenChange,
    onEnable,
    onDisable,
    children,
}: AutomationCardProps) {
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const [confirmingDisable, setConfirmingDisable] = useState(false);
    const tr = useT();
    const previousEnabled = useRef(enabled);
    const available = alwaysAvailable || enabled;
    const open = expanded ?? internalOpen;

    const setOpen = (next: boolean) => {
        if (expanded === undefined) setInternalOpen(next);
        onOpenChange?.(next);
    };

    useEffect(() => {
        if (persistentSwitch && expanded === undefined && enabled && !previousEnabled.current) setOpen(true);
        previousEnabled.current = enabled;
    }, [enabled, persistentSwitch, expanded]);

    const switchControl = persistentSwitch && (onEnable || onDisable) ? (
        <button
            type="button"
            class="v2-switch"
            role="switch"
            aria-checked={enabled}
            aria-label={enabled ? tr('Disable {name}', { name: title }) : tr('Enable {name}', { name: title })}
            title={enabled ? tr('Disable {name}', { name: title }) : tr('Enable {name}', { name: title })}
            disabled={busy}
            onClick={() => {
                if (enabled) void onDisable?.();
                else {
                    setOpen(true);
                    void onEnable?.();
                }
            }}
        >
            <span />
        </button>
    ) : !persistentSwitch && !enabled && onEnable ? (
        <button
            type="button"
            class="v2-switch"
            role="switch"
            aria-checked="false"
            aria-label={tr('Enable {name}', { name: title })}
            disabled={busy}
            onClick={() => {
                setOpen(true);
                void onEnable();
            }}
        >
            <span />
        </button>
    ) : null;

    // Availability only drives styling and the non-persistent enable switch;
    // every card stays collapsible even while its feature is disabled.
    return (
        <PanelCard
            title={title}
            description={description}
            className={`v2-automation-card${available ? ' v2-automation-available' : ''}`}
            headerClassName="v2-automation-header"
            bodyClassName="v2-automation-body"
            defaultOpen={defaultOpen}
            expanded={open}
            onOpenChange={setOpen}
            collapsible
            controls={switchControl}
        >
            {children}
            {onDisable && !persistentSwitch ? (
                <div class="v2-automation-danger">
                    <button
                        type="button"
                        class={confirmingDisable ? 'v2-danger' : ''}
                        disabled={busy}
                        onClick={() => {
                            if (!confirmingDisable) {
                                setConfirmingDisable(true);
                                return;
                            }
                            setConfirmingDisable(false);
                            setOpen(false);
                            void onDisable();
                        }}
                    >
                        {confirmingDisable ? tr('Confirm disable automation') : tr('Disable automation')}
                    </button>
                    {confirmingDisable ? <span class="v2-muted">{tr('Click again to confirm.')}</span> : null}
                </div>
            ) : null}
        </PanelCard>
    );
}
