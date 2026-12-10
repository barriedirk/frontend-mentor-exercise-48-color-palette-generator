import { useRef } from "react";
import type { KeyboardEvent } from "react";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import "./ViewTabs.css";

export type ViewTabId = "palette" | "preview";

interface ViewTab {
  id: ViewTabId;
  label: string;
  icon: "palette" | "preview";
}

const TABS: readonly ViewTab[] = [
  { id: "palette", label: "Palette", icon: "palette" },
  { id: "preview", label: "Preview", icon: "preview" },
];

export interface ViewTabsProps {
  /** The active view. */
  value: ViewTabId;
  /** Called when the active view changes. Selection follows focus. */
  onChange: (value: ViewTabId) => void;
  /**
   * IDs of the panels each tab controls. Optional so stories can render the
   * tabs alone; axe reports a dangling `aria-controls` reference otherwise.
   */
  controls?: Partial<Record<ViewTabId, string>>;
  /** Accessible name for the tab list. */
  label?: string;
  className?: string;
}

/**
 * The Palette / Preview tab list.
 *
 * One tab stop for the whole list: the selected tab is tabbable and the other
 * is not. Arrow keys move focus and select as they go, matching the spec's
 * "Left and Right move between them and switch the view as they go".
 */
export function ViewTabs({
  value,
  onChange,
  controls,
  label = "View",
  className,
}: ViewTabsProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const select = (index: number) => {
    const tab = TABS[index];
    if (!tab) return;
    refs.current[index]?.focus();
    if (tab.id !== value) onChange(tab.id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = TABS.findIndex((tab) => tab.id === value);
    if (current < 0) return;

    let next: number | null = null;
    switch (event.key) {
      case "ArrowRight":
        next = (current + 1) % TABS.length;
        break;
      case "ArrowLeft":
        next = (current - 1 + TABS.length) % TABS.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = TABS.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    select(next);
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={className ? `view-tabs ${className}` : "view-tabs"}
      onKeyDown={handleKeyDown}
    >
      {TABS.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <Button
            key={tab.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            variant="tab"
            icon={<Icon name={tab.icon} />}
            role="tab"
            id={`view-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={controls?.[tab.id]}
            tabIndex={selected ? 0 : -1}
            onClick={() => {
              if (!selected) onChange(tab.id);
            }}
          >
            {tab.label}
          </Button>
        );
      })}
    </div>
  );
}
