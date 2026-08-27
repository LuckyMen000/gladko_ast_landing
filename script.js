const WHATSAPP = '77078463015';

const locations = [
  'Проспект Мангилик Ел, 51/4',
  'ТРЦ Green Mall · улица Сыганак, 17Б',
  'Улица Жошы Хана, 1/2',
  'ЖК EXPO Boulevard-5 · проспект Кабанбай батыра, 58Б, корпус 7',
  'Проспект Мангилик Ел, 35',
  'Е-15 улица, 11',
  'Проспект Мангилик Ел, 19',
  'Улица Ахмет Байтурсынулы, 51',
  'Улица Анатолия Храпатого, 12',
  'БЦ Достык · улица Тараса Шевченко, 6',
  'Проспект Туран, 5/3',
  'Улица Беймбет Майлин, 19'
];

function withUtm(message) {
  const params = new URLSearchParams(location.search);
  const utm = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']
    .filter(k => params.get(k))
    .map(k => `${k.replace('utm_','')}: ${params.get(k)}`)
    .join(', ');
  return utm ? `${message}\n\nИсточник рекламы: ${utm}` : message;
}

function waUrl(message){
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(withUtm(message))}`;
}

document.querySelectorAll('.js-wa').forEach(link => {
  link.href = waUrl(link.dataset.message || 'Здравствуйте! Хочу записаться в Gladko_ast.');
  link.addEventListener('click', () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({event:'whatsapp_click', cta:link.textContent.trim()});
  });
});

const grid = document.getElementById('locationGrid');
const branchSelect = document.getElementById('branchSelect');
locations.forEach((address, i) => {
  const card = document.createElement('article');
  card.className = 'location-card reveal';
  const route = `https://2gis.kz/astana/search/${encodeURIComponent('Gladko_ast ' + address)}`;
  card.innerHTML = `<div class="location-card__num">${String(i+1).padStart(2,'0')}</div><h3>${address}</h3><p>Gladko_ast · Астана</p><a href="${route}" target="_blank" rel="noopener">Маршрут в 2ГИС →</a>`;
  grid.appendChild(card);
  const option = document.createElement('option');
  option.value = address; option.textContent = address; branchSelect.appendChild(option);
});

const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.price-panel');
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(t => t.classList.remove('is-active'));
  panels.forEach(p => p.classList.remove('is-active'));
  tab.classList.add('is-active');
  document.querySelector(`[data-panel="${tab.dataset.tab}"]`).classList.add('is-active');
}));

document.getElementById('leadForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const name = f.get('name') || 'не указано';
  const phone = f.get('phone') || 'не указан';
  const promo = f.get('promo');
  const branch = f.get('branch');
  const msg = `Здравствуйте! Хочу записаться в Gladko_ast в Астане.\n\nИмя: ${name}\nТелефон: ${phone}\nАкция: ${promo}\nФилиал: ${branch}\n\nПодскажите, пожалуйста, ближайшее свободное время.`;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({event:'lead_submit', promo, branch});
  window.open(waUrl(msg), '_blank', 'noopener');
});

const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
}, {threshold:.08});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
