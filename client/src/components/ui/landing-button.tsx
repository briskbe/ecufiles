import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const landingButtonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 min-w-[180px]",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 text-black font-bold shadow-lg shadow-primary/30",
        secondary:
          "bg-transparent border border-white/30 text-white hover:bg-white/10 hover:border-white/50",
      },
      size: {
        default: "px-6 py-2.5 text-sm",
        sm: "px-4 py-2 text-xs min-w-[120px]",
        lg: "px-8 py-3 text-base min-w-[200px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface LandingButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof landingButtonVariants> {
  asChild?: boolean;
  glow?: boolean;
}

const LandingButton = React.forwardRef<HTMLButtonElement, LandingButtonProps>(
  ({ className, variant, size, asChild = false, glow = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    
    if (glow && variant === "primary") {
      return (
        <div className="relative group w-full sm:w-auto">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary via-orange-500 to-primary rounded-lg blur opacity-60 group-hover:opacity-100 animate-pulse transition duration-300" />
          <Comp
            className={cn(landingButtonVariants({ variant, size, className }), "relative w-full sm:w-auto")}
            ref={ref}
            {...props}
          >
            {children}
          </Comp>
        </div>
      );
    }
    
    return (
      <Comp
        className={cn(landingButtonVariants({ variant, size, className }), "w-full sm:w-auto")}
        ref={ref}
        {...props}
      >
        {children}
      </Comp>
    );
  }
);
LandingButton.displayName = "LandingButton";

export { LandingButton, landingButtonVariants };
