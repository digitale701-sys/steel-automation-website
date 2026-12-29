(() => {
  'use strict';

  const WEB3FORMS_ACCESS_KEY = '408a8390-a696-4557-85ba-dad28734e2d9';
  const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
  const REQUEST_TIMEOUT_MS = 45000;

  const languageButton = document.getElementById('langToggle');
  const form = document.getElementById('contactForm');
  const statusElement = document.getElementById('formStatus');
  const yearElement = document.getElementById('year');

  let isEnglish = document.documentElement.lang === 'en';
  let isSubmitting = false;
  let currentStatus = '';

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  function setLanguage() {
    document.querySelectorAll('[data-fa][data-en]').forEach((element) => {
      element.textContent = isEnglish ? element.dataset.en : element.dataset.fa;
    });

    document.documentElement.lang = isEnglish ? 'en' : 'fa';
    document.documentElement.dir = isEnglish ? 'ltr' : 'rtl';
    document.body.classList.toggle('en', isEnglish);

    if (languageButton) {
      languageButton.textContent = isEnglish ? 'FA' : 'EN';
      languageButton.setAttribute(
        'aria-label',
        isEnglish ? 'Switch to Persian' : 'تغییر زبان به انگلیسی'
      );
    }

    if (form) {
      const companyInput = form.querySelector('[name="company"]');
      const replyInput = form.querySelector('[name="reply"]');
      const messageInput = form.querySelector('[name="message"]');
      const submitButton = form.querySelector('button[type="submit"]');

      if (companyInput) {
        companyInput.placeholder = isEnglish ? 'Company name' : 'نام شرکت';
      }

      if (replyInput) {
        replyInput.placeholder = isEnglish
          ? 'Email address or phone number'
          : 'ایمیل یا شماره تماس';
      }

      if (messageInput) {
        messageInput.placeholder = isEnglish
          ? 'Briefly describe your technical requirement'
          : 'شرح کوتاهی از نیاز فنی شما';
      }

      if (submitButton && !isSubmitting) {
        submitButton.textContent = isEnglish
          ? (submitButton.dataset.en || 'Send Inquiry')
          : (submitButton.dataset.fa || 'ارسال درخواست');
      }
    }

    if (currentStatus) {
      showStatus(currentStatus);
    }
  }

  function showStatus(type, extraMessage = '') {
    if (!statusElement) return;

    const messages = {
      sending: isEnglish
        ? 'Sending your message securely…'
        : 'در حال ارسال امن پیام شما…',

      success: isEnglish
        ? 'Your message has been sent successfully. Thank you for contacting VARENDIX.'
        : 'پیام شما با موفقیت ارسال شد. از تماس شما با VARENDIX سپاسگزاریم.',

      error: isEnglish
        ? 'The message was not accepted by the email service. Your text is still here. Please try again.'
        : 'سرویس ارسال، پیام را نپذیرفت. متن شما پاک نشده است؛ لطفاً خطا را بررسی و دوباره تلاش کنید.',

      timeout: isEnglish
        ? 'The server did not respond in time. Your text has been kept. Check your inbox before retrying to avoid sending a duplicate.'
        : 'سرور به‌موقع پاسخ نداد و متن شما حفظ شده است. پیش از تلاش دوباره، ایمیل را بررسی کنید تا پیام تکراری ارسال نشود.'
    };

    const colors = {
      sending: {
        text: '#155e75',
        background: '#ecfeff',
        border: '#a5f3fc'
      },
      success: {
        text: '#166534',
        background: '#f0fdf4',
        border: '#bbf7d0'
      },
      error: {
        text: '#991b1b',
        background: '#fef2f2',
        border: '#fecaca'
      },
      timeout: {
        text: '#92400e',
        background: '#fffbeb',
        border: '#fde68a'
      }
    };

    currentStatus = type;
    statusElement.dataset.type = type;
    statusElement.textContent = extraMessage || messages[type] || messages.error;
    statusElement.hidden = false;

    statusElement.setAttribute(
      'role',
      type === 'error' || type === 'timeout' ? 'alert' : 'status'
    );

    const color = colors[type] || colors.error;

    Object.assign(statusElement.style, {
      display: 'block',
      marginTop: '14px',
      padding: '12px 14px',
      border: `1px solid ${color.border}`,
      borderRadius: '10px',
      color: color.text,
      background: color.background,
      lineHeight: '1.8',
      fontSize: '0.92rem'
    });
  }

  function setSubmitting(value) {
    isSubmitting = value;

    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    if (!submitButton) return;

    submitButton.disabled = value;
    submitButton.setAttribute('aria-busy', value ? 'true' : 'false');
    submitButton.style.opacity = value ? '0.7' : '';
    submitButton.style.cursor = value ? 'wait' : '';

    submitButton.textContent = value
      ? (isEnglish ? 'Sending…' : 'در حال ارسال…')
      : (isEnglish
          ? (submitButton.dataset.en || 'Send Inquiry')
          : (submitButton.dataset.fa || 'ارسال درخواست'));
  }

  if (languageButton) {
    languageButton.addEventListener('click', () => {
      isEnglish = !isEnglish;
      setLanguage();
    });
  }

  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (isSubmitting) return;
      if (!form.reportValidity()) return;

      const companyInput = form.querySelector('[name="company"]');
      const replyInput = form.querySelector('[name="reply"]');
      const messageInput = form.querySelector('[name="message"]');

      if (
        !replyInput ||
        !replyInput.value.trim() ||
        !messageInput ||
        !messageInput.value.trim()
      ) {
        showStatus('error');
        return;
      }

      const formData = new FormData(form);

      formData.set('access_key', WEB3FORMS_ACCESS_KEY);
      formData.set('subject', 'New VARENDIX Website Inquiry');
      formData.set('from_name', 'VARENDIX Website');

      formData.set(
        'company',
        companyInput ? companyInput.value.trim() : ''
      );

      formData.set('contact_details', replyInput.value.trim());
      formData.set('message', messageInput.value.trim());

      // Use email as Reply-To only when the visitor
      // actually enters an email address.

      const contactValue = replyInput.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (emailPattern.test(contactValue)) {
        formData.set('email', contactValue);
      } else {
        formData.delete('email');
      }

      const controller = new AbortController();

      const timeoutId = window.setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS
      );

      setSubmitting(true);
      showStatus('sending');

      try {
        const response = await fetch(WEB3FORMS_ENDPOINT, {
          method: 'POST',
          body: formData,
          headers: {
            Accept: 'application/json'
          },
          signal: controller.signal
        });

        let result;

        try {
          result = await response.json();
        } catch (_parseError) {
          throw new Error(
            `The email service returned an unreadable response (HTTP ${response.status}).`
          );
        }

        if (!response.ok || result.success !== true) {
          const serviceMessage =
            result.message ||
            (result.body && result.body.message) ||
            `HTTP ${response.status}`;

          throw new Error(serviceMessage);
        }

        // Clear form only after confirmed service success.
        form.reset();
        showStatus('success');

      } catch (error) {
        console.error('VARENDIX Web3Forms submission error:', error);

        if (error.name === 'AbortError') {
          showStatus('timeout');
        } else {
          const detail = error && error.message
            ? error.message
            : 'Unknown error';

          showStatus(
            'error',
            isEnglish
              ? `The message could not be sent. Your text is still here. Service detail: ${detail}`
              : `ارسال پیام انجام نشد و متن شما حفظ شده است. جزئیات خطا: ${detail}`
          );
        }

      } finally {
        window.clearTimeout(timeoutId);
        setSubmitting(false);
      }
    });
  }

  setLanguage();

})();
