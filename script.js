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
document.getElementById('contactForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitBtn = form.querySelector('button[type="submit"]');
  const company = form.company.value.trim();
  const reply = form.reply.value.trim();
  const message = form.message.value.trim();
  if (!company || !reply || !message) {
    alert(english ? 'Please fill in all required fields.' : 'لطفاً تمام فیلدهای الزامی را پر کنید.');
    return;
  }
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.dataset.originalText = submitBtn.textContent;
    submitBtn.textContent = english ? 'Sending…' : 'در حال ارسال…';
  }
  try {
    const response = await fetch('https://formsubmit.co/ajax/digitale701@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        company: company,
        email: reply,
        message: message,
        _subject: 'VARENDIX website inquiry',
        _template: 'table',
        _captcha: 'true',
        _replyto: reply
      })
    });
    if (response.ok) {
      alert(english ? 'Your message has been sent successfully!' : 'پیام شما با موفقیت ارسال شد!');
      form.reset();
    } else {
      throw new Error('Server responded with error');
    }
  } catch (error) {
    alert(english ? 'Failed to send your message. Please try again.' : 'ارسال پیام ناموفق بود. لطفاً دوباره تلاش کنید.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      if (submitBtn.dataset.originalText) {
        submitBtn.textContent = submitBtn.dataset.originalText;
      }
    }
  }
});
