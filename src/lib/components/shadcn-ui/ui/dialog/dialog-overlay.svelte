<script lang="ts">
	import { Dialog as DialogPrimitive } from "bits-ui";
	import { fade } from "svelte/transition";
	import { respectMotionPreference } from "$lib/motion";
	import { cn } from "$lib/utils.js";

	type $$Props = DialogPrimitive.OverlayProps;

	let className: $$Props["class"] = undefined;
	export let transition: $$Props["transition"] = fade;
	export let transitionConfig: $$Props["transitionConfig"] = {
		duration: 150,
	};
	export { className as class };
</script>

<DialogPrimitive.Overlay
	transition={respectMotionPreference(transition)}
	{transitionConfig}
	class={cn("bg-black/80 fixed inset-0 z-50 backdrop-blur-sm", className)}
	{...$$restProps}
/>
