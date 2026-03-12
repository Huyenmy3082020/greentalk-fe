import { memo } from "react";

import type { TFunction } from "i18next";

import {
  GraphicEditMode,
  GraphicItemType,
  type GraphicEditModeType,
  type GraphicGetPointStatusResponse,
  type GraphicObject,
} from "@/types";

interface MenuItem {
  key: string;
  label: string;
  onClick: () => void;
}

interface BuildMenuOptions {
  type?: GraphicEditModeType;
  status?: GraphicGetPointStatusResponse;
  obj?: GraphicObject;
  actions: {
    onControl?: (url: string) => void;
    onLockSecession?: (type: "lock" | "secession") => void;
    onLink?: () => void;
    onEdit?: (obj?: GraphicObject) => void;
    onDelete?: (obj?: GraphicObject) => void;
    onBringForward?: (obj?: GraphicObject) => void;
    onBringToFront?: (obj?: GraphicObject) => void;
    onSendBackward?: (obj?: GraphicObject) => void;
    onSendToBack?: (obj?: GraphicObject) => void;
  };
}

/**
 * Build menu items
 */
export function buildGraphicMenu(t: TFunction, options: BuildMenuOptions): MenuItem[] {
  const { type = GraphicEditMode, status, obj, actions } = options;

  const items: MenuItem[] = [];

  if (type === GraphicEditMode.EDIT) {
    items.push(
      {
        key: "edit",
        label: t("selected.edit"),
        onClick: () => actions.onEdit?.(obj),
      },
      {
        key: "delete",
        label: t("selected.delete"),
        onClick: () => actions.onDelete?.(obj),
      },
    );
    if (obj?.graphicItemId !== GraphicItemType.BACKGROUND_IMAGE) {
      items.push(
        {
          key: "bringForward",
          label: t("selected.bringForward"),
          onClick: () => actions.onBringForward?.(obj),
        },
        {
          key: "bringToFront",
          label: t("selected.bringToFront"),
          onClick: () => actions.onBringToFront?.(obj),
        },
        {
          key: "sendBackward",
          label: t("selected.sendBackward"),
          onClick: () => actions.onSendBackward?.(obj),
        },
        {
          key: "sendToBack",
          label: t("selected.sendToBack"),
          onClick: () => actions.onSendToBack?.(obj),
        },
      );
    }
  }

  if (type === GraphicEditMode.VIEW) {
    if (status?.controlUrl) {
      items.push({
        key: "control",
        label: t("selected.control"),
        onClick: () => actions.onControl?.(status.controlUrl),
      });
    }

    if (status?.secession === 1) {
      items.push({
        key: "undoDetach",
        label: t("selected.undoDetach"),
        onClick: () => actions.onLockSecession?.("secession"),
      });
    }

    if (status?.secession === 0) {
      items.push({
        key: "detach",
        label: t("selected.detach"),
        onClick: () => actions.onLockSecession?.("secession"),
      });
    }

    if (obj?.linkId !== null && obj?.linkId !== undefined) {
      items.push({
        key: "link",
        label: t("selected.link"),
        onClick: actions.onLink ?? (() => {}),
      });
    }
  }

  return items;
}

interface GraphicMenuProps {
  items: MenuItem[];
}

/**
 * Menu UI
 */
export const GraphicMenu = memo(({ items }: GraphicMenuProps) => {
  if (!items.length) return null;

  return (
    <div className="flex flex-col bg-white border rounded-md text-sm min-w-[150px] shadow-md">
      {items.map((item) => (
        <button
          type="button"
          key={item.key}
          className="px-4 py-2 hover:bg-gray-100 text-left m-1 rounded"
          onClick={item.onClick}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
});
