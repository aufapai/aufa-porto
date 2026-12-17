import { getSql, sendJson, setCors, requireAdmin } from './_lib/db.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const action = req.query?.action || '';

  try {
    const sql = getSql();

    if (req.method === 'POST' && (!action || action === 'track')) {
      const { page = '/', referrer = 'Direct', userAgent = '', screenSize = '' } = req.body || {};
      await sql`
        INSERT INTO traffic_events (page, referrer, user_agent, screen_size)
        VALUES (${String(page).slice(0, 500)}, ${String(referrer).slice(0, 1000)}, ${String(userAgent).slice(0, 500)}, ${String(screenSize).slice(0, 50)})
      `;
      return sendJson(res, 200, { success: true });
    }

    const admin = await requireAdmin(req, res);
    if (!admin) return;

    if (req.method === 'GET' && action === 'recent') {
      const rows = await sql`SELECT * FROM traffic_events ORDER BY created_at DESC LIMIT 50`;
      return sendJson(res, 200, rows);
    }

    if (req.method === 'GET') {
      const [totals] = await sql`
        SELECT
          COUNT(*)::int AS total_views,
          COUNT(*) FILTER (WHERE visit_date = CURRENT_DATE)::int AS today_views,
          COUNT(*) FILTER (WHERE visit_date >= CURRENT_DATE - INTERVAL '7 days')::int AS week_views
        FROM traffic_events
      `;
      const topPages = await sql`
        SELECT page, COUNT(*)::int AS views
        FROM traffic_events
        GROUP BY page
        ORDER BY views DESC
        LIMIT 10
      `;
      const daily = await sql`
        SELECT visit_date::text AS date, COUNT(*)::int AS views
        FROM traffic_events
        WHERE visit_date >= CURRENT_DATE - INTERVAL '14 days'
        GROUP BY visit_date
        ORDER BY visit_date ASC
      `;
      return sendJson(res, 200, {
        totalViews: totals?.total_views || 0,
        todayViews: totals?.today_views || 0,
        weekViews: totals?.week_views || 0,
        topPages,
        daily,
      });
    }

    if (req.method === 'DELETE' || action === 'clear') {
      await sql`TRUNCATE TABLE traffic_events`;
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Traffic API error', detail: err.message });
  }
}
