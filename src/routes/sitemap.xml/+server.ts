import type { RequestHandler } from '@sveltejs/kit';

const DOMAIN = 'https://stjohnscarolunion.com';
const API    = 'https://sjcubackend-fv95.onrender.com/api';

const staticRoutes = [
	{ path: '/',                     priority: '1.0', changefreq: 'weekly'  },
	{ path: '/production-enquiry',   priority: '0.7', changefreq: 'monthly' },
	{ path: '/terms-and-conditions', priority: '0.3', changefreq: 'yearly'  },
];

function esc(s: string) {
	return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export const GET: RequestHandler = async ({ fetch }) => {
	const today = new Date().toISOString().split('T')[0];

	// ── Static routes ────────────────────────────────────────────────────────
	const staticUrls = staticRoutes.map(({ path, priority, changefreq }) => `
  <url>
    <loc>${DOMAIN}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`).join('');

	// ── Team member pages (dynamic + images) ─────────────────────────────────
	let memberUrls = '';
	try {
		const res  = await fetch(`${API}/members`);
		const json = await res.json();
		const members: Array<{ name: string; slug?: string; photo?: string; position?: string }> =
			json?.data?.members ?? [];

		memberUrls = members
			.filter(m => m.slug)
			.map(m => {
				const loc   = `${DOMAIN}/team/${esc(m.slug!)}`;
				const image = m.photo
					? `\n    <image:image>\n      <image:loc>${esc(m.photo)}</image:loc>\n      <image:title>${esc(m.name)} — ${esc(m.position ?? 'Member')}, St. John's Carol Union</image:title>\n    </image:image>`
					: '';
				return `
  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>${image}
  </url>`;
			})
			.join('');
	} catch {
		// backend unreachable — skip member URLs gracefully
	}

	// ── Audition pages (dynamic) ──────────────────────────────────────────────
	let auditionUrls = '';
	try {
		const res  = await fetch(`${API}/auditions`);
		const json = await res.json();
		const auditions: Array<{ _id: string }> = json?.data?.auditions ?? [];

		auditionUrls = auditions.map(a => `
  <url>
    <loc>${DOMAIN}/auditions/${esc(a._id)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join('');
	} catch {
		// skip gracefully
	}

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>${staticUrls}${memberUrls}${auditionUrls}
</urlset>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml',
			'Cache-Control': 'public, max-age=3600',
		},
	});
};
