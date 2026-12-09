<script lang="ts">
    import { resolve } from '$app/paths';
    import { Button } from "$components";
    import Icon from '$lib/icons';
    import ArrowUp from 'lucide-svelte/icons/arrow-up';
    import { siteConfig } from "$lib/config/site";

    let scrollY = 0;
</script>

<svelte:window bind:scrollY />

<div class="-ml-2 flex gap-1 max-xs:ml-0 max-xs:gap-0 max-xs:[&>a]:size-[44px] max-xs:[&_svg]:size-[28px] md:hidden">
    <Button variant="icon_secondary" size="icon" class="size-11 [&>svg]:size-6" href={siteConfig.links.linkedin} title="LinkedIn" target="_blank" rel="noopener noreferrer">
        <Icon icon="mdi:linkedin" />
        <span class="sr-only">LinkedIn</span>
    </Button>

    <Button variant="icon_secondary" size="icon" class="size-11 [&>svg]:size-6" href={siteConfig.links.github} title="GitHub" target="_blank" rel="noopener noreferrer">
        <Icon icon="mdi:github" />
        <span class="sr-only">GitHub</span>
    </Button>
    {#if scrollY > 480}
        <Button variant="ghost" size="icon" class="size-11 max-[21.875rem]:size-8 [&>svg]:size-5" href={resolve('#intro')} aria-label="Scroll to top">
            <ArrowUp />
        </Button>
    {/if}
</div>
