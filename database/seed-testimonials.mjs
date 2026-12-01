import mysql from 'mysql2/promise';

const connectionUrl =
	process.env.DATABASE_URL ??
	'mysql://harapanku_app:harapanku_app_secret@127.0.0.1:3306/harapanku';

const SEED_TESTIMONIALS = [
	{
		parent_name: 'Bunda Rina Wijaya',
		child_info: 'Orang Tua Ananda K. (3,5 Tahun)',
		program_label: 'Terapi Wicara & Okupasi',
		rating: 5,
		quote:
			'Awalnya anak kami baru bisa mengucapkan 3 kata di usia 2,5 tahun. Setelah 4 bulan terapi wicara di Harapanku dan rutin mengikuti panduan stimulasi harian dari Parent Dashboard, sekarang sudah lancar merangkai kalimat dan jauh lebih percaya diri.'
	},
	{
		parent_name: 'Ayah Hendra Pratama',
		child_info: 'Orang Tua Ananda A. (4 Tahun)',
		program_label: 'Terapi Perilaku (ABA) & Sensori',
		rating: 5,
		quote:
			'Yang paling membuat kami tenang adalah tidak ada daftar tunggu berbulan-bulan. Terapisnya sangat sabar, ruangannya nyaman untuk anak, dan setiap selesai sesi kami selalu mendapat laporan perkembangan yang jelas beserta latihan di rumah.'
	},
	{
		parent_name: 'Bunda Sari Kusuma',
		child_info: 'Orang Tua Ananda N. (2,8 Tahun)',
		program_label: 'Asesmen & Okupasi Sensori',
		rating: 5,
		quote:
			'Dulu si kecil mudah sekali tantrum di tempat ramai dan sulit fokus duduk sebentar. Setelah evaluasi psikolog dan program okupasi bertahap di Harapanku, regulasi emosinya membaik drastis dan kini mulai siap masuk PAUD.'
	},
	{
		parent_name: 'Bunda Maya & Ayah Dani',
		child_info: 'Orang Tua Ananda R. (5 Tahun)',
		program_label: 'Terapi Terpadu Persiapan Sekolah',
		rating: 5,
		quote:
			'Kolaborasi antara terapis, psikolog klinis, dan kami sebagai orang tua terasa sangat dekat. Kami benar-benar paham target bulanan anak dan bisa memantau progres motorik halusnya minggu demi minggu.'
	}
];

async function main() {
	const conn = await mysql.createConnection(connectionUrl);

	await conn.execute(`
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

	const [countRows] = await conn.execute('SELECT COUNT(*) AS total FROM testimonials');
	const total = Number(countRows[0]?.total ?? 0);

	if (total === 0) {
		for (let i = 0; i < SEED_TESTIMONIALS.length; i++) {
			const t = SEED_TESTIMONIALS[i];
			await conn.execute(
				`INSERT INTO testimonials (parent_user_id, parent_name, child_info, program_label, rating, quote, is_published, created_at)
				 VALUES (NULL, ?, ?, ?, ?, ?, TRUE, DATE_SUB(NOW(), INTERVAL ? DAY))`,
				[t.parent_name, t.child_info, t.program_label, t.rating, t.quote, i]
			);
		}
	}

	const [rows] = await conn.execute(
		'SELECT id, parent_name, program_label, rating, is_published, created_at FROM testimonials ORDER BY created_at DESC, id DESC'
	);
	console.log('Seeded testimonials in MySQL:', rows);
	await conn.end();
}

main().catch((err) => {
	console.error('Failed to seed testimonials:', err.message);
	process.exit(1);
});
