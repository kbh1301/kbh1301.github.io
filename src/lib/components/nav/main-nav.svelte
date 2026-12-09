<script lang="ts">
    import { resolve } from '$app/paths';
	import { activeSection } from "$lib/stores";
	import { siteConfig } from "$lib/config/site";
	import { cn } from "$lib/utils";
</script>

<div class="hidden md:flex w-full justify-between">
	<a href={resolve('')} class="flex items-center space-x-2">
		<span class="hidden text-xl font-bold tracking-tight sm:inline-block">
			{siteConfig.name}
		</span>
	</a>
	<nav aria-label="Main navigation" class="flex items-center space-x-6 text-sm font-semibold">
		{#each siteConfig.routes as navItem}
			<a
				href={navItem.href}
				aria-current={$activeSection === navItem.title.toLowerCase() ? "location" : undefined}
				class={cn(
					"relative py-3 transition-colors hover:text-primary-emphasis after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:rounded-full after:bg-primary after:transition-transform after:duration-300",
					$activeSection === navItem.title.toLowerCase()
						? "text-primary-emphasis after:scale-x-100"
						: "text-foreground after:scale-x-0"
				)}
				target={navItem.external ? "_blank" : undefined}
				rel={navItem.external ? "noreferrer" : undefined}
			>
                {navItem.title}
			</a>
		{/each}
	</nav>
</div>
