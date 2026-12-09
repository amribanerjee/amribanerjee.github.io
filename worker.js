export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': 'https://amribanerjee.github.io',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Content-Type': 'application/json'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: cors });
    }

    const raw = await env.VISITS_KV.get('locations');
    const data = raw ? JSON.parse(raw) : [];

    if (request.method === 'POST' && request.cf) {
      const lat = Number(request.cf.latitude);
      const lng = Number(request.cf.longitude);
      const city = request.cf.city || 'Unknown';
      const country = request.cf.country || '';
      const label = country ? `${city}, ${country}` : city;

      if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
        const entry = data.find((item) => item.label === label);
        if (entry) {
          entry.count += 1;
        } else {
          data.push({ label, lat, lng, count: 1 });
        }
        await env.VISITS_KV.put('locations', JSON.stringify(data));
      }
    }

    return new Response(JSON.stringify(data), { headers: cors });
  }
};
