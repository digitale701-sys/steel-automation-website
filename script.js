const toggle = document.getElementById('langToggle');
let english = false;

function setLanguage() {
  document.querySelectorAll('[data-fa]').forEach(el => {
    el.textContent = english ? el.dataset.en : el.dataset.fa;
  });
  document.documentElement.lang = english ? 'en' : 'fa';
  document.documentElement.dir = english ? 'ltr' : 'rtl';
  document.body.classList.toggle('en', english);
  toggle.textContent = english ? 'FA' : 'EN';
  document.title = english
    ? 'Industrial Automation & Steel Services'
    : 'خدمات اتوماسیون صنعتی و فولاد';
}

toggle.addEventListener('click', () => {
  english = !english;
  setLanguage();
});

document.getElementById('year').textContent = new Date().getFullYear();

const formStatus = document.getElementById('formStatus');

function showStatus(kind, fa, en) {
  if (!formStatus) return;

  const colors = {
    sending: '#0b1c2d',
    success: '#15803d',
    error: '#b91c1c'
  };

  formStatus.style.color = colors[kind] || '';
  formStatus.hidden = false;
  formStatus.textContent = fa + ' / ' + en;
}

document.getElementById('contactForm').addEventListener('submit', async event => {
  event.preventDefault();

  const form = event.currentTarget;
  const submitBtn = form.querySelector('button[type="submit"]');

  const company = form.company.value.trim();
  const reply = form.reply.value.trim();
  const message = form.message.value.trim();

  if (!reply || !message) {
    showStatus(
      'error',
      'لطفاً فیلدهای الزامی را پر کنید.',
      'Please fill in the required fields.'
    );
    return;
  }

  if (submitBtn) submitBtn.disabled = true;

  showStatus('sending', 'در حال ارسال…', 'Sending…');

  try {
    const response = await fetch(
      'https://formsubmit.co/ajax/digitale701@gmail.com',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          company: company,
          Contact: reply,
          message: message,
          _subject: 'VARENDIX website inquiry',
          _template: 'table'
        })
      }
    );

    const responseText = await response.text();

    let result = null;

    try {
      result = responseText ? JSON.parse(responseText) : null;
    } catch (_) {}

    if (!response.ok || (result && result.success === false)) {
      const detail =
        (result && (result.message || result.error)) ||
        responseText ||
        ('HTTP ' + response.status);

      throw new Error(String(detail).slice(0, 300));
    }

    showStatus(
      'success',
      'پیام شما با موفقیت ارسال شد.',
      'Your message has been sent successfully.'
    );

    form.reset();

  } catch (error) {
    const detail = error && error.message
      ? error.message
      : String(error);

    showStatus(
      'error',
      'خطای ارسال: ' + detail,
      'Send error: ' + detail
    );

  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = english
        ? submitBtn.dataset.en
        : submitBtn.dataset.fa;
    }
  }
});
