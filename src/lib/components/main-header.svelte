<script lang="ts">
	import ModalOrDrawer from '#lib/components/modal-or-drawer.svelte';
	import { Badge } from '#lib/components/ui/badge';
	import { Button } from '#lib/components/ui/button';
	import * as Select from '#lib/components/ui/select';
	import { Tabs, TabsList, TabsTrigger } from '#lib/components/ui/tabs';
	import ThemeToggle from './theme-toggle.svelte';
	import { shellStore } from '#lib/shell.svelte';
	import { getVariantFields, getVariantInfo, getVariantNumbers, labs } from '#lib/labs';

	let assignmentOpen = $state(false);

	// One width for the assignment button and the variant combobox at every
	// breakpoint; sharing the class prevents the two controls from drifting.
	const controlWidthClass = "w-full min-[320px]:w-32";

	// Variant selection lives in the shared shell store so lab views can read
	// the same value the header displays (keyed per lab, validated on switch).
	const variant = $derived(String(shellStore.selectedVariant));
	const lab = $derived(labs.find((l) => String(l.number) === shellStore.activeLab) ?? labs[0]);
	const variantNumbers = $derived(getVariantNumbers(lab));
	const variantInfo = $derived(getVariantInfo(lab, Number(variant)));
	const variantFields = $derived(getVariantFields(variantInfo));
</script>

{#snippet assignmentButton(visibilityClass: string)}
	<Button
		size="sm"
		class="{visibilityClass} {controlWidthClass}"
		onclick={() => (assignmentOpen = true)}
	>
		Задание
	</Button>
{/snippet}

<header class="sticky top-0 z-10 border-b border-foreground/10 bg-background">
	<div class="mx-auto flex w-full max-w-4xl flex-col gap-2 px-4 py-3 sm:px-6">
		<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:justify-start">
			<h1 class="min-w-0 text-xl font-semibold tracking-tight sm:flex-1 sm:text-2xl">
				<span class="sm:hidden">РСОИ</span>
				<span class="hidden sm:inline">Распределённые системы обработки информации</span>
			</h1>
			{@render assignmentButton('sm:hidden')}
			<ThemeToggle />
		</div>
		<div
			class="flex flex-col items-stretch gap-2 min-[320px]:flex-row min-[320px]:flex-wrap min-[320px]:items-center min-[320px]:justify-between min-[320px]:gap-x-3 min-[320px]:gap-y-2"
		>
			{@render assignmentButton('hidden sm:inline-flex')}
			<Tabs class="w-full min-[320px]:w-auto" bind:value={shellStore.activeLab}>
				<TabsList class="w-full min-[320px]:w-auto">
					{#each labs as item (item.number)}
						<TabsTrigger value={String(item.number)}>
							{#if shellStore.activeLab === String(item.number)}
								<span class="sm:hidden">ЛР {item.number}</span>
								<span class="hidden sm:inline">Лабораторная работа {item.number}</span>
							{:else}
								{item.number}
							{/if}
						</TabsTrigger>
					{/each}
				</TabsList>
			</Tabs>
			<Select.Root
				type="single"
				value={variant}
				onValueChange={(value: string) => shellStore.selectVariant(Number(value))}
			>
				<Select.Trigger class={controlWidthClass}>Вариант {variant}</Select.Trigger>
				<Select.Content>
					<Select.Group>
						{#each variantNumbers as n (n)}
							<Select.Item value={String(n)} label="Вариант {n}" />
						{/each}
					</Select.Group>
				</Select.Content>
			</Select.Root>
		</div>
	</div>

	<ModalOrDrawer
		bind:open={assignmentOpen}
		title={lab.title}
	>
		{#snippet badges()}
		<Badge variant="secondary">Лабораторная работа {lab.number}</Badge>
			<Badge variant="secondary">Вариант {variant}</Badge>
			{#each variantFields as [key, value] (key)}
				<Badge variant="secondary">{key}: {String(value)}</Badge>
			{/each}
		{/snippet}
		<p class="text-sm leading-relaxed whitespace-pre-wrap">{lab.task}</p>
	</ModalOrDrawer>
</header>
