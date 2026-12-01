import { fail } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { testimonials } from '$lib/server/schema';
import { loadLandingCms, saveCmsSection } from '$lib/server/cms';
import { ensureTestimonialsTable, loadAllTestimonials } from '$lib/server/testimonials';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const [cms, items] = await Promise.all([loadLandingCms(), loadAllTestimonials()]);
	return {
		user: locals.user,
		header: {
			badge: cms.testimonials.badge,
			title: cms.testimonials.title,
			subtitle: cms.testimonials.subtitle
		},
		testimonials: items
	};
};

export const actions: Actions = {
	saveHeader: async ({ request }) => {
		const fd = await request.formData();
		const badge = String(fd.get('badge') ?? '').trim();
		const title = String(fd.get('title') ?? '').trim();
		const subtitle = String(fd.get('subtitle') ?? '').trim();
		const cms = await loadLandingCms();

		await saveCmsSection('testimonials', {
			badge,
			title,
			subtitle,
			items: cms.testimonials.items
		});
		return { successMsg: 'Header section Testimoni berhasil disimpan.' };
	},

	saveTestimonial: async ({ request }) => {
		const fd = await request.formData();
		const idRaw = String(fd.get('id') ?? '').trim();
		const parentName = String(fd.get('parentName') ?? '').trim();
		const childInfo = String(fd.get('childInfo') ?? '').trim();
		const programLabel = String(fd.get('programLabel') ?? '').trim();
		const rating = Math.min(5, Math.max(1, Number(fd.get('rating') ?? 5) || 5));
		const quote = String(fd.get('quote') ?? '').trim();
		const isPublished = fd.get('isPublished') === 'on';

		if (!parentName || !childInfo || !quote) {
			return fail(400, {
				error: 'Nama orang tua, keterangan anak, dan isi testimoni wajib diisi.'
			});
		}

		try {
			await ensureTestimonialsTable();
			const now = new Date();
			if (idRaw) {
				await db
					.update(testimonials)
					.set({
						parentName,
						childInfo,
						programLabel: programLabel || 'Layanan Terapi Harapanku',
						rating,
						quote,
						isPublished,
						updatedAt: now
					})
					.where(eq(testimonials.id, Number(idRaw)));
				return { successMsg: `Testimoni dari "${parentName}" berhasil diperbarui.` };
			} else {
				await db.insert(testimonials).values({
					parentUserId: null,
					parentName,
					childInfo,
					programLabel: programLabel || 'Layanan Terapi Harapanku',
					rating,
					quote,
					isPublished,
					createdAt: now,
					updatedAt: now
				});
				return { successMsg: `Testimoni dari "${parentName}" berhasil ditambahkan.` };
			}
		} catch (err) {
			console.error('[CMS Testimoni] Save error:', err);
			return fail(500, { error: 'Gagal menyimpan testimoni ke database.' });
		}
	},

	deleteTestimonial: async ({ request }) => {
		const fd = await request.formData();
		const id = Number(fd.get('id'));
		if (!id) {
			return fail(400, { error: 'ID testimoni tidak valid.' });
		}
		try {
			await ensureTestimonialsTable();
			await db.delete(testimonials).where(eq(testimonials.id, id));
			return { successMsg: 'Testimoni berhasil dihapus.' };
		} catch (err) {
			console.error('[CMS Testimoni] Delete error:', err);
			return fail(500, { error: 'Gagal menghapus testimoni.' });
		}
	}
};
