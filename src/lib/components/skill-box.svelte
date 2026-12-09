<script lang="ts">
    import Icon from '$lib/icons';
    import { reveal } from '$lib/reveal';

    export let skill: { name: string; icon: string };
    export let index = 0;
</script>

<div use:reveal={{ delay: index * 120, mobileDelay: (index % 3) * 120, offset: 35, scale: 0.92 }}>
    <div class="flex flex-col items-center gap-3 rounded-xl border bg-card py-5 transition-colors hover:border-primary/50 sm:py-6">
        <div class="grid size-10 place-items-center text-primary" aria-hidden="true">
            <Icon icon={skill.icon} class="max-w-14 text-4xl" />
        </div>
        <strong class="text-sm font-semibold">{skill.name}</strong>
    </div>
</div>
