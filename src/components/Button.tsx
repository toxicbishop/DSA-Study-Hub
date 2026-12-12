import { forwardRef, type ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "sm" | "icon" | "default";
}

const variants = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-accent text-accent-foreground",
  outline: "border bg-card hover:bg-muted",
  ghost: "hover:bg-muted",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "default",
      size = "default",
      className = "",
      type = "button",
      ...props
    },
    ref,
  ) {
    const sizing =
      size === "icon"
        ? "size-10"
        : size === "sm"
          ? "min-h-8 px-2 py-1 text-xs"
          : "min-h-10 px-3 py-2 text-sm";
    return (
      <button
        ref={ref}
        type={type}
        {...props}
        className={`inline-flex items-center justify-center gap-2 rounded-sm font-medium transition-colors disabled:opacity-50 [&_svg]:size-4 ${variants[variant]} ${sizing} ${className}`}
      />
    );
  },
);
