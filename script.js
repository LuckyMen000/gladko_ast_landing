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
function waUrl(message){ return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(withUtm(message))}`; }
function track(event, data = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({event, ...data});
}
function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#039;','"':'&quot;'}[char]));
}
function cleanPhone(value) { return String(value).replace(/\s+/g, ' ').trim(); }

// All direct WhatsApp buttons.
document.querySelectorAll('.js-wa').forEach(link => {
  link.href = waUrl(link.dataset.message || 'Здравствуйте! Хочу записаться в GLADKO Astana.');
  link.addEventListener('click', () => track('whatsapp_click', {cta: link.textContent.trim()}));
});

// Full page: locations grid + native branch select.
const locationGrid = document.getElementById('locationGrid');
const nativeBranchSelect = document.querySelector('select#branchSelect');
if (locationGrid && nativeBranchSelect) {
  locations.forEach((address, i) => {
    const card = document.createElement('article');
    card.className = 'location-card reveal';
    const route = `https://2gis.kz/astana/search/${encodeURIComponent('Gladko_ast ' + address)}`;
    card.innerHTML = `<div class="location-card__num">${String(i+1).padStart(2,'0')}</div><h3>${escapeHtml(address)}</h3><p>Gladko_ast · Астана</p><a href="${route}" target="_blank" rel="noopener">Маршрут в 2ГИС →</a>`;
    locationGrid.appendChild(card);
    const option = document.createElement('option');
    option.value = address;
    option.textContent = address;
    nativeBranchSelect.appendChild(option);
  });
}

// Full page price tabs.
const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.price-panel');
if (tabs.length && panels.length) {
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('is-active'));
    panels.forEach(p => p.classList.remove('is-active'));
    tab.classList.add('is-active');
    document.querySelector(`[data-panel="${tab.dataset.tab}"]`)?.classList.add('is-active');
  }));
}

// Short pages: custom searchable branch selector.
const selectRoot = document.querySelector('.smart-select#branchSelect');
let closeCustomSelect = () => {};
let showBranchError = () => {};
let clearBranchError = () => {};
if (selectRoot) {
  const trigger = document.getElementById('branchTrigger');
  const panel = document.getElementById('branchPanel');
  const searchInput = document.getElementById('branchSearch');
  const optionsWrap = document.getElementById('branchOptions');
  const branchInput = document.getElementById('branchInput');
  const branchValue = document.getElementById('branchValue');

  function renderOptions(list) {
    if (!list.length) {
      optionsWrap.innerHTML = '<div class="smart-select__empty">Ничего не найдено. Попробуйте другой адрес.</div>';
      return;
    }
    optionsWrap.innerHTML = list.map((item, index) => `
      <button class="smart-select__option" type="button" data-value="${escapeHtml(item)}">
        <strong>${escapeHtml(item)}</strong><small>${String(index + 1).padStart(2, '0')}</small>
      </button>`).join('');
    optionsWrap.querySelectorAll('.smart-select__option').forEach(button => {
      button.addEventListener('click', () => {
        const value = button.dataset.value || '';
        branchInput.value = value;
        branchValue.textContent = value;
        selectRoot.classList.add('is-filled');
        clearBranchError();
        closeCustomSelect();
      });
    });
  }
  function openSelect() {
    selectRoot.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    setTimeout(() => searchInput.focus(), 10);
  }
  closeCustomSelect = function() {
    selectRoot.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    searchInput.value = '';
    renderOptions(locations);
  };
  showBranchError = function() {
    if (!selectRoot.querySelector('.field-error')) {
      const error = document.createElement('div');
      error.className = 'field-error';
      error.textContent = 'Пожалуйста, выберите филиал.';
      selectRoot.appendChild(error);
    }
    trigger.style.borderColor = '#bc5f57';
  };
  clearBranchError = function() {
    selectRoot.querySelector('.field-error')?.remove();
    trigger.style.borderColor = '';
  };

  renderOptions(locations);
  trigger.addEventListener('click', () => selectRoot.classList.contains('is-open') ? closeCustomSelect() : openSelect());
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    renderOptions(locations.filter(item => item.toLowerCase().includes(q)));
  });
  document.addEventListener('click', e => { if (!selectRoot.contains(e.target)) closeCustomSelect(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCustomSelect(); });
}

// Shared form flow for all pages.
const leadForm = document.getElementById('leadForm');
const leadSuccess = document.getElementById('leadSuccess');
const leadWhatsappLink = document.getElementById('leadWhatsappLink');
const leadSummary = document.getElementById('leadSummary');
const leadBack = document.getElementById('leadBack');
let redirectTimer = null;

if (leadForm && leadSuccess && leadWhatsappLink && leadSummary) {
  leadForm.addEventListener('submit', e => {
    e.preventDefault();
    clearBranchError();

    const customBranch = document.getElementById('branchInput');
    if (customBranch && !customBranch.value.trim()) {
      showBranchError();
      document.getElementById('branchTrigger')?.click();
      return;
    }
    if (!leadForm.reportValidity()) return;

    const f = new FormData(leadForm);
    const name = String(f.get('name') || '').trim();
    const phone = cleanPhone(f.get('phone') || '');
    const promo = String(f.get('promo') || document.body.dataset.promo || '').trim();
    const branch = String(f.get('branch') || '').trim();
    const msg = `Здравствуйте! Хочу записаться в GLADKO Astana.\n\nИмя: ${name}\nТелефон: ${phone}\nАкция: ${promo}\nФилиал: ${branch}\n\nПодскажите, пожалуйста, ближайшее свободное время.`;
    const target = waUrl(msg);

    track('lead_submit', {promo, branch});
    leadSummary.innerHTML = `
      <span><b>Имя</b>${escapeHtml(name)}</span>
      <span><b>Телефон</b>${escapeHtml(phone)}</span>
      <span><b>Акция</b>${escapeHtml(promo)}</span>
      <span><b>Филиал</b>${escapeHtml(branch)}</span>`;
    leadWhatsappLink.href = target;
    leadForm.hidden = true;
    leadSuccess.hidden = false;
    leadSuccess.classList.add('is-visible');
    leadSuccess.scrollIntoView({behavior:'smooth', block:'center'});

    redirectTimer = setTimeout(() => { window.location.href = target; }, document.body.classList.contains('short-page') ? 900 : 1400);
  });

  leadWhatsappLink.addEventListener('click', () => {
    if (redirectTimer) clearTimeout(redirectTimer);
    track('whatsapp_click', {cta:'lead_success'});
  });
  leadBack?.addEventListener('click', () => {
    if (redirectTimer) clearTimeout(redirectTimer);
    leadSuccess.hidden = true;
    leadSuccess.classList.remove('is-visible');
    leadForm.hidden = false;
    leadForm.querySelector('input')?.focus();
  });
}

// Reveal animations after dynamic content is already inserted.
const io = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    }
  });
}, {threshold:.08});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
