import type { ButtonHTMLAttributes } from "react";

/** The big dark-red button with the darker lip underneath. Figma: "Banner". */
export default function BannerButton({
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={`h-[76px] w-full cursor-pointer rounded-card bg-brand text-banner font-extrabold text-white shadow-lip-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
