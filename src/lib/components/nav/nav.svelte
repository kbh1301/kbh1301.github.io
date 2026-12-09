<script lang="ts">
    import { asset } from '$app/paths';
    import { Button, LightSwitch } from "$components";
    import MainNav from './main-nav.svelte';
    import MobileNav from './mobile-nav.svelte';
</script>

<header class="supports-[backdrop-filter]:bg-background/80 sticky top-0 z-40 w-full border-b bg-background/95 shadow-sm backdrop-blur">
    <div class="flex mx-auto w-full max-w-6xl h-16 items-center px-5 max-xs:h-[68px] max-xs:px-[8px] sm:px-8">
        <MainNav />
		<MobileNav />
        <div class="flex flex-1 items-center justify-end">
            <nav class="flex items-center gap-3 max-xs:gap-[4px] md:ml-8">
                <Button
                    href={asset('generated-pdf/khulvey_resume.pdf')}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    size="default"
                    class="h-11 rounded-lg shadow-sm max-xs:h-auto max-xs:min-h-[44px] max-xs:px-[6px] max-xs:py-1"
                >
                    <span>Resume <span class="max-xs:hidden">&rarr;</span></span>
                </Button>
                <LightSwitch />
            </nav>
        </div>
    </div>
</header>