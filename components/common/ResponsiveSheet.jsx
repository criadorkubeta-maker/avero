import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";

export default function ResponsiveSheet({ open, onOpenChange, title, description, children, className }) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[88vh] border-border bg-card">
          <DrawerHeader className="border-b border-border/70 pb-3 text-left">
            <DrawerTitle className="font-heading text-lg font-bold text-white">{title}</DrawerTitle>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
          </DrawerHeader>
          <div className="max-h-[70vh] overflow-y-auto px-4 pb-6 pt-4">{children}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`max-h-[85vh] overflow-hidden border-border bg-card sm:max-w-2xl ${className || ""}`}>
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-bold text-white">{title}</DialogTitle>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </DialogHeader>
        <div className="max-h-[68vh] overflow-y-auto pr-1">{children}</div>
      </DialogContent>
    </Dialog>
  );
}