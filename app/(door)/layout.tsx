import type { ReactNode } from "react";
import { Stage } from "@/components/Stage";

export default function DoorLayout({ children }: { children: ReactNode }) {
  return (
    <div className="house">
      <Stage />
      {children}
    </div>
  );
}
