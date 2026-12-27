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
  toggle.textContent = english ? 'FA' : 'EN';

  document.title = english
    ? 'Industrial Automation & Steel Services'
    : 'خدمات اتوماسیون صنعتی و فولاد';
}

toggle.addEventListener('click', () => {
  english = !english;
  setLanguage();
});

document.getElementById('year').textContent =
  new Date().getFullYear();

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

  if (submitBtn) submitBtn.disabled = true;

  const startedAt = performance.now();

  showStatus(
    'sending',
    'در حال ارسال درخواست به سرور...',
    'Sending request to server...'
  );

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

    const responseReceivedAt = performance.now();
    const responseTime = (
      responseReceivedAt - startedAt
    ) / 1000;

    console.log('FormSubmit HTTP status:', response.status);
    console.log('Server response time:', responseTime, 'seconds');

    const responseText = await response.text();

    console.log('FormSubmit raw response:', responseText);

    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error(
        'پاسخ سرور قابل شناسایی نیست. HTTP ' + response.status
      );
    }

    if (!response.ok) {
      throw new Error(
        'HTTP ' + response.status + ': ' +
        (result.message || responseText)
      );
    }

    if (
      result.success === false ||
      result.success === 'false'
    ) {
      throw new Error(
        result.message || 'FormSubmit rejected the request'
      );
    }

    if (
      result.success !== true &&
      result.success !== 'true'
    ) {
      throw new Error(
        'پاسخ موفقیت معتبر از سرور دریافت نشد.'
      );
    }

    const totalTime = (
      performance.now() - startedAt
    ) / 1000;

    console.log('Total submission time:', totalTime, 'seconds');

    showStatus(
      'success',
      'پیام با موفقیت ارسال شد. زمان پاسخ: ' +
        totalTime.toFixed(2) + ' ثانیه.',
      'Message sent successfully. Response time: ' +
        totalTime.toFixed(2) + ' seconds.'
    );

    form.reset();

  } catch (error) {
    const totalTime = (
      performance.now() - startedAt
    ) / 1000;

    console.error('VARENDIX form error:', error);
    console.error('Elapsed time:', totalTime, 'seconds');

    let faMessage;
    let enMessage;

    if (error instanceof TypeError) {
      faMessage =
        'خطای ارتباط شبکه یا CORS. زمان انتظار: ' +
        totalTime.toFixed(2) + ' ثانیه.';

      enMessage =
        'Network or CORS error. Elapsed time: ' +
        totalTime.toFixed(2) + ' seconds.';
    } else {
      faMessage =
        'خطای سرویس ارسال: ' + error.message +
        ' | زمان: ' + totalTime.toFixed(2) + ' ثانیه.';

      enMessage =
        'Submission service error: ' + error.message +
        ' | Time: ' + totalTime.toFixed(2) + ' seconds.';
    }

    showStatus('error', faMessage, enMessage);

  } finally {
    sending = false;

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = english
        ? submitBtn.dataset.en
        : submitBtn.dataset.fa;
    }
  }
});
