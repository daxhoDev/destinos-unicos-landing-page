import Link from "next/link";

interface Props {
  onClick?: () => void;
  children: React.ReactNode;
  variant?: "light" | "default";
  className?: string;
  // With an href the Button renders a single link element with the same look.
  href?: string;
}

export default function Button({
  onClick,
  children,
  variant,
  className = "",
  href,
}: Props) {
  const classes = `
        relative overflow-hidden inline-block text-center rounded-full px-8 py-2.5 text-base font-semibold cursor-pointer
        transition-all duration-300 ease-out
        hover:-translate-y-0.5 hover:shadow-lg
        active:translate-y-0 active:shadow-md
        focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/50
        ${
          variant === "light"
            ? "border-2 border-white/70 text-white bg-white/10 backdrop-blur-sm hover:bg-white/20 hover:border-white hover:shadow-white/15"
            : "btn-shimmer text-white border-none shadow-md shadow-brand-pink/25 hover:shadow-brand-pink/40"
        }
        ${className}
      `;

  if (href === undefined) {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {children}
      </button>
    );
  }

  // Internal paths use next/link.
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {children}
      </Link>
    );
  }

  // In-page anchors and external URLs use a plain <a>; external ones open in a new tab.
  const isExternal = !href.startsWith("#");
  return (
    <a
      href={href}
      className={classes}
      onClick={onClick}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
