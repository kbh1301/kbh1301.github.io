<script lang="ts">
	import { onMount } from 'svelte';
	import Sun from 'lucide-svelte/icons/sun';
	import Moon from 'lucide-svelte/icons/moon';
	import Monitor from 'lucide-svelte/icons/monitor';
	import { Popover, PopoverTrigger, PopoverContent } from '$components';


	type Theme = 'light' | 'dark' | 'system';

	const options = [
		{ name: 'System', value: 'system', icon: Monitor },
		{ name: 'Light', value: 'light', icon: Sun },
		{ name: 'Dark', value: 'dark', icon: Moon }
	] as const;

	let theme: Theme = 'system';
	/** Reflects current visual state for the trigger icon (sun vs moon). */
	let effectiveDark = false;
	let popoverOpen = false;

	function apply(t: Theme) {
		if (t === 'system') {
			localStorage.removeItem('theme');
			const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
			document.documentElement.classList.toggle('dark', prefersDark);
			effectiveDark = prefersDark;
		} else {
			localStorage.setItem('theme', t);
			document.documentElement.classList.toggle('dark', t === 'dark');
			effectiveDark = t === 'dark';
		}
	}

	function selectTheme(t: Theme) {
		theme = t;
		apply(theme);
		popoverOpen = false;
	}

	onMount(() => {
		const stored = localStorage.getItem('theme') as Theme | null;
		theme = stored ?? 'system';
		apply(theme);

		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const handler = (e: MediaQueryListEvent) => {
			if (!localStorage.getItem('theme')) {
				document.documentElement.classList.toggle('dark', e.matches);
				effectiveDark = e.matches;
			}
		};

		media.addEventListener('change', handler);
		return () => media.removeEventListener('change', handler);
	});
</script>

<svelte:head>
	<script>
		(function () {
			try {
				const stored = localStorage.getItem('theme');
				const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
				const theme = stored ?? (prefersDark ? 'dark' : 'light');
				if (theme === 'dark') document.documentElement.classList.add('dark');
			} catch {}
		})();
	</script>
</svelte:head>

<Popover bind:open={popoverOpen}>
	<PopoverTrigger
		class="relative grid size-11 max-xs:size-[44px] place-items-center rounded-full border bg-background transition-colors hover:bg-accent"
		aria-label="Theme"
	>
		<Sun aria-hidden="true" class="absolute size-5 transition-all duration-300 {effectiveDark ? 'rotate-90 scale-50 opacity-0' : ''}" />
		<Moon aria-hidden="true" class="absolute size-5 transition-all duration-300 {effectiveDark ? '' : '-rotate-90 scale-50 opacity-0'}" />
	</PopoverTrigger>
	<PopoverContent class="w-40 max-w-[calc(100vw-1rem)] p-2" align="end" role="dialog" aria-label="Theme options">
		{#each options as option}
			<button
				type="button"
				aria-pressed={theme === option.value}
				class="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-sm hover:bg-accent aria-pressed:bg-accent aria-pressed:text-primary-emphasis"
				on:click={() => selectTheme(option.value)}
			>
				<svelte:component this={option.icon} aria-hidden="true" class="size-4" />
				{option.name}
			</button>
		{/each}
	</PopoverContent>
</Popover>
