/*
================================================================
  Taste Haven Restaurant - Custom JavaScript
================================================================
*/

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // 1. Sticky Navbar & Active Navigation Highlight
  // ============================================================
  const navbar = document.querySelector('.navbar');
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    // Toggle sticky navbar background
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Highlight active section link in navigation
    let currentSection = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (pageYOffset >= (sectionTop - 150)) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  });

  // Close mobile navbar on nav-link click
  const navbarCollapse = document.querySelector('.navbar-collapse');
  const navbarToggler = document.querySelector('.navbar-toggler');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navbarCollapse.classList.contains('show')) {
        navbarToggler.click();
      }
    });
  });


  // ============================================================
  // 2. Scroll Reveal Animation
  // ============================================================
  const revealElements = document.querySelectorAll('.reveal');

  const checkReveal = () => {
    const triggerBottom = (window.innerHeight / 5) * 4;
    revealElements.forEach(element => {
      const elementTop = element.getBoundingClientRect().top;
      if (elementTop < triggerBottom) {
        element.classList.add('active');
      } else {
        element.classList.remove('active'); // Optional: removes class when scrolling back up
      }
    });
  };

  window.addEventListener('scroll', checkReveal);
  // Initial check on load
  checkReveal();


  // ============================================================
  // 3. Featured Menu Filtering (Interactive Tabs)
  // ============================================================
  const tabButtons = document.querySelectorAll('.menu-tab-btn');
  const menuCards = document.querySelectorAll('.menu-col');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Remove active class from all buttons
      tabButtons.forEach(btn => btn.classList.remove('active'));
      // Add active class to clicked button
      button.classList.add('active');

      const filterValue = button.getAttribute('data-filter');

      menuCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'block';
          // Add a subtle fade-in transition
          card.style.animation = 'fadeIn 0.5s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });


  // ============================================================
  // 4. Reservation Form Validation & Handling
  // ============================================================
  const reservationForm = document.getElementById('reservationForm');
  const successModalElement = document.getElementById('successModal');
  const successModal = successModalElement ? new bootstrap.Modal(successModalElement) : null;

  // Validation configurations
  const validationRules = {
    resName: {
      validate: value => value.trim().length >= 2,
      errorMsg: 'Please enter your name (at least 2 characters).'
    },
    resEmail: {
      validate: value => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(value.trim());
      },
      errorMsg: 'Please enter a valid email address.'
    },
    resPhone: {
      validate: value => {
        const regex = /^\d{10}$/; // Simple 10-digit validation
        return regex.test(value.trim().replace(/[-\s()]/g, ''));
      },
      errorMsg: 'Please enter a valid 10-digit phone number.'
    },
    resDate: {
      validate: value => {
        if (!value) return false;
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return selectedDate >= today;
      },
      errorMsg: 'Please select a date (today or in the future).'
    },
    resTime: {
      validate: value => {
        if (!value) return false;
        // Business hours: 11:00 AM (11:00) to 10:00 PM (22:00)
        const [hours, minutes] = value.split(':').map(Number);
        return (hours >= 11 && (hours < 22 || (hours === 22 && minutes === 0)));
      },
      errorMsg: 'Reservations are only available between 11:00 AM and 10:00 PM.'
    },
    resGuests: {
      validate: value => {
        const num = Number(value);
        return Number.isInteger(num) && num >= 1 && num <= 20;
      },
      errorMsg: 'Please select a valid guest count (1 - 20 guests).'
    }
  };

  // Setup input listeners for real-time validation
  Object.keys(validationRules).forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;

    input.addEventListener('input', () => {
      validateField(input);
    });

    input.addEventListener('change', () => {
      validateField(input);
    });
  });

  const validateField = (input) => {
    const rule = validationRules[input.id];
    if (!rule) return true;

    const isValid = rule.validate(input.value);
    const feedbackDiv = input.nextElementSibling;

    if (isValid) {
      input.classList.remove('is-invalid');
      input.classList.add('is-valid');
      if (feedbackDiv && feedbackDiv.classList.contains('invalid-feedback-custom')) {
        feedbackDiv.textContent = '';
      }
      return true;
    } else {
      input.classList.remove('is-valid');
      input.classList.add('is-invalid');
      if (feedbackDiv && feedbackDiv.classList.contains('invalid-feedback-custom')) {
        feedbackDiv.textContent = rule.errorMsg;
      }
      return false;
    }
  };

  // Form submission handler
  if (reservationForm) {
    reservationForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let formIsValid = true;
      const fields = Object.keys(validationRules);

      fields.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
          const isValid = validateField(input);
          if (!isValid) {
            formIsValid = false;
          }
        }
      });

      if (formIsValid) {
        // Prepare summary data to display in the success modal
        const nameVal = document.getElementById('resName').value;
        const dateVal = document.getElementById('resDate').value;
        const timeVal = document.getElementById('resTime').value;
        const guestsVal = document.getElementById('resGuests').value;

        // format date
        const formattedDate = new Date(dateVal).toLocaleDateString('en-US', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        // format time
        const [hours, minutes] = timeVal.split(':');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHours = hours % 12 || 12;
        const formattedTime = `${formattedHours}:${minutes} ${ampm}`;

        const summaryHTML = `
          <p>Thank you for choosing Taste Haven, <strong>${nameVal}</strong>!</p>
          <p>We are delighted to confirm your reservation details:</p>
          <div class="mt-3 p-3 bg-dark text-white rounded border border-warning text-start" style="font-size:0.95rem;">
            <div class="mb-2"><i class="fas fa-calendar-alt text-warning me-2"></i> <strong>Date:</strong> ${formattedDate}</div>
            <div class="mb-2"><i class="fas fa-clock text-warning me-2"></i> <strong>Time:</strong> ${formattedTime}</div>
            <div class="mb-2"><i class="fas fa-users text-warning me-2"></i> <strong>Guests:</strong> ${guestsVal} ${guestsVal == 1 ? 'Person' : 'People'}</div>
          </div>
          <p class="mt-3" style="font-size: 0.85rem; color: #FFF8E1;">A confirmation email and SMS have been sent with these details. We look forward to serving you!</p>
        `;

        const modalSummary = document.getElementById('reservationSummary');
        if (modalSummary) {
          modalSummary.innerHTML = summaryHTML;
        }

        // Show Success Modal
        if (successModal) {
          successModal.show();
        }

        // Reset form
        reservationForm.reset();
        fields.forEach(id => {
          const input = document.getElementById(id);
          if (input) {
            input.classList.remove('is-valid', 'is-invalid');
          }
        });
      } else {
        // Focus first invalid element
        const firstInvalid = reservationForm.querySelector('.is-invalid');
        if (firstInvalid) {
          firstInvalid.focus();
        }
      }
    });
  }


  // ============================================================
  // 5. Gallery Lightbox Modal
  // ============================================================
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxModalElement = document.getElementById('lightboxModal');
  const lightboxModalImg = document.getElementById('lightboxImage');
  const lightboxModalTitle = document.getElementById('lightboxTitle');
  const lightboxModalDesc = document.getElementById('lightboxDescription');
  const lightbox = lightboxModalElement ? new bootstrap.Modal(lightboxModalElement) : null;

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      const title = item.querySelector('h4').textContent;
      const desc = item.querySelector('p').textContent;

      if (img && lightboxModalImg) {
        lightboxModalImg.src = img.src;
        if (lightboxModalTitle) lightboxModalTitle.textContent = title;
        if (lightboxModalDesc) lightboxModalDesc.textContent = desc;
        if (lightbox) lightbox.show();
      }
    });
  });

});
