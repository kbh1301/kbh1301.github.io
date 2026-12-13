<script lang="ts">
    import { activeSection } from '$lib/stores';
    import { asset, resolve } from '$app/paths';
    import { Button, SkillBox, ProjectBox } from '$components';
    import Icon from '$lib/icons';
    import { onMount, onDestroy } from 'svelte';
    import { siteConfig } from "$lib/config/site";
    import portrait from '$lib/assets/portrait.jpg';
    import ArrowDown from 'lucide-svelte/icons/arrow-down';
    import ArrowUpRight from 'lucide-svelte/icons/arrow-up-right';
    import Check from 'lucide-svelte/icons/check';
    import Copy from 'lucide-svelte/icons/copy';
    import Mail from 'lucide-svelte/icons/mail';
    import { resume } from '$lib/data/ResumeData';
    import { formatInline } from '$lib/format-resume';
    import GraduationCap from 'lucide-svelte/icons/graduation-cap';
    import { reveal } from '$lib/reveal';
    import { projects } from '$lib/data/ProjectsData.js';
    import { skills } from '$lib/data/SkillsData.js';

    let sections: HTMLElement[] = [];

    const [emailName, emailDomain] = siteConfig.authorEmail.split('@');
    let copyStatus = '';
    let resetCopy: ReturnType<typeof setTimeout>;

    async function copyEmail() {
        try {
            await navigator.clipboard.writeText(siteConfig.authorEmail);
            copyStatus = 'Email copied';
        } catch {
            copyStatus = 'Select the address to copy it manually.';
        }
        clearTimeout(resetCopy);
        resetCopy = setTimeout(() => { copyStatus = ''; }, 3000);
    }

    onDestroy(() => clearTimeout(resetCopy));

    onMount(() => {
        // The last anchor can stop short of the header on tall screens.
        function trackSection() {
            const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
            const marker = Math.max(100, window.innerHeight * 0.3);
            const current = sections.filter(section => section.getBoundingClientRect().top <= marker).pop();
            activeSection.set(atEnd ? 'contact' : current?.id ?? 'intro');
        }

        trackSection();
        window.addEventListener('scroll', trackSection, { passive: true });
        window.addEventListener('resize', trackSection);
        return () => {
            window.removeEventListener('scroll', trackSection);
            window.removeEventListener('resize', trackSection);
        };
    });
</script>

<main class="flex flex-col flex-1 gap-y-[5.5rem] max-w-6xl mx-auto w-full px-5 [overflow-wrap:anywhere] max-xs:px-3 sm:gap-y-28 sm:px-8 lg:gap-y-40">
    <!-- SECTION: INTRO -->
    <section id="intro" class="scroll-mt-24 grid items-center gap-6 pt-20 sm:pt-24 md:grid-cols-[1.25fr_1fr] md:gap-10 lg:pt-28" bind:this={sections[0]}>
        <div>
            <h1 data-hero="title" class="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
                Hi, I’m <span class="text-primary">Kyle<span class="sr-only"> Hulvey</span></span>
            </h1>
            <p data-hero="role" class="mt-3 text-lg font-semibold tracking-tight sm:text-xl lg:text-2xl">
                Full Stack <span class="text-primary">Software Developer</span>
            </p>
            <p data-hero="bio" class="mt-5 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground lg:text-lg lg:leading-relaxed">
                {resume.summary}
            </p>
            <div data-hero="actions" class="mt-7 flex flex-wrap gap-2 min-[21.875rem]:gap-3">
                <Button href={resolve('#projects')} size="lg" class="px-3 min-[21.875rem]:px-4 sm:px-6 font-semibold">
                    View Projects
                    <ArrowDown size={17} aria-hidden="true" />
                </Button>
                <Button href={resolve('#contact')} size="lg" variant="outline" class="px-3 min-[21.875rem]:px-4 sm:px-6 font-semibold">
                    <Mail size={17} aria-hidden="true" />
                    Contact Me
                </Button>
            </div>
        </div>

        <!-- AVATAR -->
        <div data-hero="portrait" class="relative grid aspect-square w-full overflow-hidden max-w-56 place-items-center justify-self-center text-primary sm:max-w-72 md:max-w-[28rem]">
            <svg
                class="hero-blob absolute h-full w-full"
                viewBox="0 0 480 480"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="portrait-blue" x1="0" y1="0" x2="0.85" y2="1">
                        <stop stop-color="currentColor" stop-opacity=".35" />
                        <stop offset=".55" stop-color="currentColor" />
                        <stop offset="1" stop-color="currentColor" stop-opacity=".85" />
                    </linearGradient>
                </defs>
                <path class="hero-shape" fill="url(#portrait-blue)"
                    d="M42 234C56 123 190 39 298 49C412 60 451 165 425 280C400 391 310 452 198 427C90 403 28 345 42 234Z" />
                <ellipse class="hero-contour" cx="240" cy="240" rx="214" ry="179"
                    fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.6" />
            </svg>
            <img
                class="hero-portrait relative aspect-square w-[68%] rounded-full bg-background object-cover p-1 sm:p-1.5"
                src={portrait}
                width="460"
                height="460"
                fetchpriority="high"
                alt="Kyle Hulvey"
            />
        </div>
    </section>

    <!-- SECTION: PROJECTS -->
    <section id="projects" class="scroll-mt-24" bind:this={sections[1]}>
        <h2 use:reveal class="mb-7 text-3xl font-semibold tracking-tight sm:mb-9 sm:text-4xl">
            Selected Projects
        </h2>
        <div class="grid gap-6 md:grid-cols-2 lg:gap-7">
            {#each projects as project, i}
                <div use:reveal={{ delay: (i % 2) * 140, mobileDelay: 0, offset: 35, duration: 750 }} class="min-w-0">
                    <ProjectBox {project} allProjects={projects} currentIndex={i} />
                </div>
            {/each}
        </div>
    </section>
    <!-- SECTION: ABOUT -->
    <section id="about" class="scroll-mt-24" bind:this={sections[2]}>
        <h2 use:reveal class="mb-7 text-3xl font-semibold tracking-tight sm:mb-9 sm:text-4xl">
            Top Skills
        </h2>
        <div class="grid grid-cols-3 max-xs:grid-cols-2 max-[12rem]:grid-cols-1 gap-3 sm:gap-5 md:grid-cols-6">
            {#each skills as skill, i}
                <SkillBox {skill} index={i} />
            {/each}
        </div>
    </section>

    <section id="experience" class="scroll-mt-24" bind:this={sections[3]}>
        <div use:reveal class="mb-9 flex flex-wrap items-center justify-between gap-4 sm:mb-12">
            <div>
                <h2 class="text-3xl font-semibold tracking-tight sm:text-4xl">Experience &amp; Education</h2>
                <p class="mt-2 text-muted-foreground">Selected highlights from my resume.</p>
            </div>
            <Button href={asset('generated-pdf/khulvey_resume.pdf')} target="_blank" rel="noopener noreferrer"
                variant="outline" size="lg" class="min-h-11 h-auto max-w-full whitespace-normal px-5 py-2 font-semibold">
                View Full Resume (PDF) <ArrowUpRight size={18} aria-hidden="true" />
            </Button>
        </div>
        <ol class="ml-1.5 border-l">
            {#each [...resume.employments].reverse() as job, i}
                <li use:reveal class="relative grid gap-3 pb-10 pl-6 sm:pl-9 md:grid-cols-[30%_1fr] md:gap-8 md:pb-12">
                    <span aria-hidden="true" class="absolute -left-[6.5px] top-2 size-3 rounded-full border-2 border-primary {i === 0 ? 'bg-primary ring-4 ring-primary/15' : 'bg-background'}"></span>
                    <div>
                        <h3 class="text-xl font-semibold tracking-tight">{job.location}</h3>
                        <p class="mt-1 text-sm font-medium text-muted-foreground">{job.dates}</p>
                    </div>
                    <div>
                        <h4 class="text-lg font-semibold tracking-tight">{job.title}</h4>
                        {#each job.bullets.slice(0, 2) as bullet}
                            <p class="mt-2 max-w-prose text-pretty leading-relaxed text-muted-foreground">
                                {#each formatInline(bullet) as segment}{#if segment.bold}<strong class="font-semibold text-foreground">{segment.text}</strong>{:else}{segment.text}{/if}{/each}
                            </p>
                        {/each}
                    </div>
                </li>
            {/each}
        </ol>
        {#each resume.educations as school}
            <div use:reveal class="relative ml-1.5 grid gap-2 pl-6 sm:pl-9 md:grid-cols-[30%_1fr] md:gap-8">
                <GraduationCap class="absolute -left-3 top-0.5 bg-background text-primary" size={24} aria-hidden="true" />
                <h3 class="text-xl font-semibold tracking-tight">{school.location}</h3>
                <p class="text-lg font-semibold tracking-tight">{school.title}</p>
            </div>
        {/each}
    </section>

    <!-- SECTION: CONTACT -->
    <section id="contact" class="relative isolate overflow-hidden max-xs:px-2 scroll-mt-24 rounded-2xl border border-primary/15 bg-primary/5 px-4 py-12 text-center sm:py-16" bind:this={sections[4]}>
        <svg class="contact-waves pointer-events-none absolute inset-0 -z-10 hidden h-full w-full text-primary dark:block"
            viewBox="0 0 1088 380" preserveAspectRatio="none" aria-hidden="true">
            {#each Array(13) as _, i}
                <path fill="none" vector-effect="non-scaling-stroke" stroke="currentColor" stroke-opacity={0.38 - i * 0.024}
                    d={`M-30 ${92 + i * 17} C165 ${112 + i * 16} 105 ${345 + i * 10} ${363 - i * 14} 411
                        M1118 ${288 - i * 17} C923 ${268 - i * 16} 983 ${35 - i * 10} ${725 + i * 14} -31`} />
            {/each}
        </svg>
        <div use:reveal={{ duration: 700 }}>
            <h2 class="text-3xl font-semibold tracking-tight sm:text-4xl">Let’s Connect</h2>
            <p class="mx-auto mt-4 max-w-sm text-base leading-relaxed text-foreground/75 dark:text-foreground/80">
                I’m open to new opportunities. Send me a message or find me on LinkedIn.
            </p>
            <div class="relative mt-7 flex max-xs:flex-wrap items-center justify-center gap-2">
                <a
                    href="mailto:{siteConfig.authorEmail}"
                    class="motion-button inline-flex xs:shrink-0 max-xs:max-w-full max-xs:py-1 max-[14rem]:px-1 min-h-11 items-center gap-2 rounded-lg bg-primary px-3 font-semibold text-white shadow-sm sm:px-5"
                >
                    <Mail size={17} class="max-[14rem]:hidden" aria-hidden="true" />
                    <span class="xs:whitespace-nowrap">{emailName}<wbr />@{emailDomain}</span>
                </a>
                <button
                    type="button"
                    aria-label="Copy email address"
                    title="Copy email address"
                    class="motion-button grid size-11 shrink-0 place-items-center rounded-lg border bg-background hover:text-primary-emphasis dark:border-white/20 dark:bg-white/5 dark:hover:bg-white/10"
                    on:click={copyEmail}
                >
                    {#if copyStatus === 'Email copied'}
                        <Check size={18} aria-hidden="true" />
                    {:else}
                        <Copy size={18} aria-hidden="true" />
                    {/if}
                </button>
                <span role="status" class="absolute top-full mt-1.5 text-xs text-foreground max-xs:static max-xs:w-full max-xs:empty:hidden">{copyStatus}</span>
            </div>
            <div class="mt-6 flex flex-wrap justify-center gap-5">
                <a href={siteConfig.links.github} target="_blank" rel="noopener noreferrer"
                    class="inline-flex min-h-11 items-center gap-2 font-medium transition-colors hover:text-primary-emphasis">
                    <Icon icon="mdi:github" class="size-5" /> GitHub
                </a>
                <a href={siteConfig.links.linkedin} target="_blank" rel="noopener noreferrer"
                    class="inline-flex min-h-11 items-center gap-2 font-medium transition-colors hover:text-primary-emphasis">
                    <Icon icon="mdi:linkedin" class="size-5" /> LinkedIn
                </a>
            </div>
        </div>
    </section>
</main>

<!-- SEO -->
<svelte:head>
    <link rel="preload" href={portrait} as="image" fetchpriority="high" />
	<title>Kyle Hulvey Portfolio - Full Stack Software Developer</title>
    <meta name="description" content={siteConfig.description} />
    <meta name="keywords" content={siteConfig.keywords} />
    <meta name="author" content={siteConfig.author} />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href={siteConfig.url} />
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content={siteConfig.ogType} />
    <meta property="og:site_name" content="Kyle Hulvey Portfolio" />
    <meta property="og:title" content="Kyle Hulvey Portfolio - Full Stack Software Developer" />
    <meta property="og:description" content={siteConfig.description} />
    <meta property="og:image" content={siteConfig.ogImage} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:alt" content={siteConfig.ogImageAlt} />
    <meta property="og:url" content={siteConfig.url} />
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Kyle Hulvey Portfolio - Full Stack Software Developer" />
    <meta name="twitter:description" content={siteConfig.description} />
    <meta name="twitter:image" content={siteConfig.ogImage} />
    <meta name="twitter:image:alt" content={siteConfig.ogImageAlt} />
    
    <!-- Google Verification -->
    <meta name="google-site-verification" content="cMFpjogRB9Y74Ix6vl2zI0CooVAaLEnNVAm-yQubQEc" />
    
    <!-- Structured Data (JSON-LD) -->
    {@html `<script type="application/ld+json">
    [
        {
            "@context": "https://schema.org",
            "@type": "Person",
            "name": "${siteConfig.name}",
            "url": "${siteConfig.url}",
            "image": "${siteConfig.portraitUrl}",
            "jobTitle": "Full Stack Software Developer",
            "email": "${siteConfig.authorEmail}",
            "sameAs": [
                "${siteConfig.authorLinkedIn}",
                "${siteConfig.authorGitHub}"
            ],
            "description": "${siteConfig.description.replace(/"/g, '\\"').replace(/\n/g, ' ').trim()}",
            "knowsAbout": [
                "TypeScript",
                "React",
                "Next.js",
                "SvelteKit",
                "Full Stack Development",
                "Software Engineering",
                "Web Development"
            ],
            "hasOccupation": {
                "@type": "Occupation",
                "name": "Full Stack Software Developer",
                "occupationLocation": {
                    "@type": "Country",
                    "name": "United States"
                }
            }
        },
        {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "Kyle Hulvey Portfolio",
            "url": "${siteConfig.url}",
            "description": "${siteConfig.description.replace(/"/g, '\\"').replace(/\n/g, ' ').trim()}",
            "author": {
                "@type": "Person",
                "name": "${siteConfig.name}"
            },
            "inLanguage": "en-US"
        }
    ]
    </script>`}
</svelte:head>

<style>
    :global(.dark) #contact {
        border-color: hsl(var(--primary) / 0.28);
        background:
            radial-gradient(ellipse 55% 115% at 0% 100%, hsl(var(--primary) / 0.22), transparent 80%),
            radial-gradient(ellipse 55% 115% at 100% 0%, hsl(var(--primary) / 0.2), transparent 80%),
            hsl(218 36% 13%);
    }

    @media (max-width: 640px) {
        .contact-waves {
            mask-image: linear-gradient(35deg, black, transparent 33% 67%, black);
        }
    }
</style>
