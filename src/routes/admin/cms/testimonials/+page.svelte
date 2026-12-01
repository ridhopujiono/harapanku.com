<script lang="ts">
	import { enhance } from '$app/forms';
	import DashboardShell from '$lib/components/DashboardShell.svelte';
	import { getAdminNavItems } from '$lib/components/admin-nav';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	const navItems = getAdminNavItems('/admin/cms/testimonials');

	let showCreateForm = $state(false);
	let editingId = $state<number | null>(null);
	let editingItem = $derived(data.testimonials.find((t) => t.id === editingId) ?? null);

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
	<title>CMS Testimoni — Admin Harapanku</title>
</svelte:head>

<DashboardShell
	title="CMS: Testimoni Orang Tua"
	subtitle="Kelola judul section serta daftar testimoni dari orang tua maupun input admin"
	roleLabel="Admin • Care Coordinator"
	userName={data.user?.fullName ?? 'Admin Klinik'}
	{navItems}
>
	{#if form?.error}
		<div class="mb-4 rounded-xl border border-blue-300 bg-white p-3 text-xs font-bold text-blue-900">
			{form.error}
		</div>
	{/if}
	{#if form?.successMsg}
		<div class="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs font-bold text-blue-800">
			{form.successMsg}
		</div>
	{/if}

	<!-- Header Section Testimoni -->
	<section class="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs">
		<h2 class="font-heading text-base font-bold text-slate-900">Header Section Testimoni</h2>
		<p class="mt-0.5 text-xs text-slate-500">Judul dan subjudul yang tampil di atas slider testimoni landing page</p>
		<form method="POST" action="?/saveHeader" use:enhance class="mt-4 grid gap-3 sm:grid-cols-2">
			<div>
				<label for="t-badge" class="mb-1 block text-xs font-bold text-slate-700">Badge</label>
				<input id="t-badge" name="badge" value={data.header.badge} class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm" />
			</div>
			<div>
				<label for="t-title" class="mb-1 block text-xs font-bold text-slate-700">Judul Section</label>
				<input id="t-title" name="title" value={data.header.title} class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm" />
			</div>
			<div class="sm:col-span-2">
				<label for="t-sub" class="mb-1 block text-xs font-bold text-slate-700">Subjudul</label>
				<input id="t-sub" name="subtitle" value={data.header.subtitle} class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm" />
			</div>
			<div class="sm:col-span-2">
				<button type="submit" class="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-blue-700">
					Simpan Header Testimoni
				</button>
			</div>
		</form>
	</section>

	<!-- Tabel CRUD Testimoni -->
	<section class="mt-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-xs">
		<div class="flex flex-wrap items-center justify-between gap-3 border-b border-blue-50 pb-4">
			<div>
				<h2 class="font-heading text-base font-bold text-slate-900">
					Daftar Testimoni ({data.testimonials.length})
				</h2>
				<p class="text-xs text-slate-500">
					Termasuk testimoni yang dikirim langsung oleh orang tua dari Parent Dashboard
				</p>
			</div>
			<button
				type="button"
				onclick={() => {
					editingId = null;
					showCreateForm = !showCreateForm;
				}}
				class="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
			>
				{showCreateForm ? 'Tutup Form Tambah' : '+ Tambah Testimoni'}
			</button>
		</div>

		{#if showCreateForm}
			<form
				method="POST"
				action="?/saveTestimonial"
				use:enhance={() => {
					return async ({ result, update }) => {
						await update();
						if (result.type === 'success') {
							showCreateForm = false;
						}
					};
				}}
				class="mt-4 space-y-3 rounded-2xl border border-blue-200 bg-[#F8FBFF] p-5"
			>
				<h3 class="text-sm font-bold text-blue-900">Tambah Testimoni Baru</h3>
				<div class="grid gap-3 sm:grid-cols-4">
					<div>
						<label for="new-parent" class="mb-1 block text-xs font-bold text-slate-700">Nama Orang Tua *</label>
						<input id="new-parent" name="parentName" required placeholder="mis. Bunda Rina Wijaya" class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs" />
					</div>
					<div>
						<label for="new-child" class="mb-1 block text-xs font-bold text-slate-700">Keterangan Anak *</label>
						<input id="new-child" name="childInfo" required placeholder="mis. Orang Tua Ananda K. (3,5 Tahun)" class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs" />
					</div>
					<div>
						<label for="new-program" class="mb-1 block text-xs font-bold text-slate-700">Program Terapi</label>
						<input id="new-program" name="programLabel" placeholder="mis. Terapi Wicara & Okupasi" class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs" />
					</div>
					<div>
						<label for="new-rating" class="mb-1 block text-xs font-bold text-slate-700">Rating (1–5)</label>
						<select id="new-rating" name="rating" class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs">
							<option value="5" selected>5 Bintang</option>
							<option value="4">4 Bintang</option>
							<option value="3">3 Bintang</option>
							<option value="2">2 Bintang</option>
							<option value="1">1 Bintang</option>
						</select>
					</div>
				</div>
				<div>
					<label for="new-quote" class="mb-1 block text-xs font-bold text-slate-700">Isi Testimoni *</label>
					<textarea id="new-quote" name="quote" required rows="3" placeholder="Tuliskan pengalaman orang tua selama terapi di Harapanku..." class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs"></textarea>
				</div>
				<div class="flex flex-wrap items-center justify-between gap-3">
					<label class="flex items-center gap-2 text-xs font-semibold text-slate-700">
						<input type="checkbox" name="isPublished" checked class="accent-blue-600" />
						<span>Tampilkan di Landing Page</span>
					</label>
					<div class="flex gap-2">
						<button type="submit" class="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700">
							Simpan Testimoni
						</button>
						<button type="button" onclick={() => (showCreateForm = false)} class="cursor-pointer rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-blue-50">
							Batal
						</button>
					</div>
				</div>
			</form>
		{/if}

		{#if editingItem}
			<form
				method="POST"
				action="?/saveTestimonial"
				use:enhance={() => {
					return async ({ result, update }) => {
						await update();
						if (result.type === 'success') {
							editingId = null;
						}
					};
				}}
				class="mt-4 space-y-3 rounded-2xl border border-blue-300 bg-[#F4F8FF] p-5"
			>
				<input type="hidden" name="id" value={editingItem.id} />
				<div class="flex items-center justify-between">
					<h3 class="text-sm font-bold text-blue-900">Edit Testimoni #{editingItem.id}</h3>
					<button type="button" onclick={() => (editingId = null)} class="cursor-pointer text-xs font-bold text-blue-700 hover:underline">
						Tutup
					</button>
				</div>
				<div class="grid gap-3 sm:grid-cols-4">
					<div>
						<label for="edit-parent" class="mb-1 block text-xs font-bold text-slate-700">Nama Orang Tua *</label>
						<input id="edit-parent" name="parentName" value={editingItem.parentName} required class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs" />
					</div>
					<div>
						<label for="edit-child" class="mb-1 block text-xs font-bold text-slate-700">Keterangan Anak *</label>
						<input id="edit-child" name="childInfo" value={editingItem.childInfo} required class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs" />
					</div>
					<div>
						<label for="edit-program" class="mb-1 block text-xs font-bold text-slate-700">Program Terapi</label>
						<input id="edit-program" name="programLabel" value={editingItem.programLabel} class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs" />
					</div>
					<div>
						<label for="edit-rating" class="mb-1 block text-xs font-bold text-slate-700">Rating (1–5)</label>
						<select id="edit-rating" name="rating" value={String(editingItem.rating)} class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs">
							<option value="5">5 Bintang</option>
							<option value="4">4 Bintang</option>
							<option value="3">3 Bintang</option>
							<option value="2">2 Bintang</option>
							<option value="1">1 Bintang</option>
						</select>
					</div>
				</div>
				<div>
					<label for="edit-quote" class="mb-1 block text-xs font-bold text-slate-700">Isi Testimoni *</label>
					<textarea id="edit-quote" name="quote" required rows="3" class="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs">{editingItem.quote}</textarea>
				</div>
				<div class="flex flex-wrap items-center justify-between gap-3">
					<label class="flex items-center gap-2 text-xs font-semibold text-slate-700">
						<input type="checkbox" name="isPublished" checked={editingItem.isPublished} class="accent-blue-600" />
						<span>Tampilkan di Landing Page</span>
					</label>
					<div class="flex gap-2">
						<button type="submit" class="cursor-pointer rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700">
							Simpan Perubahan
						</button>
						<button type="button" onclick={() => (editingId = null)} class="cursor-pointer rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-blue-50">
							Batal
						</button>
					</div>
				</div>
			</form>
		{/if}

		<!-- Tabel Daftar Testimoni -->
		<div class="mt-5 overflow-x-auto rounded-xl border border-blue-100">
			<table class="w-full min-w-[760px] text-left text-xs">
				<thead class="bg-[#F4F8FF] font-subheading text-[11px] font-bold tracking-wider text-blue-900 uppercase">
					<tr>
						<th class="px-4 py-3">No</th>
						<th class="px-4 py-3">Orang Tua &amp; Anak</th>
						<th class="px-4 py-3">Program</th>
						<th class="px-4 py-3">Rating</th>
						<th class="px-4 py-3">Isi Testimoni</th>
						<th class="px-4 py-3">Sumber / Status</th>
						<th class="px-4 py-3 text-right">Aksi</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-blue-50 bg-white">
					{#each data.testimonials as row, idx (row.id)}
						<tr class="transition hover:bg-[#F8FBFF]">
							<td class="px-4 py-3 font-semibold text-slate-500">{idx + 1}</td>
							<td class="px-4 py-3">
								<p class="font-bold text-slate-900">{row.parentName}</p>
								<p class="text-[11px] text-slate-500">{row.childInfo}</p>
								<p class="mt-0.5 text-[10px] text-slate-400">{formatShortDate(row.createdAt)}</p>
							</td>
							<td class="px-4 py-3">
								<span class="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
									{row.programLabel}
								</span>
							</td>
							<td class="px-4 py-3 whitespace-nowrap font-bold text-blue-700">
								{row.rating} / 5 ★
							</td>
							<td class="max-w-xs px-4 py-3">
								<p class="line-clamp-3 text-slate-600">{row.quote}</p>
							</td>
							<td class="px-4 py-3">
								<div class="flex flex-col gap-1">
									<span class="inline-block w-fit rounded-full border border-blue-200 bg-white px-2 py-0.5 text-[10px] font-bold text-blue-700">
										{row.parentUserId ? 'Portal Ortu' : 'Input Admin'}
									</span>
									<span
										class="inline-block w-fit rounded-full px-2 py-0.5 text-[10px] font-bold {row.isPublished
											? 'bg-blue-600 text-white'
											: 'border border-blue-200 bg-[#F4F8FF] text-slate-600'}"
									>
										{row.isPublished ? 'Published' : 'Disembunyikan'}
									</span>
								</div>
							</td>
							<td class="px-4 py-3 text-right">
								<div class="inline-flex items-center gap-1.5">
									<button
										type="button"
										onclick={() => {
											showCreateForm = false;
											editingId = editingId === row.id ? null : row.id;
										}}
										class="cursor-pointer rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100"
									>
										Edit
									</button>
									<form method="POST" action="?/deleteTestimonial" use:enhance>
										<input type="hidden" name="id" value={row.id} />
										<button
											type="submit"
											class="cursor-pointer rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-900"
										>
											Hapus
										</button>
									</form>
								</div>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="7" class="px-4 py-8 text-center text-xs text-slate-500">
								Belum ada testimoni yang tersimpan.
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</DashboardShell>
