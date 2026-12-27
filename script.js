```javascript
const toggle = document.getElementById('langToggle');
let english = false;
let sending = false;

function setLanguage() {
  document.querySelectorAll('[data-fa]').forEach(el => {
    el.textContent = english ? el.dataset.en : el.dataset.fa;
  });

  document.documentElement.lang = english ? 'en' : 'fa';
  document.documentElement.dir = english ? 'ltr' : 'rtl';
  document.body.classList.toggle('en', english);

  if (toggle) {
    toggle.textContent = english ? 'FA' : 'EN';
  }

  document.title = english
    ? 'Industrial Automation & Steel Services'
    : 'خدمات اتوماسیون صنعتی و فولاد';
}

if (toggle) {
  toggle.addEventListener('click', () => {
    english = !english;
    setLanguage();
  });
}

const yearElement = document.getElementById('year');
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

const formStatus = document.getElementById('formStatus');
const contactForm = document.getElementById('contactForm');

function showStatus(kind, fa, en) {
  if (!formStatus) return;

  const colors = {
    sending: '#0b1c2d',
    success: '#15803d',
    error: '#b91c1c'
  };

  formStatus.style.color = colors[kind] || '';
  formStatus.hidden = false;
  formStatus.textContent = english ? en : fa;
}

if (contactForm) {
  contactForm.addEventListener('submit', async event => {
    event.preventDefault();

    if (sending) return;

    const form = event.currentTarget;
    const submitBtn = form.querySelector('button[type="submit"]');

    const company = form.elements.company.value.trim();
    const reply = form.elements.reply.value.trim();
    const message = form.elements.message.value.trim();

    if (!reply || !message) {
      showStatus(
        'error',
        'لطفاً فیلدهای الزامی را پر کنید.',
        'Please fill in the required fields.'
      );
      return;
    }

    sending = true;

    if (submitBtn) {
      submitBtn.disabled = true;
    }

    const startedAt = performance.now();
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 150000);

    showStatus(
      'sending',
      'درخواست شما در حال ارسال است. لطفاً تا دریافت پاسخ صبر کنید...',
      'Sending your
