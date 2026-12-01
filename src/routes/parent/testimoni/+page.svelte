<script lang="ts">
	import { enhance } from '$app/forms';
	import DashboardShell, { type NavItem } from '$lib/components/DashboardShell.svelte';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let selectedRating = $state(5);

	const navItems: NavItem[] = [
		{
			label: 'Ringkasan Progres',
			icon: 'dashboard',
			href: '/parent'
		},
		{
			label: 'Daily Therapy Log',
			icon: 'clinical_notes',
			href: '/parent'
		},
		{
			label: 'Target Bulan Ini',
			icon: 'checklist',
			href: '/parent'
		},
		{
			label: 'Testimoni',
			icon: 'rate_review',
			href: '/parent/testimoni',
			active: true
		},
		{
			label: 'Skrining Mandiri',
			icon: 'psychology',
			href: '/skrining'
		}
	];

	function formatShortDate(iso: string) {
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) return iso;
		return new Intl.DateTimeFormat('id-ID', {
			day: '2-digit',
			month: 'short',
			year: 'numeric'
		}).format(d);
	}
</script>

<svelte:head>
	<title>Testimoni Orang Tua — Parent Dashboard Harapanku</title>
</svelte:head>

<DashboardShell
	title="Testimoni Orang Tua"
	subtitle="Bagikan cerita perkembangan buah hati selama mengikuti terapi di Klinik Harapanku"
	roleLabel="Orang Tua (Parent)"
	userName={data.user?.fullName ?? 'Orang Tua'}
	{navItems}
>
	{#if form?.error}
		<div class="mb-4 rounded-xl border border-blue-300 bg-white p-3.5 text-xs font-bold text-blue-900">
			{form.error}
		</div>
	{/if}
	{#if form?.successMsg}
		<div class="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs font-bold text-blue-800">
			{form.successMsg}
		</div>
	{/if}

	<div class="grid gap-6 lg:grid-cols-12">
		<!-- Form Tambah Testimoni -->
		<section class="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs lg:col-span-5">
			<div class="border-b border-blue-50 pb-4">
				<h2 class="font-heading text-base font-bold text-slate-900">Tulis Testimoni Baru</h2>
				<p class="mt-0.5 text-xs text-slate-500">
					Cerita Ayah &amp; Bunda membantu orang tua lain mengenal layanan Harapanku
				</p>
			</div>

			<form
				method="POST"
				action="?/create"
				use:enhance={() => {
					return async ({ result, update }) => {
						await update();
						if (result.type === 'success') {
							selectedRating = 5;
						}
					};
				}}
				class="mt-4 space-y-4"
			>
				<div>
					<label for="pt-parent" class="mb-1 block text-xs font-bold text-slate-700">Nama Orang Tua *</label>
					<input
						id="pt-parent"
						name="parentName"
						value={data.defaultParentName}
						required
						placeholder="mis. Bunda Rina"
						class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600"
					/>
				</div>

				<div>
					<label for="pt-child" class="mb-1 block text-xs font-bold text-slate-700">Keterangan Anak *</label>
					<input
						id="pt-child"
						name="childInfo"
						value={data.defaultChildInfo}
						required
						placeholder="mis. Orang Tua Ananda K. (3,5 Tahun)"
						class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600"
					/>
				</div>

				<div>
					<label for="pt-program" class="mb-1 block text-xs font-bold text-slate-700">Program Terapi</label>
					<input
						id="pt-program"
						name="programLabel"
						value={data.defaultProgramLabel}
						placeholder="mis. Terapi Wicara & Okupasi"
						class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600"
					/>
				</div>

				<div>
					<span class="mb-1.5 block text-xs font-bold text-slate-700">Penilaian Layanan</span>
					<input type="hidden" name="rating" value={selectedRating} />
					<div class="flex items-center gap-1.5">
						{#each [1, 2, 3, 4, 5] as star}
							<button
								type="button"
								onclick={() => (selectedRating = star)}
								aria-label={`Pilih ${star} bintang`}
								class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition {star <=
								selectedRating
									? 'border-blue-600 bg-blue-50 text-blue-600'
									: 'border-blue-100 bg-white text-slate-300 hover:text-blue-400'}"
							>
								<span class="material-symbols-outlined icon-fill text-[20px]">star</span>
							</button>
						{/each}
						<span class="ml-2 text-xs font-bold text-blue-700">{selectedRating} / 5</span>
					</div>
				</div>

				<div>
					<label for="pt-quote" class="mb-1 block text-xs font-bold text-slate-700">Cerita &amp; Testimoni Anda *</label>
					<textarea
						id="pt-quote"
						name="quote"
						required
						rows="4"
						placeholder="Ceritakan pengalaman dan perkembangan buah hati selama terapi di Harapanku..."
						class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600"
					></textarea>
				</div>

				<button
					type="submit"
					class="w-full cursor-pointer rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
				>
					Kirim Testimoni
				</button>
			</form>
		</section>

		<!-- Daftar Testimoni Saya -->
		<section class="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs lg:col-span-7">
			<div class="border-b border-blue-50 pb-4">
				<h2 class="font-heading text-base font-bold text-slate-900">
					Riwayat Testimoni Saya ({data.testimonials.length})
				</h2>
				<p class="mt-0.5 text-xs text-slate-500">
					Daftar testimoni yang pernah Anda kirimkan
				</p>
			</div>

			{#if data.testimonials.length === 0}
				<div class="mt-6 rounded-2xl border border-blue-100 bg-[#F8FBFF] p-8 text-center">
					<span class="material-symbols-outlined text-[36px] text-blue-600">rate_review</span>
					<p class="mt-2 text-sm font-bold text-slate-800">Belum ada testimoni yang dikirim</p>
					<p class="mt-1 text-xs text-slate-500">
						Gunakan formulir di sebelah kiri untuk membagikan pengalaman Anda bersama Klinik Harapanku.
					</p>
				</div>
			{:else}
				<div class="mt-4 overflow-x-auto rounded-xl border border-blue-100">
					<table class="w-full min-w-[520px] text-left text-xs">
						<thead class="bg-[#F4F8FF] text-[11px] font-bold tracking-wider text-blue-900 uppercase">
							<tr>
								<th class="px-4 py-3">Tanggal</th>
								<th class="px-4 py-3">Program</th>
								<th class="px-4 py-3">Rating</th>
								<th class="px-4 py-3">Testimoni</th>
								<th class="px-4 py-3">Status</th>
								<th class="px-4 py-3 text-right">Aksi</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-blue-50 bg-white">
							{#each data.testimonials as row (row.id)}
								<tr class="hover:bg-[#F8FBFF]">
									<td class="px-4 py-3 whitespace-nowrap text-slate-500">
										{formatShortDate(row.createdAt)}
									</td>
									<td class="px-4 py-3">
										<span class="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
											{row.programLabel}
										</span>
									</td>
									<td class="px-4 py-3 whitespace-nowrap font-bold text-blue-700">
										{row.rating} / 5 ★
									</td>
									<td class="max-w-xs px-4 py-3 text-slate-700">
										<p class="line-clamp-3">{row.quote}</p>
									</td>
									<td class="px-4 py-3">
										<span
											class="rounded-full px-2.5 py-0.5 text-[10px] font-bold {row.isPublished
												? 'bg-blue-600 text-white'
												: 'border border-blue-200 bg-[#F4F8FF] text-slate-600'}"
										>
											{row.isPublished ? 'Tampil' : 'Disembunyikan'}
										</span>
									</td>
									<td class="px-4 py-3 text-right">
										<form method="POST" action="?/deleteOwn" use:enhance>
											<input type="hidden" name="id" value={row.id} />
											<button
												type="submit"
												class="cursor-pointer rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-900"
											>
												Hapus
											</button>
										</form>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>
	</div>
</DashboardShell>
