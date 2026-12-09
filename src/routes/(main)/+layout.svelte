<script lang="ts">
    import ArrowUp from 'lucide-svelte/icons/arrow-up';
    import { Navbar, Button, Footer } from "$components";
    import { goTop } from "$lib/utils";
    import "$root/app.postcss";

    let y = 0;
</script>

<svelte:window bind:scrollY={y} />

<div class="relative flex flex-col mx-auto w-full text-sm sm:text-base min-h-screen">
    <Navbar />
    <slot />
    <Footer />

    {#if y > 480}
        <Button
            variant="outline"
            size="icon"
            class="fixed bottom-6 right-6 z-10 hidden size-11 rounded-full bg-background text-primary shadow-md xl:flex [&>svg]:size-5"
            on:click={goTop}
            aria-label="Scroll to top"
        >
            <ArrowUp />
        </Button>
    {/if}
</div>
