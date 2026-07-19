import { forwardRef, type HTMLAttributes } from "react";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "success"
    | "error"
    | "warning"
    | "info"
    | "brand"
    | "sale"
    | "sla-overdue";
  size?: "sm" | "md";
  dot?: boolean;
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className = "",
      variant = "default",
      size = "sm",
      dot = false,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center font-medium rounded-full";

    const variants = {
      default: "bg-muted text-muted-foreground",
      success: "bg-success/10 text-success",
      error: "bg-error/10 text-error",
      warning: "bg-secondary/10 text-secondary",
      info: "bg-info/10 text-info",
      brand: "bg-primary text-primary-foreground",
      sale: "bg-secondary text-secondary-foreground",
      "sla-overdue": "bg-error text-error-foreground animate-pulse",
    };

    const sizes = {
      sm: "px-2.5 py-0.5 text-xs",
      md: "px-3 py-1 text-sm",
    };

    return (
      <span
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {dot && (
          <span
            className={`mr-1.5 h-2 w-2 rounded-full ${
              variant === "success"
                ? "bg-success"
                : variant === "error" || variant === "sla-overdue"
                ? "bg-error"
                : variant === "warning"
                ? "bg-warning"
                : variant === "info"
                ? "bg-info"
                : "bg-neutral-text-tertiary"
            }`}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

export { Badge };
