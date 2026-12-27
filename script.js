```javascript
const toggle = document.getElementById('langToggle');
let english = false;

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

// Show confirmation after returning from FormSubmit
const formStatus = document.getElementById('formStatus');

const params = new URLSearchParams(window.location.search);

if (params.get('sent') === '1' && formStatus) {
  formStatus.hidden = false;
  formStatus.style.color = '#15803d';

  formStatus.textContent = english
    ? 'Your request was successfully submitted.'
    : 'درخواست شما با موفقیت ارسال شد.';
}
```
