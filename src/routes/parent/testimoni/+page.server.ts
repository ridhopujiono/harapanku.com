import { fail } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { children, testimonials, therapyPlans } from '$lib/server/schema';
import { ensureTestimonialsTable, loadParentTestimonials } from '$lib/server/testimonials';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const userId = locals.user?.id ?? '';

	let childNickname = '';
	let programTitle = '';

	try {
		const [child] = await db
			.select()
			.from(children)
			.where(eq(children.parentId, userId))
			.limit(1);

		if (child) {
			childNickname = child.nickname;
			const [plan] = await db
				.select()
				.from(therapyPlans)
				.where(eq(therapyPlans.childId, child.id))
				.limit(1);
			if (plan) {
				programTitle = plan.title;
			}
		}
	} catch {
		// ignore if DB unavailable
	}

	const myTestimonials = await loadParentTestimonials(userId);

	return {
		user: locals.user,
		defaultParentName: locals.user?.fullName ?? '',
		defaultChildInfo: childNickname ? `Orang Tua Ananda ${childNickname}` : '',
		defaultProgramLabel: programTitle || 'Layanan Terapi Harapanku',
		testimonials: myTestimonials
	};
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const userId = locals.user?.id;
		if (!userId) {
			return fail(401, { error: 'Sesi login tidak ditemukan.' });
		}

		const fd = await request.formData();
		const parentName = String(fd.get('parentName') ?? '').trim();
		const childInfo = String(fd.get('childInfo') ?? '').trim();
		const programLabel = String(fd.get('programLabel') ?? '').trim();
		const rating = Math.min(5, Math.max(1, Number(fd.get('rating') ?? 5) || 5));
		const quote = String(fd.get('quote') ?? '').trim();

		if (!parentName || !childInfo || !quote) {
			return fail(400, {
				error: 'Nama orang tua, keterangan anak, dan isi testimoni wajib diisi.'
			});
		}

		try {
			await ensureTestimonialsTable();
			const now = new Date();
			await db.insert(testimonials).values({
				parentUserId: userId,
				parentName,
				childInfo,
				programLabel: programLabel || 'Layanan Terapi Harapanku',
				rating,
				quote,
				isPublished: true,
				createdAt: now,
				updatedAt: now
			});

			return { successMsg: 'Terima kasih! Testimoni Anda berhasil dikirim dan tampil di halaman utama.' };
		} catch (err) {
			console.error('[Parent Testimoni] Create error:', err);
			return fail(500, { error: 'Gagal menyimpan testimoni ke database.' });
		}
	},

	deleteOwn: async ({ request, locals }) => {
		const userId = locals.user?.id;
		if (!userId) {
			return fail(401, { error: 'Sesi login tidak ditemukan.' });
		}
		const fd = await request.formData();
		const id = Number(fd.get('id'));
		if (!id) {
			return fail(400, { error: 'ID testimoni tidak valid.' });
		}

		try {
			await ensureTestimonialsTable();
			await db
				.delete(testimonials)
				.where(and(eq(testimonials.id, id), eq(testimonials.parentUserId, userId)));
			return { successMsg: 'Testimoni Anda berhasil dihapus.' };
		} catch (err) {
			console.error('[Parent Testimoni] Delete error:', err);
			return fail(500, { error: 'Gagal menghapus testimoni.' });
		}
	}
};
