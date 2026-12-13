<script lang="ts">
    import { Dialog, Button, Badge } from "$components";
    import ArrowRight from "lucide-svelte/icons/arrow-right";
    import ChevronLeft from "lucide-svelte/icons/chevron-left";
    import ChevronRight from "lucide-svelte/icons/chevron-right";
    import ExternalLink from "lucide-svelte/icons/external-link";
    import Github from "lucide-svelte/icons/github";
    import Expand from "lucide-svelte/icons/expand";
    import X from "lucide-svelte/icons/x";
    import type { Project } from "$lib/data/ProjectsData.js";
    import PhotoSwipeLightbox from "photoswipe/lightbox";
    import "photoswipe/style.css";

    export let project: Project;
    export let allProjects: Project[] = [project];
    export let currentIndex: number = 0;

    // Native lazy loading can fetch several screens ahead on a slow connection.
    // Keep the first row discoverable in the HTML and load later rows on approach.
    let nearViewport = false;
    function observePreview(node: HTMLElement) {
        if (currentIndex === 0) return;
        if (!('IntersectionObserver' in window)) {
            nearViewport = true;
            return;
        }
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            nearViewport = true;
            observer.disconnect();
        }, { rootMargin: '360px 0px' });
        observer.observe(node);
        return { destroy: () => observer.disconnect() };
    }

    let isDialogOpen: boolean | undefined = false;
    let displayedIndex = 0;

    $: displayedProject = allProjects[displayedIndex] ?? project;
    $: projectCount = allProjects.length;

    let wasOpen = false;
    // When modal opens, show this card's project (don't reset when arrows change project)
    $: if (isDialogOpen && !wasOpen) {
        displayedIndex = currentIndex;
        wasOpen = true;
    }
    $: if (!isDialogOpen) {
        wasOpen = false;
    }

    let dialogBody: HTMLDivElement;
    let galleryOpen = false;

    function changeProject(step: number) {
        displayedIndex = (displayedIndex + step + projectCount) % projectCount;
        dialogBody.scrollTop = 0;
    }

    let galleryElement: HTMLDivElement | undefined;
    let lightbox: PhotoSwipeLightbox | null = null;

    // Init PhotoSwipe when dialog opens, destroy when it closes
    $: if (isDialogOpen && galleryElement) {
        if (!lightbox) {
            lightbox = new PhotoSwipeLightbox({
                gallery: galleryElement,
                // Keep gallery keyboard focus inside the project dialog.
                appendToEl: dialogBody,
                bgOpacity: 1,
                children: "a[data-pswp-width]",
                pswpModule: () => import("photoswipe"),
            });
            lightbox.on('beforeOpen', () => { galleryOpen = true; });
            lightbox.on('firstUpdate', () => {
                lightbox?.pswp?.element?.setAttribute('aria-label', `${displayedProject.title} screenshots`);
            });
            lightbox.on('destroy', () => { galleryOpen = false; });
            lightbox.init();
        }
    } else if (!isDialogOpen && lightbox) {
        lightbox.destroy();
        lightbox = null;
    }
</script>

<Dialog.Root bind:open={isDialogOpen} closeOnEscape={!galleryOpen}>
    <Dialog.Trigger
        class="group flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-card text-left text-card-foreground shadow-sm transition duration-200 hover:border-primary/50 hover:shadow-md motion-safe:hover:-translate-y-1"
    >
        <picture use:observePreview class="block aspect-[2/1] w-full overflow-hidden border-b bg-muted">
            <source
                media={currentIndex === 1 ? '(min-width: 48rem), (scripting: none)' : '(scripting: none)'}
                srcset={project.preview}
            />
            <img
                src={currentIndex === 0 || nearViewport ? project.preview : undefined}
                alt=""
                loading="lazy"
                fetchpriority="low"
                class="h-full w-full object-cover object-top motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
            />
        </picture>
        <span class="flex w-full flex-1 flex-col p-5 max-xs:p-3 sm:p-6">
            <span class="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span class="text-xl font-semibold tracking-tight lg:text-2xl">{project.title}</span>
                {#if project.featured}
                    <Badge variant="outline" class="border-transparent bg-primary/10 text-primary-emphasis dark:text-[hsl(209_100%_65%)]">
                        Featured Project
                    </Badge>
                {/if}
            </span>
            <span class="mb-5 mt-2 text-sm leading-relaxed text-muted-foreground lg:text-base">
                {project.overview}
            </span>
            <span class="mt-auto flex max-xs:flex-wrap items-center justify-between gap-4">
                <span class="flex flex-wrap gap-1.5">
                    {#each project.skills.slice(0, 3) as skill}
                        <Badge variant="outline" class="rounded-md border-transparent bg-muted px-2 font-medium">
                            {skill}
                        </Badge>
                    {/each}
                </span>
                <ArrowRight
                    size={22}
                    aria-hidden="true"
                    class="shrink-0 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
                />
            </span>
        </span>
        <span class="sr-only">View project details</span>
    </Dialog.Trigger>
    <Dialog.Portal>
        <Dialog.Overlay />
    </Dialog.Portal>
    <Dialog.Content
        class="[overflow-wrap:anywhere] max-xs:w-[calc(100%-16px)] inset-0 m-auto flex h-fit max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-[68rem] transform-none flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-h-[90dvh] sm:rounded-2xl md:w-[92vw] lg:h-[48rem] [&>*:last-child]:hidden"
    >
        <div class="flex shrink-0 items-center gap-3 max-xs:gap-1 max-xs:px-1 max-xs:[&>button]:size-[44px] max-xs:[&>button]:shrink-0 border-b px-3 py-2 sm:px-6">
            <button type="button" aria-label="Previous project" on:click={() => changeProject(-1)}
                class="grid size-11 place-items-center rounded-lg hover:bg-muted">
                <ChevronLeft size={21} aria-hidden="true" />
            </button>
            <span class="text-sm font-medium tabular-nums text-muted-foreground" aria-live="polite">
                Project {displayedIndex + 1} of {projectCount}
                <span class="sr-only">{displayedProject.title}</span>
            </span>
            <button type="button" aria-label="Next project" on:click={() => changeProject(1)}
                class="grid size-11 place-items-center rounded-lg hover:bg-muted">
                <ChevronRight size={21} aria-hidden="true" />
            </button>
            <Dialog.Close aria-label="Close" class="ml-auto grid size-11 place-items-center rounded-lg hover:bg-muted">
                <X size={21} aria-hidden="true" />
            </Dialog.Close>
        </div>
        <div bind:this={dialogBody} class="min-h-0 overflow-y-auto overscroll-contain">
            <div class="flex flex-wrap items-center justify-between gap-4 px-5 max-xs:px-2 pt-5 sm:px-8 sm:pt-7">
                <div class="min-w-0 flex-[1_1_24rem]">
                    <Dialog.Title class="text-2xl max-[14rem]:text-xl leading-tight sm:text-3xl">{displayedProject.title}</Dialog.Title>
                    <Dialog.Description class="mt-2 max-w-[46rem] text-pretty text-base leading-relaxed">
                        {displayedProject.overview}
                    </Dialog.Description>
                </div>
                {#if displayedProject.site}
                    <Button href={displayedProject.site} target="_blank" rel="noopener noreferrer" class="h-11 rounded-lg font-semibold">
                        Visit Site <ExternalLink size={16} aria-hidden="true" />
                    </Button>
                {/if}
                {#if displayedProject.repo}
                    <Button href={displayedProject.repo} target="_blank" rel="noopener noreferrer" class="h-11 rounded-lg font-semibold">
                        <Github size={17} aria-hidden="true" /> GitHub <ExternalLink size={15} aria-hidden="true" />
                    </Button>
                {/if}
            </div>
            <div class="grid items-start gap-6 p-5 max-xs:px-2 sm:gap-8 sm:p-8 lg:grid-cols-[1.15fr_1fr]">
                <div class="pswp-gallery grid min-w-0 grid-cols-2 gap-3" bind:this={galleryElement}>
                    {#each displayedProject.images as image, i (image.src)}
                        <a href={image.src} data-pswp-width={image.width} data-pswp-height={image.height}
                            aria-label="Enlarge {displayedProject.title} screenshot {i + 1}"
                            class="group relative block aspect-[3/2] cursor-zoom-in overflow-hidden rounded-xl border bg-muted transition-colors hover:border-primary {i === 0 ? 'col-span-2' : ''}">
                            <img src={image.preview} alt="{displayedProject.title} screenshot {i + 1}" class="h-full w-full object-contain" />
                            <span class="absolute bottom-2 right-2 rounded-md bg-black/70 p-1.5 text-white transition-colors group-hover:bg-black/90">
                                <Expand size={16} aria-hidden="true" />
                            </span>
                        </a>
                    {/each}
                </div>
                <div>
                    <h3 class="text-lg font-semibold tracking-tight">Features</h3>
                    <ul class="mt-3 list-disc space-y-2.5 pl-5 text-[0.9375rem] leading-relaxed text-muted-foreground marker:text-primary">
                        {#each displayedProject.features as feature}
                            <li class="pl-1">{feature}</li>
                        {/each}
                    </ul>
                    <h3 class="mb-3 mt-6 text-lg font-semibold tracking-tight">Technologies</h3>
                    <div class="flex flex-wrap gap-2">
                        {#each displayedProject.skills as skill}
                            <Badge variant="outline" class="rounded-md border-transparent bg-muted px-2.5 py-1 font-medium">{skill}</Badge>
                        {/each}
                    </div>
                </div>
            </div>
        </div>
    </Dialog.Content>
</Dialog.Root>
