<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import {
		loadGoogleTranslateScript,
		protectMaterialIcons,
		readStoredLang,
		restoreBrandNameInDocument,
		siteLang
	} from '$lib/utils/translate';
	import { buildWaUrl } from '$lib/utils/whatsapp';
	import type { Snippet } from 'svelte';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();

	let nowMs = $state(Date.now());

	$effect(() => {
		if (!data.isCountdownMode) return;
		const timer = setInterval(() => {
			nowMs = Date.now();
		}, 1000);
		return () => clearInterval(timer);
	});

	onMount(() => {
		if (!data.isPublicRoute) return;
		const stored = readStoredLang();
		siteLang.set(stored);
		if (stored === 'en') {
			loadGoogleTranslateScript();
			setTimeout(restoreBrandNameInDocument, 300);
			setTimeout(restoreBrandNameInDocument, 900);
		}

		const observer = new MutationObserver(() => {
			if (readStoredLang() === 'en') {
				protectMaterialIcons(document.body);
				restoreBrandNameInDocument();
			}
		});
		observer.observe(document.documentElement, {
			childList: true,
			subtree: true,
			characterData: true
		});

		return () => observer.disconnect();
	});

	let gaInitScript = $derived(
		data.gaMeasurementId
			? `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(data.gaMeasurementId)},{send_page_view:false});<\/script>`
			: ''
	);

	afterNavigate(({ from, to }) => {
		if (typeof window === 'undefined' || !to) return;

		if (data.isPublicRoute && from && from.url.pathname !== to.url.pathname && readStoredLang() === 'en') {
			window.location.reload();
			return;
		}

		if (!data.gaMeasurementId) return;
		const win = window as unknown as {
			gtag?: (cmd: string, target: string, params?: Record<string, unknown>) => void;
		};
		if (typeof win.gtag === 'function') {
			win.gtag('event', 'page_view', {
				page_path: to.url.pathname + to.url.search,
				page_location: to.url.href,
				page_title: typeof document !== 'undefined' ? document.title : ''
			});
		}
	});

	let targetMs = $derived(new Date(data.launchAt).getTime());
	let diffMs = $derived(Math.max(0, targetMs - nowMs));

	let days = $derived(Math.floor(diffMs / (1000 * 60 * 60 * 24)));
	let hours = $derived(Math.floor((diffMs / (1000 * 60 * 60)) % 24));
	let minutes = $derived(Math.floor((diffMs / (1000 * 60)) % 60));
	let seconds = $derived(Math.floor((diffMs / 1000) % 60));

	const pad = (n: number) => String(n).padStart(2, '0');
</script>

<svelte:head>
	{#if data.isCountdownMode}
		<title>Segera Hadir — Klinik Tumbuh Kembang Harapanku</title>
	{/if}
	{#if data.gaMeasurementId}
		<script
			async
			src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(data.gaMeasurementId)}`}
		></script>
		{@html gaInitScript}
	{/if}
</svelte:head>

{#if data.isCountdownMode}
	<main class="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#F4F8F5] via-[#FAFBF8] to-[#F2F6F3] px-4 py-12 text-slate-900">
		<div class="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[#145334]/15 bg-white p-8 text-center shadow-xl sm:p-12">
			<div class="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-[#145334] via-[#D4A843] to-[#145334]"></div>

			<img src="/assets/images/logo.png" alt="Harapanku" class="mx-auto h-28 w-auto sm:h-36" />

			<span class="mt-6 inline-flex items-center gap-2 rounded-full border border-[#D4A843]/40 bg-[#FAF5E8] px-4 py-1 font-subheading text-xs font-bold text-[#9A6F18]">
				<span class="h-2 w-2 animate-pulse rounded-full bg-[#D4A843]"></span>
				Persiapan Peluncuran Resmi
			</span>

			<h1 class="mt-5 font-heading text-2xl font-extrabold text-[#145334] sm:text-4xl">
				Platform Harapanku Segera Hadir
			</h1>
			<p class="mx-auto mt-3 max-w-lg font-body text-sm leading-relaxed text-slate-600 sm:text-base">
				Sistem terpadu Klinik Tumbuh Kembang Anak &amp; Skrining Mandiri sedang kami siapkan dan
				akan resmi dibuka pada <strong class="text-[#B4821E]">30 November 2026, pukul 00:00 WITA</strong>.
			</p>

			<!-- Live Countdown -->
			<div class="mt-8 grid grid-cols-4 gap-3 sm:gap-4">
				<div class="rounded-2xl border border-[#145334]/15 bg-[#F6FAF7] p-4">
					<p class="font-heading text-2xl font-extrabold text-[#145334] sm:text-4xl">{pad(days)}</p>
					<p class="mt-1 font-subheading text-[11px] font-bold tracking-wider text-[#9A6F18] uppercase">Hari</p>
				</div>
				<div class="rounded-2xl border border-[#145334]/15 bg-[#F6FAF7] p-4">
					<p class="font-heading text-2xl font-extrabold text-[#145334] sm:text-4xl">{pad(hours)}</p>
					<p class="mt-1 font-subheading text-[11px] font-bold tracking-wider text-[#9A6F18] uppercase">Jam</p>
				</div>
				<div class="rounded-2xl border border-[#145334]/15 bg-[#F6FAF7] p-4">
					<p class="font-heading text-2xl font-extrabold text-[#145334] sm:text-4xl">{pad(minutes)}</p>
					<p class="mt-1 font-subheading text-[11px] font-bold tracking-wider text-[#9A6F18] uppercase">Menit</p>
				</div>
				<div class="rounded-2xl border border-[#D4A843]/35 bg-[#FDF9EE] p-4">
					<p class="font-heading text-2xl font-extrabold text-[#B4821E] sm:text-4xl">{pad(seconds)}</p>
					<p class="mt-1 font-subheading text-[11px] font-bold tracking-wider text-[#145334] uppercase">Detik</p>
				</div>
			</div>

			<div class="mt-8 border-t border-slate-100 pt-6">
				<p class="text-xs text-slate-500">
					Butuh konsultasi atau informasi jadwal klinik di Balikpapan?
				</p>
				<a
					href={buildWaUrl(
						data.clinicWaNumber,
						'Halo Klinik Harapanku, saya ingin tanya informasi layanan'
					)}
					target="_blank"
					rel="noopener"
					class="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#145334] px-6 py-3 font-subheading text-sm font-bold text-white shadow-sm transition hover:bg-[#0F3F27]"
				>
					<span class="material-symbols-outlined text-[18px] text-[#E5C158]">chat</span>
					<span>Hubungi Care Coordinator via WhatsApp</span>
				</a>
			</div>
		</div>
	</main>
{:else}
	{@render children()}
{/if}

{#if data.isPublicRoute}
	<div id="google_translate_element" class="hidden" aria-hidden="true"></div>
{/if}
