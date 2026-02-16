import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface LowBalanceModalProps {
  open: boolean;
  onClose: () => void;
  saldo: string;
}

export function LowBalanceModal({
  open,
  onClose,
  saldo,
}: LowBalanceModalProps) {
  if (!open) return null;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <div className="flex flex-col items-center gap-2">
            <span className="text-red-500 text-5xl mb-2">⚠️</span>
            <DialogTitle>Saldo Komisi Kamu kurang!</DialogTitle>
          </div>
        </DialogHeader>
        <DialogDescription className="text-center">
          Saldo komisi kamu hanya <b>{saldo}</b>.<br />
          Yuk, semangat jualan lagi! Biar cuan kamu semakin banyak{" "}
          <span className="text-lg align-middle">🔥💸✨</span>
        </DialogDescription>
        <DialogFooter>
          <Button onClick={onClose}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
