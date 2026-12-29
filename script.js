(() => {
  'use strict';

  const EMAIL = 'digitale701@gmail.com';
  const ENDPOINT = `https://formsubmit.co/ajax/${EMAIL}`;
  const TIMEOUT = 25000;

  const toggle = document.getElementById('langToggle');
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  const year = document.getElementById('year');

  let english = false;
  let sending = false;

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Language settings
  function setLanguage() {

    document.querySelectorAll('[data-fa][data-en]').forEach(el => {
      el.textContent = english ? el.dataset.en : el.dataset.fa;
    });

    document.documentElement.lang = english ? 'en' : 'fa';
    document.documentElement.dir = english ? 'ltr' : 'rtl';

    document.body.classList.toggle('en', english);

    if (toggle) {
      toggle.textContent = english ? 'FA' : 'EN';
    }

    if (form) {
      const company = form.querySelector('[name="company"]');
      const reply = form.querySelector('[name="reply"]');
      const message = form.querySelector('[name="message"]');

      if (company) {
        company.placeholder = english
          ? 'Company name'
          : 'نام شرکت';
      }

      if (reply) {
        reply.placeholder = english
          ? 'Email address or phone number'
          : 'ایمیل یا شماره تماس';
      }

      if (message) {
        message.placeholder = english
          ? 'Describe your technical requirement'
          : 'شرح کوتاهی از نیاز فنی شما';
      }

      const button = form.querySelector('[type="submit"]');

      if (button && !sending) {
        button.textContent = english
          ? 'Send Inquiry'
          : 'ارسال درخواست';
      }
    }

    if (status && status.dataset.type) {
      showStatus(status.dataset.type);
    }
  }

  if (toggle) {
    toggle.addEventListener('click', () => {
      english = !english;
      setLanguage();
    });
  }

  // Status messages
  function showStatus(type) {

    if (!status) return;

    const messages = {

      sending: english
        ? 'Sending your message...'
        : 'در حال ارسال پیام شما...',

      success: english
        ? 'Your message was sent successfully. Thank you for contacting VARENDIX.'
        : 'پیام شما با موفقیت ارسال شد. از تماس شما با VARENDIX سپاسگزاریم.',

      error: english
        ? 'Message could not be sent. Please check your internet connection and try again.'
        : 'ارسال پیام انجام نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.',

      timeout: english
        ? 'Server response timed out. Please try again.'
        : 'پاسخی از سرور دریافت نشد. لطفاً دوباره تلاش کنید.'
    };

    const colors = {
      sending: ['#155e75', '#ecfeff', '#a5f3fc'],
      success: ['#166534', '#f0fdf4', '#bbf7d0'],
      error: ['#991b1b', '#fef2f2', '#fecaca'],
      timeout: ['#92400e', '#fffbeb', '#fde68a']
    };

    const color = colors[type] || colors.error;

    status.dataset.type = type;
    status.textContent = messages[type];
    status.hidden = false;

    Object.assign(status.style, {
      display: 'block',
      marginTop: '14px',
      padding: '12px 14px',
      border: `1px solid ${color[2]}`,
      borderRadius: '10px',
      color: color[0],
      background: color[1],
      lineHeight: '1.8',
      fontSize: '0.92rem'
    });
  }

  // Button state
  function setSending(value) {

    sending = value;

    if (!form) return;

    const button = form.querySelector('[type="submit"]');

    if (!button) return;

    button.disabled = value;
    button.style.opacity = value ? '0.7' : '';
    button.style.cursor = value ? 'wait' : '';

    button.textContent = value
      ? (english ? 'Sending...' : 'در حال ارسال...')
      : (english ? 'Send Inquiry' : 'ارسال درخواست');
  }

  // Contact form
  if (form) {

    form.addEventListener('submit', async event => {

      event.preventDefault();

      if (sending) return;

      if (!form.reportValidity()) return;

      const reply = form.querySelector('[name="reply"]');
      const message = form.querySelector('[name="message"]');

      if (!reply || !reply.value.trim() ||
          !message || !message.value.trim()) {

        showStatus('error');
        return;
      }

      const data = new FormData(form);

      data.set('_subject', 'New VARENDIX Website Inquiry');
      data.set('_template', 'table');
      data.set('_captcha', 'false');

      data.set('Website', window.location.href);
      data.set('Language', english ? 'English' : 'Persian');

      const controller = new AbortController();

      const timer = setTimeout(() => {
        controller.abort();
      }, TIMEOUT);

      setSending(true);
      showStatus('sending');

      try {

        const response = await fetch(ENDPOINT, {
          method: 'POST',
          body: data,
          headers: {
            Accept: 'application/json'
          },
          signal: controller.signal
        });

        const result = await response.json();

        if (!response.ok ||
            (result.success !== true &&
             result.success !== 'true')) {

          throw new Error('Email delivery request failed');
        }

        form.reset();

        showStatus('success');

      } catch (error) {

        console.error('VARENDIX form error:', error);

        if (error.name === 'AbortError') {
          showStatus('timeout');
        } else {
          showStatus('error');
        }

      } finally {

        clearTimeout(timer);
        setSending(false);

      }

    });

  }

  // Initial setup
  setLanguage();

})();
