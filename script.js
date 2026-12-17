/**
 * BytePath Computer Centre - Interactive behaviour
 * Handles: sticky header, mobile nav, smooth scrolling,
 * course filtering, animated counters, testimonial slider,
 * contact form validation, and scroll reveal.
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------
   * 1. STICKY HEADER
   * ------------------------------------------ */
  const header = document.getElementById('site-header');

  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  /* ------------------------------------------
   * 2. MOBILE NAVIGATION
   * ------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  function openMenu() {
    menuToggle.classList.add('active');
    navMenu.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    menuToggle.classList.remove('active');
    navMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close menu when a nav link is clicked
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      const isOpen = navMenu.classList.contains('open');
      if (!isOpen) return;
      const withinHeader = header.contains(e.target);
      if (!withinHeader) {
        closeMenu();
      }
    });

    // Reset menu state on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 980) {
          closeMenu();
        }
      }, 100);
    });
  }

  /* ------------------------------------------
   * 3. SMOOTH SCROLL WITH HEADER OFFSET
   * ------------------------------------------ */
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 90;
  }

  function smoothScrollTo(targetSelector) {
    const target = document.querySelector(targetSelector);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: 'smooth'
    });
  }

  // Handle all in-page anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        smoothScrollTo(href);
        // Update hash without jump
        history.pushState(null, '', href);
      }
    });
  });

  /* ------------------------------------------
   * 4. ACTIVE NAV LINK ON SCROLL
   * ------------------------------------------ */
  const sections = document.querySelectorAll('section[id]');

  function updateActiveLink() {
    const scrollPos = window.scrollY + getHeaderOffset() + 120;
    let currentId = '';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.getAttribute('id');
      }
    });

    // Also handle the hero which is inside <main id="home">
    const homeMain = document.getElementById('home');
    if (homeMain) {
      const homeTop = homeMain.offsetTop;
      const homeHeight = homeMain.offsetHeight;
      if (scrollPos >= homeTop && scrollPos < homeTop + 200) {
        currentId = 'home';
      }
    }

    navLinks.forEach((link) => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === '#' + currentId) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  /* ------------------------------------------
   * 5. COURSE FILTERING
   * ------------------------------------------ */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const courseCards = document.querySelectorAll('.course-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      // Update active button
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter cards
      courseCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const matches = filter === 'all' || category === filter;

        if (matches) {
          card.classList.remove('is-hidden');
          // Re-trigger a small animation
          card.style.animation = 'none';
          // Force reflow
          void card.offsetHeight;
          card.style.animation = 'fadeInUp 0.45s ease forwards';
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });

  /* ------------------------------------------
   * 6. COURSE ENQUIRY LINK -> PREFILL FORM
   * ------------------------------------------ */
  const courseLinks = document.querySelectorAll('.course-link[data-course], .course-link-footer[data-course]');
  const courseSelect = document.getElementById('course-select');

  courseLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const courseName = link.getAttribute('data-course');
      if (courseSelect && courseName) {
        // Find matching option
        const options = Array.from(courseSelect.options);
        const match = options.find((opt) => opt.value === courseName);
        if (match) {
          courseSelect.value = courseName;
        } else {
          // Add a temporary option if not found
          const newOption = document.createElement('option');
          newOption.value = courseName;
          newOption.textContent = courseName;
          newOption.selected = true;
          courseSelect.appendChild(newOption);
        }
        // Add a little highlight effect to the form
        const formWrapper = document.querySelector('.contact-form-wrap');
        if (formWrapper) {
          formWrapper.classList.add('highlight');
          setTimeout(() => formWrapper.classList.remove('highlight'), 1200);
        }
      }
    });
  });

  /* ------------------------------------------
   * 7. ANIMATED COUNTERS
   * ------------------------------------------ */
  const counters = document.querySelectorAll('.counter');
  let countersStarted = false;

  function easeOutQuad(t) {
    return t * (2 - t);
  }

  function animateCounters() {
    counters.forEach((counter) => {
      const target = parseInt(counter.getAttribute('data-target'), 10) || 0;
      const duration = 1800;
      const startTime = performance.now();

      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutQuad(progress);
        const value = Math.floor(eased * target);
        counter.textContent = value.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          counter.textContent = target.toLocaleString();
        }
      }

      requestAnimationFrame(update);
    });
  }

  function checkCounters() {
    if (countersStarted) return;
    const statsSection = document.getElementById('stats');
    if (!statsSection) return;
    const rect = statsSection.getBoundingClientRect();
    const inView = rect.top < window.innerHeight - 80 && rect.bottom > 0;
    if (inView) {
      countersStarted = true;
      animateCounters();
    }
  }

  window.addEventListener('scroll', checkCounters, { passive: true });
  checkCounters();

  /* ------------------------------------------
   * 8. TESTIMONIAL SLIDER
   * ------------------------------------------ */
  const track = document.getElementById('testimonial-track');
  const slides = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');
  const dotsContainer = document.getElementById('testimonial-dots');

  let currentSlide = 0;
  let slidesPerView = 1;
  let totalPages = 1;
  let autoSlideTimer = null;

  function computeSlidesPerView() {
    const width = window.innerWidth;
    if (width <= 680) return 1;
    if (width <= 1024) return 2;
    return 3;
  }

  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === currentSlide ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to testimonial group ' + (i + 1));
      dot.addEventListener('click', () => {
        goToSlide(i);
        resetAutoSlide();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function updateSlider() {
    if (!track || slides.length === 0) return;
    slidesPerView = computeSlidesPerView();
    totalPages = Math.max(1, Math.ceil(slides.length - slidesPerView + 1));

    // Clamp currentSlide
    if (currentSlide > totalPages - 1) currentSlide = totalPages - 1;
    if (currentSlide < 0) currentSlide = 0;

    // Calculate translate
    const cardWidth = slides[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const offset = currentSlide * (cardWidth + gap);
    track.style.transform = 'translateX(-' + offset + 'px)';

    // Update dots
    buildDots();

    // Update buttons
    if (prevBtn) prevBtn.disabled = currentSlide === 0;
    if (nextBtn) nextBtn.disabled = currentSlide >= totalPages - 1;
  }

  function goToSlide(index) {
    currentSlide = index;
    updateSlider();
  }

  function nextSlide() {
    if (currentSlide < totalPages - 1) {
      currentSlide++;
    } else {
      currentSlide = 0; // loop back
    }
    updateSlider();
  }

  function prevSlide() {
    if (currentSlide > 0) {
      currentSlide--;
    } else {
      currentSlide = totalPages - 1;
    }
    updateSlider();
  }

  function startAutoSlide() {
    stopAutoSlide();
    autoSlideTimer = setInterval(() => {
      nextSlide();
    }, 5000);
  }

  function stopAutoSlide() {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  }

  function resetAutoSlide() {
    stopAutoSlide();
    startAutoSlide();
  }

  if (track && slides.length > 0) {
    // Initial setup
    updateSlider();
    startAutoSlide();

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoSlide();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoSlide();
      });
    }

    // Pause on hover
    const slider = document.getElementById('testimonial-slider');
    if (slider) {
      slider.addEventListener('mouseenter', stopAutoSlide);
      slider.addEventListener('mouseleave', startAutoSlide);
    }

    // Handle resize
    let sliderResizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(sliderResizeTimer);
      sliderResizeTimer = setTimeout(() => {
        updateSlider();
      }, 150);
    });

    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
      stopAutoSlide();
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].clientX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
      }
      resetAutoSlide();
    }, { passive: true });
  }

  /* ------------------------------------------
   * 9. CONTACT FORM
   * ------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  function showError(fieldId, message) {
    const errorEl = document.getElementById('err-' + fieldId);
    const field = document.getElementById(fieldId);
    if (errorEl) errorEl.textContent = message;
    if (field) field.classList.toggle('has-error', !!message);
  }

  function clearErrors() {
    ['name', 'phone', 'email', 'course', 'message'].forEach((id) => showError(id, ''));
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    // Accepts digits, spaces, +, -, parentheses; at least 8 digits
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 8 && digits.length <= 15;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();
      if (formFeedback) {
        formFeedback.textContent = '';
        formFeedback.className = 'form-feedback';
      }

      const name = document.getElementById('name').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const email = document.getElementById('email').value.trim();
      const course = document.getElementById('course-select').value;
      const message = document.getElementById('message').value.trim();

      let isValid = true;

      if (name.length < 2) {
        showError('name', 'Please enter your full name.');
        isValid = false;
      }

      if (!phone) {
        showError('phone', 'Please enter your phone number.');
        isValid = false;
      } else if (!isValidPhone(phone)) {
        showError('phone', 'Please enter a valid phone number.');
        isValid = false;
      }

      if (email && !isValidEmail(email)) {
        showError('email', 'Please enter a valid email address.');
        isValid = false;
      }

      if (!course) {
        showError('course', 'Please select a course or service.');
        isValid = false;
      }

      if (message.length < 10) {
        showError('message', 'Please write a short message (at least 10 characters).');
        isValid = false;
      }

      if (!isValid) {
        if (formFeedback) {
          formFeedback.textContent = 'Please fix the highlighted fields and try again.';
          formFeedback.className = 'form-feedback error';
        }
        return;
      }

      // Simulate successful submission
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending...';
      }

      setTimeout(() => {
        if (formFeedback) {
          formFeedback.textContent = 'Thank you, ' + name.split(' ')[0] + '! Your enquiry has been received. We will get back to you soon.';
          formFeedback.className = 'form-feedback success';
        }
        contactForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Send Enquiry <svg class="btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        }

        // Auto-hide success message after a while
        setTimeout(() => {
          if (formFeedback) {
            formFeedback.textContent = '';
            formFeedback.className = 'form-feedback';
          }
        }, 8000);
      }, 900);
    });

    // Clear field error on input
    ['name', 'phone', 'email', 'course-select', 'message'].forEach((id) => {
      const field = document.getElementById(id);
      if (!field) return;
      const eventType = field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(eventType, () => {
        const errorKey = id === 'course-select' ? 'course' : id;
        showError(errorKey, '');
      });
    });
  }

  /* ------------------------------------------
   * 10. SCROLL REVEAL
   * ------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');

  function revealOnScroll() {
    const windowHeight = window.innerHeight;
    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < windowHeight - 80) {
        el.classList.add('visible');
      }
    });
  }

  // Use IntersectionObserver for better performance
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    window.addEventListener('scroll', revealOnScroll, { passive: true });
    revealOnScroll();
  }

  /* ------------------------------------------
   * 11. SET CURRENT YEAR IN FOOTER
   * ------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});