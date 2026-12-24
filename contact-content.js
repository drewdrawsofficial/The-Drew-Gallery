function phoneHref(phone) {
        return `tel:${phone.replace(/[^+\d]/g, '')}`;
      }

      async function loadContactContent() {
        try {
          const response = await fetch('content/contact.json', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
          if (!response.ok) return;

          const data = await response.json();
          document.querySelectorAll('[data-contact]').forEach((element) => {
            const key = element.getAttribute('data-contact');
            if (data[key]) element.textContent = data[key];
          });

          const email = document.querySelector('[data-contact-email]');
          if (email && /^[^\s?&#@]+@[^\s?&#@]+$/.test(data.email)) {
            email.textContent = data.email;
            email.href = `mailto:${data.email}`;
          }

          const phone = document.querySelector('[data-contact-phone]');
          if (phone && data.phone) {
            phone.textContent = data.phone;
            phone.href = phoneHref(data.phone);
          }

          const resumePlaceholder = document.querySelector('[data-resume-placeholder]');
          const resumeLink = document.querySelector('[data-resume-link]');
          if (resumePlaceholder && data.resume_button_label) {
            resumePlaceholder.textContent = data.resume_button_label;
          }

          if (resumeLink && resumePlaceholder && data.resume_file) {
            const file = new URL(data.resume_file, location.href);
            if (file.origin !== location.origin || !file.pathname.toLowerCase().endsWith('.pdf')) return;
            resumeLink.href = file.href;
            resumeLink.textContent = data.resume_button_label || 'View resume';
            resumeLink.hidden = false;
            resumePlaceholder.hidden = true;
          }
        } catch (error) {
          return;
        }
      }

      loadContactContent();
