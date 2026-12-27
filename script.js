```javascript
'use strict';

const toggle = document.getElementById('langToggle');
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

let english = false;
let sending = false;

// Language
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
    ? 'VARENDIX | Industrial Automation'
    : 'VARENDIX | اتوماسیون صنعتی و فولاد';
}

if (toggle) {
  toggle.addEventListener('click', () => {
    english = !english;
    setLanguage();
  });
}

// Current year
const yearElement = document.getElementById('year');

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Form status
function showStatus(kind, fa, en) {
  if (!formStatus) return;

  const colors = {
    sending: '#0b1c2d',
    success: '#15803d',
    error: '#b91c1c'
  };

  formStatus.hidden = false;
  formStatus.style.color = colors[kind] || '';
  formStatus.textContent = english ? en : fa;
}

// Contact form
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
      'درخواست شما در حال ارسال است. لطفاً صبر کنید...',
      'Sending your request. Please wait...'
    );

    try {
      const response = await fetch(
        'https://formsubmit.co/ajax/digitale701@gmail.com',
        {
          method: 'POST',
          headers: {
            'Accept': 'application/json'
          },
          body: new URLSearchParams({
            company: company,
            Contact: reply,
            message: message,
            _subject: 'VARENDIX website inquiry',
            _template: 'table'
          }),
          signal: controller.signal
        }
      );

      const responseText = await response.text();

      console.log('HTTP status:', response.status);
      console.log('FormSubmit response:', responseText);

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error('پاسخ سرور قابل شناسایی نیست.');
      }

      if (!response.ok) {
        throw new Error(
          result.message || 'HTTP ' + response.status
        );
      }

      if (
        result.success !== true &&
        result.success !== 'true'
      ) {
        throw new Error(
          result.message || 'ارسال توسط سرور تأیید نشد.'
        );
      }

      const elapsed =
        ((performance.now() - startedAt) / 1000).toFixed(2);

      showStatus(
        'success',
        'درخواست با موفقیت ارسال شد. زمان پاسخ: ' +
          elapsed + ' ثانیه.',
        'Request successfully sent. Response time: ' +
          elapsed + ' seconds.'
      );

      form.reset();

    } catch (error) {
      const elapsed =
        ((performance.now() - startedAt) / 1000).toFixed(2);

      console.error('VARENDIX form error:', error);

      if (error.name === 'AbortError') {
        showStatus(
          'error',
          'پس از ۱۵۰ ثانیه پاسخی از سرور دریافت نشد. لطفاً ایمیل خود را بررسی کنید.',
          'No server response after 150 seconds. Please check your email.'
        );
      } else {
        showStatus(
          'error',
          'ارسال انجام نشد. زمان انتظار: ' +
            elapsed + ' ثانیه. اطلاعات فرم حفظ شده است.',
          'Submission failed. Elapsed time: ' +
            elapsed + ' seconds. Your form data has been preserved.'
        );
      }

    } finally {
      clearTimeout(timeoutId);
      sending = false;

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = english
          ? submitBtn.dataset.en
          : submitBtn.dataset.fa;
      }
    }
  });
}
```
