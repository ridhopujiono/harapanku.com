import { desc, eq } from 'drizzle-orm';
import { db, pool } from './db';
import { testimonials } from './schema';
import { DEFAULT_CMS } from '$lib/data/cms-defaults';

export interface TestimonialRecord {
	id: number;
	parentUserId: string | null;
	parentName: string;
	childInfo: string;
	programLabel: string;
	rating: number;
	quote: string;
	isPublished: boolean;
	createdAt: string;
}

let tableEnsured = false;

export async function ensureTestimonialsTable(): Promise<void> {
	if (tableEnsured) return;

	await pool.execute(`
		CREATE TABLE IF NOT EXISTS testimonials (
			id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
			parent_user_id CHAR(36) NULL,
			parent_name VARCHAR(150) NOT NULL,
			child_info VARCHAR(180) NOT NULL,
			program_label VARCHAR(120) NOT NULL,
			rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
			quote TEXT NOT NULL,
			is_published BOOLEAN NOT NULL DEFAULT TRUE,
			created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
			updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
			KEY idx_testimonials_pub (is_published, created_at),
			KEY idx_testimonials_parent (parent_user_id)
		) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
	`);

	const existing = await db.select({ id: testimonials.id }).from(testimonials).limit(1);
	if (existing.length === 0) {
		const baseTime = Date.now();
		for (let i = 0; i < DEFAULT_CMS.testimonials.items.length; i++) {
			const item = DEFAULT_CMS.testimonials.items[i];
			const stamp = new Date(baseTime - i * 86_400_000);
			await db.insert(testimonials).values({
				parentUserId: null,
				parentName: item.parentName,
				childInfo: item.childInfo,
				programLabel: item.programLabel,
				rating: item.rating,
				quote: item.quote,
				isPublished: true,
				createdAt: stamp,
				updatedAt: stamp
			});
		}
	}

	tableEnsured = true;
}

function mapRow(r: typeof testimonials.$inferSelect): TestimonialRecord {
	return {
		id: r.id,
		parentUserId: r.parentUserId ?? null,
		parentName: r.parentName,
		childInfo: r.childInfo,
		programLabel: r.programLabel,
		rating: r.rating,
		quote: r.quote,
		isPublished: r.isPublished,
		createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt)
	};
}

export async function loadPublishedTestimonials(): Promise<TestimonialRecord[]> {
	try {
		await ensureTestimonialsTable();
		const rows = await db
			.select()
			.from(testimonials)
			.where(eq(testimonials.isPublished, true))
			.orderBy(desc(testimonials.createdAt), desc(testimonials.id));
		return rows.map(mapRow);
	} catch {
		return DEFAULT_CMS.testimonials.items.map((item, idx) => ({
			id: idx + 1,
			parentUserId: null,
			parentName: item.parentName,
			childInfo: item.childInfo,
			programLabel: item.programLabel,
			rating: item.rating,
			quote: item.quote,
			isPublished: true,
			createdAt: new Date(Date.now() - idx * 86_400_000).toISOString()
		}));
	}
}

export async function loadAllTestimonials(): Promise<TestimonialRecord[]> {
	try {
		await ensureTestimonialsTable();
		const rows = await db
			.select()
			.from(testimonials)
			.orderBy(desc(testimonials.createdAt), desc(testimonials.id));
		return rows.map(mapRow);
	} catch {
		return DEFAULT_CMS.testimonials.items.map((item, idx) => ({
			id: idx + 1,
			parentUserId: null,
			parentName: item.parentName,
			childInfo: item.childInfo,
			programLabel: item.programLabel,
			rating: item.rating,
			quote: item.quote,
			isPublished: true,
			createdAt: new Date(Date.now() - idx * 86_400_000).toISOString()
		}));
	}
}

export async function loadParentTestimonials(parentUserId: string): Promise<TestimonialRecord[]> {
	if (!parentUserId) return [];
	try {
		await ensureTestimonialsTable();
		const rows = await db
			.select()
			.from(testimonials)
			.where(eq(testimonials.parentUserId, parentUserId))
			.orderBy(desc(testimonials.createdAt), desc(testimonials.id));
		return rows.map(mapRow);
	} catch {
		return [];
	}
}
