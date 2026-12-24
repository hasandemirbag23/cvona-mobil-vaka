// Vaka çalışması için örnek ilan API'si. Kurulum gerekmez:
//   node sunucu.js                 → yaklaşık her 10 istekten 1'i hata verir
//   node sunucu.js --hata=0        → hiç hata vermez
//   node sunucu.js --hata=100      → her istek hata verir
//   node sunucu.js --port=4000     → başka bir port kullanır
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

function option(name, fallback, max) {
  const arg = process.argv.find((a) => a.startsWith(`--${name}=`));
  if (!arg) return fallback;
  const value = Number(arg.split('=')[1]);
  if (arg.endsWith('=') || !Number.isInteger(value) || value < 0 || value > max) {
    console.error(`--${name} için 0 ile ${max} arasında bir tam sayı yaz.`);
    process.exit(1);
  }
  return value;
}

const PORT = option('port', 3000, 65535);
const ERROR_RATE = option('hata', 10, 100);
const jobs = JSON.parse(fs.readFileSync(path.join(__dirname, 'ilanlar.json'), 'utf8'));
const closed = new Set(); // Kapatılan ilanlar; sunucu yeniden başlayınca sıfırlanır.

// "ı" ve "i" aynı sayılır; böylece "Istanbul" veya "MOBIL" yazan da sonuç bulur.
const lower = (text) => text.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

function positiveInt(value, fallback) {
  if (value === null) return fallback;
  return /^[1-9]\d{0,5}$/.test(value) ? Number(value) : NaN;
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const parts = url.pathname.split('/').filter(Boolean); // ['api', 'jobs', '12', 'close']
  const isJobs = parts[0] === 'api' && parts[1] === 'jobs';

  // Bir ilanı yayından kaldırır (deneme için). Gecikme ve rastgele hata uygulanmaz.
  if (req.method === 'POST' && isJobs && parts[3] === 'close' && parts.length === 4) {
    const job = jobs.find((j) => String(j.id) === parts[2]);
    if (!job) return send(res, 404, { code: 'JOB_NOT_FOUND', message: 'İlan bulunamadı.' });
    closed.add(job.id);
    return send(res, 200, { id: job.id, closed: true });
  }
  if (req.method !== 'GET') return send(res, 405, { code: 'METHOD_NOT_ALLOWED', message: 'Bu işlem desteklenmiyor.' });

  const search = lower((url.searchParams.get('search') || '').trim());
  // Kısa aramalar bilerek daha yavaş cevap verir.
  await wait(search && search.length <= 2 ? 2500 : 300 + Math.random() * 700);
  if (Math.random() * 100 < ERROR_RATE) {
    return send(res, 500, { code: 'SERVER_ERROR', message: 'Beklenmeyen bir hata oluştu.' });
  }

  if (isJobs && parts.length === 2) {
    const page = positiveInt(url.searchParams.get('page'), 1);
    const pageSize = positiveInt(url.searchParams.get('pageSize'), 20);
    if (!page || !pageSize || pageSize > 50) {
      return send(res, 400, { code: 'INVALID_PAGE', message: 'page en az 1, pageSize 1 ile 50 arasında olmalıdır.' });
    }
    const city = url.searchParams.get('city');
    const found = jobs.filter((j) => !closed.has(j.id)
      && (!city || j.city === city)
      && (!search || lower(`${j.title} ${j.company} ${j.city}`).includes(search)));
    const start = (page - 1) * pageSize;
    const items = found.slice(start, start + pageSize).map(({ description, requirements, ...summary }) => summary);
    return send(res, 200, { items, page, pageSize, totalCount: found.length, hasNext: start + pageSize < found.length });
  }

  if (isJobs && parts.length === 3) {
    const job = jobs.find((j) => String(j.id) === parts[2]);
    if (!job) return send(res, 404, { code: 'JOB_NOT_FOUND', message: 'İlan bulunamadı.' });
    if (closed.has(job.id)) return send(res, 410, { code: 'JOB_CLOSED', message: 'Bu ilan yayından kaldırıldı.' });
    return send(res, 200, job);
  }

  if (url.pathname === '/api/cities') {
    return send(res, 200, [...new Set(jobs.map((j) => j.city))].sort((a, b) => a.localeCompare(b, 'tr')));
  }
  return send(res, 404, { code: 'NOT_FOUND', message: 'Adres bulunamadı.' });
}

const server = http.createServer((req, res) => {
  handle(req, res).catch(() => send(res, 400, { code: 'BAD_REQUEST', message: 'İstek okunamadı.' }));
});
server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `${PORT} portu kullanımda. Başka bir port dene: node sunucu.js --port=4000` : err.message);
  process.exit(1);
});
server.listen(PORT, '0.0.0.0', () => {
  console.log(`API çalışıyor (hata oranı: %${ERROR_RATE}). Durdurmak için Ctrl + C.`);
  console.log(`  Bilgisayar / iOS simülatörü : http://localhost:${PORT}/api/jobs`);
  console.log(`  Android emülatörü           : http://10.0.2.2:${PORT}/api/jobs`);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list) {
      if (net.family === 'IPv4' && !net.internal) console.log(`  Gerçek telefon (aynı Wi-Fi) : http://${net.address}:${PORT}/api/jobs`);
    }
  }
});
