'use strict';

// ------------------------------
// Language
// ------------------------------
const toggle = document.getElementById('langToggle');
let english = false;

function setLanguage() {
  document.querySelectorAll('[data-fa]').forEach(element => {
    element.textContent = english
      ? (element.dataset.en || element.dataset.fa)
      : element.dataset.fa;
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

// ------------------------------
// Footer year
// ------------------------------
const yearElement = document.getElementById('year');

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// ------------------------------
// Contact form
// ------------------------------
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

function showStatus(kind, fa, en) {
  if (!formStatus) return;

  const colors = {
    sending: '#0b1c2d',
    success: '#15803d',
    error: '#b91c1c'
  };

  formStatus.style.color = colors[kind] || '#0b1c2d';
  formStatus.hidden = false;
  formStatus.textContent = english ? en : fa;
}

if (contactForm) {
  contactForm.addEventListener('submit', async event => {
    event.preventDefault();

    const form = event.currentTarget;
    const submitBtn = form.querySelector('button[type="submit"]');

    const companyField = form.elements.namedItem('company');
    const replyField = form.elements.namedItem('reply');
    const messageField = form.elements.namedItem('message');

    const company = companyField ? companyField.value.trim() : '';
    const reply = replyField ? replyField.value.trim() : '';
    const message = messageField ? messageField.value.trim() : '';

    // Required fields
    if (!reply || !message) {
      showStatus(
        'error',
        'لطفاً فیلدهای الزامی را پر کنید.',
        'Please fill in the required fields.'
      );
      return;
    }

    // Basic length checks
    if (reply.length > 200 || message.length > 10000) {
      showStatus(
        'error',
        'طول اطلاعات واردشده بیش از حد مجاز است.',
        'The submitted information is too long.'
      );
      return;
    }

    const originalButtonText = submitBtn
      ? submitBtn.textContent
      : '';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = english ? 'Sending...' : 'در حال ارسال...';
    }

    showStatus(
      'sending',
      'در حال ارسال پیام، لطفاً صبر کنید...',
      'Sending your message, please wait...'
    );

    // A simple URL-encoded request instead of JSON.
    // This avoids the JSON Content-Type preflight in normal cases.
    const requestData = new URLSearchParams();

    requestData.append('company', company);
    requestData.append('Contact', reply);
    requestData.append('message', message);
    requestData.append('_subject', 'VARENDIX website inquiry');
    requestData.append('_template', 'table');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(
        'https://formsubmit.co/ajax/digitale701@gmail.com',
        {
          method: 'POST',
          headers: {
            'Accept': 'application/json'
          },
          body: requestData,
          signal: controller.signal
        }
      );

      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          'پاسخ معتبر از سرویس ارسال دریافت نشد.'
        );
      }

      if (!response.ok) {
        throw new Error(
          result.message || result.error || `HTTP ${response.status}`
        );
      }

      // Only show success when the service explicitly confirms it.
      const confirmed =
        result.success === true ||
        result.success === 'true';

      if (!confirmed) {
        throw new Error(
          result.message || result.error || 'ارسال توسط سرویس تأیید نشد.'
        );
      }

      showStatus(
        'success',
        'پیام شما با موفقیت ارسال شد.',
        'Your message has been sent successfully.'
      );

      form.reset();

    } catch (error) {
      let errorMessage;

      if (error.name === 'AbortError') {
        errorMessage = english
          ? 'Connection timed out. Please try again.'
          : 'زمان ارتباط به پایان رسید. لطفاً دوباره تلاش کنید.';
      } else {
        errorMessage = error.message || String(error);
      }

      showStatus(
        'error',
        'ارسال انجام نشد: ' + errorMessage,
        'Message was not sent: ' + errorMessage
      );

    } finally {
      clearTimeout(timeoutId);

      if (submitBtn) {
        submitBtn.disabled = false;

        if (submitBtn.dataset.fa || submitBtn.dataset.en) {
          submitBtn.textContent = english
            ? (submitBtn.dataset.en || submitBtn.dataset.fa)
            : submitBtn.dataset.fa;
        } else {
          submitBtn.textContent = originalButtonText;
        }
      }
    }
  });
}
