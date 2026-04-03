import { useState } from "react";
import Barcode from "react-barcode";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BarcodeDisplayProps {
  value: string;
  width?: number;
  height?: number;
  displayValue?: boolean;
  className?: string;
}

export const BarcodeDisplay = ({
  value,
  width = 1,
  height = 30,
  displayValue = false,
  className = "",
}: BarcodeDisplayProps) => {
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  if (!value) {
    return (
      <span className="text-xs text-muted-foreground italic">No barcode</span>
    );
  }

  return (
    <>
      <div
        className={`cursor-pointer hover:opacity-80 transition-opacity ${className}`}
        onClick={() => setIsZoomOpen(true)}
        title="Click to zoom"
      >
        <Barcode
          value={value}
          width={width}
          height={height}
          displayValue={displayValue}
          background="transparent"
          lineColor="currentColor"
          margin={0}
        />
      </div>

      <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">Barcode</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center p-6 bg-white rounded-lg">
            <Barcode
              value={value}
              width={2}
              height={80}
              displayValue={true}
              background="#ffffff"
              lineColor="#000000"
              fontSize={14}
              margin={10}
            />
          </div>
          <p className="text-center text-sm text-muted-foreground mt-2">
            Barcode No: {value}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
};
