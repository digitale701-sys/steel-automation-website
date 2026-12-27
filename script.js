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

    if (submitBtn) submitBtn.disabled = true;

    const startedAt = performance.now();

    showStatus(
      'sending',
      'در حال ارسال درخواست به سرور...',
      'Sending your request to the server...'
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

      const responseTime =
        (performance.now() - startedAt) / 1000;

      console.log('HTTP status:', response.status);
      console.log('Response time:', responseTime, 'seconds');

      const responseText = await response.text();

      console.log('Raw server response:', responseText);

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
        result.success !== true &&
        result.success !== 'true'
      ) {
        throw new Error(
          result.message || 'ارسال توسط سرویس تأیید نشد.'
        );
      }

      const totalTime =
        (performance.now() - startedAt) / 1000;

      console.log('Total submission time:', totalTime, 'seconds');

      showStatus(
        'success',
        'درخواست شما با موفقیت ارسال شد. زمان پاسخ: ' +
          totalTime.toFixed(2) + ' ثانیه.',
        'Your request was sent successfully. Response time: ' +
          totalTime.toFixed(2) + ' seconds.'
      );

      form.reset();

    } catch (error) {
      const totalTime =
        (performance.now() - startedAt) / 1000;

      console.error('VARENDIX form error:', error);
      console.error('Elapsed time:', totalTime, 'seconds');

      let faMessage;
      let enMessage;

      if (error instanceof TypeError) {
        faMessage =
          'خطای ارتباط شبکه. زمان انتظار: ' +
          totalTime.toFixed(2) + ' ثانیه.';

        enMessage =
          'Network connection error. Elapsed time: ' +
          totalTime.toFixed(2) + ' seconds.';
      } else {
        faMessage =
          'خطای ارسال: ' + error.message;

        enMessage =
          'Submission error: ' + error.message;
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
}
```
