import Root from "./button.svelte";
import { tv, type VariantProps } from "tailwind-variants";
import type { Button as ButtonPrimitive } from "bits-ui";

const buttonVariants = tv({
	base: "inline-flex items-center justify-center rounded-md text-sm font-medium whitespace-nowrap ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 gap-2 motion-safe:active:scale-95",
	variants: {
		variant: {
			default: "motion-button bg-primary text-white hover:bg-primary/[.96]",
			destructive: "motion-button bg-destructive text-destructive-foreground hover:bg-destructive/90",
			outline: "motion-button border border-input bg-background hover:bg-accent hover:text-accent-foreground",
			secondary: "motion-button bg-secondary text-white hover:bg-primary/[.96]",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			link: "text-primary-emphasis underline-offset-4 hover:underline",

            secondary_plus: "motion-button bg-secondary text-white hover:bg-primary/[.96] text-lg font-semibold kh-shadow-1 py-7",
            icon_secondary: "text-primary hover:text-primary-emphasis dark:text-secondary"
		},
		size: {
			default: "h-10 px-4 py-2",
			sm: "h-9 rounded-md px-3",
			lg: "h-11 rounded-lg px-8",
			icon: "h-8 w-8 flex [&>svg]:h-8 [&>svg]:w-8"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});

type Variant = VariantProps<typeof buttonVariants>["variant"];
type Size = VariantProps<typeof buttonVariants>["size"];

type Props = ButtonPrimitive.Props & {
	variant?: Variant;
	size?: Size;
};

type Events = ButtonPrimitive.Events;

export {
	Root,
	type Props,
	type Events,
	//
	Root as Button,
	type Props as ButtonProps,
	type Events as ButtonEvents,
	buttonVariants
};
