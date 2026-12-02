/* Frontend-only enquiry form validation and demo confirmation state */
(() => {
  const initEnquiryForm = () => {
    const form = document.querySelector('[data-enquiry-form]');
    if (!form) return;

    const fields = {
      name: form.querySelector('#name'),
      email: form.querySelector('#email'),
      phone: form.querySelector('#phone'),
      role: form.querySelector('#role'),
      course: form.querySelector('#course'),
      message: form.querySelector('#message')
    };

    const resultBox = document.querySelector('[data-demo-result]');
    const summaryEl = document.querySelector('[data-demo-summary]');
    const resetBtn = document.querySelector('[data-demo-reset]');

    const setFieldError = (input, message) => {
      if (!input) return;
      const help = form.querySelector(`[data-error-for="${input.id}"]`);
      const hasError = Boolean(message);
      input.toggleAttribute('aria-invalid', hasError);
      if (help) help.textContent = message || '';
    };

    const validateField = (key) => {
      const el = fields[key];
      if (!el) return true;
      const val = el.value.trim();

      if (key === 'name') {
        if (!val) {
          setFieldError(el, 'Enter your full name.');
          return false;
        }
        if (val.length < 2) {
          setFieldError(el, 'Name must be at least 2 characters.');
          return false;
        }
        setFieldError(el, '');
        return true;
      }

      if (key === 'email') {
        if (!val) {
          setFieldError(el, 'Enter your email address.');
          return false;
        }
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
        if (!emailOk) {
          setFieldError(el, 'Enter a valid email such as name@example.com.');
          return false;
        }
        setFieldError(el, '');
        return true;
      }

      if (key === 'phone') {
        if (!val) {
          setFieldError(el, 'Enter your phone number.');
          return false;
        }
        const digits = val.replace(/\D/g, '');
        if (!/^[+\d\s()-]+$/.test(val) || digits.length === 0) {
          setFieldError(el, 'Phone number can contain digits, spaces and + only.');
          return false;
        }
        if (digits.length < 7 || digits.length > 15) {
          setFieldError(el, 'Phone number must include 7 to 15 digits.');
          return false;
        }
        setFieldError(el, '');
        return true;
      }

      if (key === 'course') {
        if (!val) {
          setFieldError(el, 'Select a program track.');
          return false;
        }
        setFieldError(el, '');
        return true;
      }

      return true;
    };

    ['name', 'email', 'phone', 'course'].forEach((key) => {
      const el = fields[key];
      if (!el) return;
      el.addEventListener('blur', () => {
        el.dataset.touched = 'true';
        validateField(key);
      });
      const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(eventName, () => {
        if (el.dataset.touched === 'true' || el.hasAttribute('aria-invalid')) {
          validateField(key);
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const order = ['name', 'email', 'phone', 'course'];
      let firstInvalid = null;

      order.forEach((key) => {
        if (fields[key]) fields[key].dataset.touched = 'true';
        const ok = validateField(key);
        if (!ok && !firstInvalid) firstInvalid = fields[key];
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (summaryEl && resultBox) {
        const roleText = fields.role ? fields.role.options[fields.role.selectedIndex].text : 'Learner';
        summaryEl.textContent =
          `Validated for ${fields.name.value.trim()} (${roleText}) regarding ${fields.course.value}. ` +
          `Frontend demo mode: no enquiry was transmitted to a backend server.`;
        form.hidden = true;
        resultBox.hidden = false;
        resultBox.focus();
      }
    });

    if (resetBtn && resultBox) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        Object.values(fields).forEach((el) => {
          if (!el) return;
          delete el.dataset.touched;
          setFieldError(el, '');
        });
        resultBox.hidden = true;
        form.hidden = false;
        if (fields.name) fields.name.focus();
      });
    }
  };

  window.addEventListener('DOMContentLoaded', initEnquiryForm);
})();
