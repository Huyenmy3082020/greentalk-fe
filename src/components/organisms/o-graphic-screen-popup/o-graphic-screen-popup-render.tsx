"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface AGenericModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AGenericModal({ open, onClose, title, children, footer }: AGenericModalProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-[640px]! rounded-xl p-0 max-h-[90vh] flex flex-col">
        {/* header */}
        <DialogHeader className="px-6 py-4 shrink-0">
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {/* body scroll */}
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>

        {/* footer */}
        {footer && <DialogFooter className="px-6 py-4 shrink-0">{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}
