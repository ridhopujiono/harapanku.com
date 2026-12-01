import { fail } from '@sveltejs/kit';
import { loadLandingCms, saveCmsSection, saveUploadedImage } from '$lib/server/cms';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const cms = await loadLandingCms();
	return {
		user: locals.user,
		advantages: cms.advantages,
		flow: cms.flow,
		transparency: cms.transparency,
		facilities: cms.facilities,
		teams: cms.teams,
		testimonials: cms.testimonials,
		faq: cms.faq
	};
};

export const actions: Actions = {
	saveAdvantages: async ({ request }) => {
		const fd = await request.formData();
		const badge = String(fd.get('badge') ?? '').trim();
		const title = String(fd.get('title') ?? '').trim();
		const subtitle = String(fd.get('subtitle') ?? '').trim();
		const itemsJson = String(fd.get('itemsJson') ?? '[]');

		try {
			const items = JSON.parse(itemsJson);
			await saveCmsSection('advantages', { badge, title, subtitle, items });
			return { successSection: 'advantages' };
		} catch {
			return fail(400, { error: 'Gagal menyimpan Keunggulan Harapanku.' });
		}
	},

	saveFlow: async ({ request }) => {
		const fd = await request.formData();
		const badge = String(fd.get('badge') ?? '').trim();
		const title = String(fd.get('title') ?? '').trim();
		const subtitle = String(fd.get('subtitle') ?? '').trim();
		const footerNote = String(fd.get('footerNote') ?? '').trim();
		const stepsJson = String(fd.get('stepsJson') ?? '[]');

		try {
			const parsed = JSON.parse(stepsJson);
			const steps = Array.isArray(parsed)
				? parsed
						.map((s: { stepLabel?: string; title?: string; description?: string }) => ({
							stepLabel: String(s?.stepLabel ?? '').trim(),
							title: String(s?.title ?? '').trim(),
							description: String(s?.description ?? '').trim()
						}))
						.filter((s) => s.title || s.description || s.stepLabel)
				: [];
			if (steps.length === 0) {
				return fail(400, { error: 'Minimal harus ada 1 langkah alur terapi.' });
			}
			await saveCmsSection('flow', { badge, title, subtitle, footerNote, steps });
			return { successSection: 'flow' };
		} catch {
			return fail(400, { error: 'Gagal menyimpan Alur Terapi Kami.' });
		}
	},

	saveTransparency: async ({ request }) => {
		const fd = await request.formData();
		const badge = String(fd.get('badge') ?? '').trim();
		const title = String(fd.get('title') ?? '').trim();
		const subtitle = String(fd.get('subtitle') ?? '').trim();
		const ctaLabel = String(fd.get('ctaLabel') ?? '').trim();
		const highlights = String(fd.get('highlights') ?? '')
			.split('\n')
			.map((s) => s.trim())
			.filter(Boolean);

		await saveCmsSection('transparency', { badge, title, subtitle, ctaLabel, highlights });
		return { successSection: 'transparency' };
	},

	saveFacilities: async ({ request }) => {
		const fd = await request.formData();
		const badge = String(fd.get('badge') ?? '').trim();
		const title = String(fd.get('title') ?? '').trim();
		const subtitle = String(fd.get('subtitle') ?? '').trim();
		const itemsJson = String(fd.get('itemsJson') ?? '[]');

		try {
			const items = JSON.parse(itemsJson) as Array<{
				tag: string;
				title: string;
				description: string;
				footerLabel: string;
				imageUrl: string;
			}>;

			for (let i = 0; i < items.length; i++) {
				const file = fd.get(`facilityFile_${i}`);
				if (file instanceof File && file.size > 0) {
					const uploaded = await saveUploadedImage(file);
					if (uploaded) items[i].imageUrl = uploaded;
				}
			}

			await saveCmsSection('facilities', { badge, title, subtitle, items });
			return { successSection: 'facilities' };
		} catch (err) {
			return fail(400, {
				error: err instanceof Error ? err.message : 'Gagal menyimpan Fasilitas Klinik.'
			});
		}
	},

	saveFaq: async ({ request }) => {
		const fd = await request.formData();
		const badge = String(fd.get('badge') ?? '').trim();
		const title = String(fd.get('title') ?? '').trim();
		const subtitle = String(fd.get('subtitle') ?? '').trim();
		const helpTitle = String(fd.get('helpTitle') ?? '').trim();
		const helpSubtitle = String(fd.get('helpSubtitle') ?? '').trim();
		const itemsJson = String(fd.get('itemsJson') ?? '[]');

		try {
			const items = JSON.parse(itemsJson);
			await saveCmsSection('faq', {
				badge,
				title,
				subtitle,
				helpTitle,
				helpSubtitle,
				items
			});
			return { successSection: 'faq' };
		} catch {
			return fail(400, { error: 'Gagal menyimpan Bantuan & Informasi (FAQ).' });
		}
	},

	saveTeams: async ({ request }) => {
		const fd = await request.formData();
		const badge = String(fd.get('badge') ?? '').trim();
		const title = String(fd.get('title') ?? '').trim();
		const subtitle = String(fd.get('subtitle') ?? '').trim();
		const membersJson = String(fd.get('membersJson') ?? '[]');

		try {
			const members = JSON.parse(membersJson) as Array<{
				name: string;
				role: string;
				summary: string;
				photoUrl: string;
			}>;

			for (let i = 0; i < members.length; i++) {
				const file = fd.get(`teamFile_${i}`);
				if (file instanceof File && file.size > 0) {
					const uploaded = await saveUploadedImage(file);
					if (uploaded) members[i].photoUrl = uploaded;
				}
			}

			await saveCmsSection('teams', { badge, title, subtitle, members });
			return { successSection: 'teams' };
		} catch (err) {
			return fail(400, {
				error: err instanceof Error ? err.message : 'Gagal menyimpan Our Teams.'
			});
		}
	},

	saveTestimonials: async ({ request }) => {
		const fd = await request.formData();
		const badge = String(fd.get('badge') ?? '').trim();
		const title = String(fd.get('title') ?? '').trim();
		const subtitle = String(fd.get('subtitle') ?? '').trim();
		const itemsJson = String(fd.get('itemsJson') ?? '[]');

		try {
			const parsed = JSON.parse(itemsJson);
			const items = Array.isArray(parsed)
				? parsed
						.map(
							(t: {
								parentName?: string;
								childInfo?: string;
								programLabel?: string;
								rating?: number;
								quote?: string;
							}) => ({
								parentName: String(t?.parentName ?? '').trim(),
								childInfo: String(t?.childInfo ?? '').trim(),
								programLabel: String(t?.programLabel ?? '').trim(),
								rating: Math.min(5, Math.max(1, Number(t?.rating ?? 5) || 5)),
								quote: String(t?.quote ?? '').trim()
							})
						)
						.filter((t) => t.parentName || t.quote)
				: [];

			if (items.length === 0) {
				return fail(400, { error: 'Minimal harus ada 1 testimoni.' });
			}

			await saveCmsSection('testimonials', { badge, title, subtitle, items });
			return { successSection: 'testimonials' };
		} catch {
			return fail(400, { error: 'Gagal menyimpan Testimoni.' });
		}
	}
};
