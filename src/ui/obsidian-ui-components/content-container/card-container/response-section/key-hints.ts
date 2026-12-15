import { App, Platform } from "obsidian";

import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import EmulatedPlatform from "src/utils/platform-detector";

const COMMAND_PREFIX = "obsidian-spaced-repetition:";

const COMMAND_IDS: Partial<Record<ReviewResponse | "ShowAnswer", string>> = {
    [ReviewResponse.Again]: "srs-card-review-again",
    [ReviewResponse.Hard]: "srs-card-review-hard",
    [ReviewResponse.Good]: "srs-card-review-good",
    [ReviewResponse.Easy]: "srs-card-review-easy",
    ShowAnswer: "srs-card-review-show-answer",
};

/** Built-in keys, active when "Use custom hotkeys" is off. Keep in sync with the card container. */
const BUILT_IN_KEYS: Partial<Record<ReviewResponse | "ShowAnswer", string>> = {
    [ReviewResponse.Again]: "1",
    [ReviewResponse.Hard]: "2",
    [ReviewResponse.Good]: "3",
    [ReviewResponse.Easy]: "4",
    ShowAnswer: "Space",
};

interface HotkeyLike {
    modifiers: string[];
    key: string;
}

interface HotkeyManagerLike {
    getHotkeys?: (id: string) => HotkeyLike[] | undefined;
    getDefaultHotkeys?: (id: string) => HotkeyLike[] | undefined;
}

function formatHotkey(hotkey: HotkeyLike): string {
    const isMac = Platform.isMacOS;
    const names: Record<string, string> = isMac
        ? { Mod: "⌘", Ctrl: "⌃", Meta: "⌘", Alt: "⌥", Shift: "⇧" }
        : { Mod: "Ctrl", Ctrl: "Ctrl", Meta: "Win", Alt: "Alt", Shift: "Shift" };
    const key =
        hotkey.key === " "
            ? "Space"
            : hotkey.key.length === 1
              ? hotkey.key.toUpperCase()
              : hotkey.key;
    const parts = [...hotkey.modifiers.map((m) => names[m] ?? m), key];
    return parts.join(isMac ? "" : "+");
}

/**
 * Returns the key label(s) that currently trigger the given action, or null if there is none
 * (or keyboard input is unavailable, e.g. on mobile).
 */
export function getKeyHint(
    app: App | null,
    useCustomHotkeys: boolean,
    action: ReviewResponse | "ShowAnswer",
): string | null {
    if (Platform.isMobile || EmulatedPlatform().isMobile) return null;

    if (!useCustomHotkeys) return BUILT_IN_KEYS[action] ?? null;

    const id = COMMAND_IDS[action];
    if (id === undefined || app === null) return null;
    // hotkeyManager is not part of the public Obsidian API; degrade gracefully if it changes
    const manager = (app as unknown as { hotkeyManager?: HotkeyManagerLike }).hotkeyManager;
    const hotkeys =
        manager?.getHotkeys?.(COMMAND_PREFIX + id) ??
        manager?.getDefaultHotkeys?.(COMMAND_PREFIX + id);
    if (!hotkeys || hotkeys.length === 0) return null;
    return hotkeys.map(formatHotkey).join(" / ");
}
