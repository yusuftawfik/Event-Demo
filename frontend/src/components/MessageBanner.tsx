import type { ReactNode } from "react";

/** Dark-red message box with the darker lip. Same look as the banner on the Figma Map screen. */
export default function MessageBanner({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-card bg-brand px-[18px] py-[11px] text-label font-extrabold text-white shadow-lip-brand">
      {children}
    </div>
  );
}
