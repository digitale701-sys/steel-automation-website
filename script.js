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
  document.title = english ? 'Industrial Automation & Steel Services' : 'خدمات اتوماسیون صنعتی و فولاد';
}
toggle.addEventListener('click', () => { english = !english; setLanguage(); });
document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('contactForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = encodeURIComponent('Industrial automation service inquiry');
  const body = encodeURIComponent(
    `Company: ${data.get('company') || '-'}\nContact: ${data.get('reply')}\n\nRequest:\n${data.get('message')}`
  );
  window.location.href = `mailto:digitale701@gmail.com?subject=${subject}&body=${body}`;
});
