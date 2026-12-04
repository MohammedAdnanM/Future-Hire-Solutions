/* ==========================================================
   FUTURE HIRE SOLUTION — LANDING PAGE INTERACTIONS
   ========================================================== */

(function () {
  const coursesMap = window.COURSES_DATA || {};
  const allCourses = Object.values(coursesMap);
  const CAROUSEL_INTERVAL_MS = 4500;

  const state = {
    filter: 'all',
    search: '',
    sort: 'featured',
    activeCourseId: null,
    carouselIndex: 0,
    carouselPaused: false,
    allModulesExpanded: false
  };

  let carouselTimer = null;

  // DOM References
  const coursesGrid = document.getElementById('coursesGrid');
  const emptyState = document.getElementById('emptyState');
  const catalogResultsMeta = document.getElementById('catalogResultsMeta');
  const searchInput = document.getElementById('courseSearchInput');
  const sortSelect = document.getElementById('courseSortSelect');
  const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const compareTableBody = document.getElementById('compareTableBody');

  // Spotlight Carousel Elements
  const spotlightCarousel = document.getElementById('spotlightCarousel');
  const spotlightTrack = document.getElementById('spotlightTrack');
  const carouselDots = document.getElementById('carouselDots');
  const carouselCounter = document.getElementById('carouselCounter');
  const carouselPrevBtn = document.getElementById('carouselPrevBtn');
  const carouselNextBtn = document.getElementById('carouselNextBtn');
  const carouselProgressBar = document.getElementById('carouselProgressBar');

  // Modal Elements
  const modalBackdrop = document.getElementById('courseModalBackdrop');
  const modalScrollBody = document.getElementById('modalScrollBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalBadge = document.getElementById('modalBadge');
  const modalRating = document.getElementById('modalRating');
  const modalImg = document.getElementById('modalImg');
  const modalCourseTitle = document.getElementById('modalCourseTitle');
  const modalOverview = document.getElementById('modalOverview');
  const modalLevel = document.getElementById('modalLevel');
  const modalModulesCount = document.getElementById('modalModulesCount');
  const modalTrack = document.getElementById('modalTrack');
  const modalMode = document.getElementById('modalMode');
  const modalCertification = document.getElementById('modalCertification');
  const modalEligibility = document.getElementById('modalEligibility');
  const modalRoles = document.getElementById('modalRoles');
  const modalTools = document.getElementById('modalTools');
  const modalModulesList = document.getElementById('modalModulesList');
  const toggleAllModulesBtn = document.getElementById('toggleAllModulesBtn');
  const modalFooterTitle = document.getElementById('modalFooterTitle');
  const modalFooterSub = document.getElementById('modalFooterSub');
  const modalEnrollBtn = document.getElementById('modalEnrollBtn');

  // Navigation & Global Enroll Triggers
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  const headerEnrollBtn = document.getElementById('headerEnrollBtn');
  const mobileEnrollBtn = document.getElementById('mobileEnrollBtn');
  const footerEnrollBtn = document.getElementById('footerEnrollBtn');

  function parseAlumniCount(ratingStr) {
    const match = String(ratingStr || '').match(/\(([\d,]+)\+/);
    if (!match) return 0;
    return parseInt(match[1].replace(/,/g, ''), 10) || 0;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function triggerEnroll(courseName) {
    if (typeof window.openEnrollmentForm === 'function') {
      window.openEnrollmentForm(courseName || 'General Inquiry');
    }
  }

  // Populate Hero Stats & Filter Counts Dynamically from COURSES_DATA
  function initCountsAndStats() {
    const totalPrograms = allCourses.length;
    const totalModules = allCourses.reduce((sum, c) => sum + (c.modules ? c.modules.length : 0), 0);
    const totalAlumni = allCourses.reduce((sum, c) => sum + parseAlumniCount(c.rating), 0);

    const statPrograms = document.getElementById('statPrograms');
    const statModules = document.getElementById('statModules');
    const statAlumni = document.getElementById('statAlumni');

    if (statPrograms) statPrograms.textContent = String(totalPrograms);
    if (statModules) statModules.textContent = String(totalModules);
    if (statAlumni) statAlumni.textContent = totalAlumni.toLocaleString('en-IN') + '+';

    const countAll = document.getElementById('countAll');
    const countTech = document.getElementById('countTech');
    const countData = document.getElementById('countData');
    const countBusiness = document.getElementById('countBusiness');

    if (countAll) countAll.textContent = String(totalPrograms);
    if (countTech) countTech.textContent = String(allCourses.filter((c) => c.category === 'tech').length);
    if (countData) countData.textContent = String(allCourses.filter((c) => c.category === 'data').length);
    if (countBusiness) countBusiness.textContent = String(allCourses.filter((c) => c.category === 'business').length);
  }

  // Build & Control Auto-Advancing Featured Program Carousel
  function renderSpotlightCarousel() {
    if (!spotlightTrack || !carouselDots || allCourses.length === 0) return;

    spotlightTrack.innerHTML = allCourses
      .map((course) => {
        const previewTools = (course.tools || []).slice(0, 5);
        return `
          <div class="spotlight-slide">
            <div class="spotlight-card-media">
              <img src="${escapeHtml(course.img)}" alt="${escapeHtml(course.title)} preview" />
              <div class="spotlight-card-overlay">
                <span class="spotlight-badge">${escapeHtml(course.icon)} ${escapeHtml(course.badge)}</span>
                <span class="spotlight-rating">★ ${escapeHtml(course.rating)}</span>
              </div>
            </div>
            <div class="spotlight-title-row">
              <h3>${escapeHtml(course.title)}</h3>
              <span class="spotlight-meta">${course.modules.length} Modules</span>
            </div>
            <p class="spotlight-desc">${escapeHtml(course.desc)}</p>
            <div class="spotlight-tools">
              ${previewTools.map((tool) => `<span class="spotlight-tool">${escapeHtml(tool)}</span>`).join('')}
            </div>
            <div class="spotlight-footer">
              <span class="spotlight-level-note">🎯 ${escapeHtml(course.level)}</span>
              <div class="spotlight-actions">
                <button type="button" class="btn btn-outline btn-sm" data-open-modal="${escapeHtml(course.id)}">
                  Syllabus
                </button>
                <button type="button" class="btn btn-primary btn-sm" data-enroll-course="${escapeHtml(course.formValue)}">
                  Enroll
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    carouselDots.innerHTML = allCourses
      .map(
        (course, idx) => `
          <button
            type="button"
            class="carousel-dot ${idx === 0 ? 'active' : ''}"
            data-slide-index="${idx}"
            role="tab"
            aria-label="Show ${escapeHtml(course.title)}"
            aria-selected="${idx === 0 ? 'true' : 'false'}"
          ></button>
        `
      )
      .join('');

    updateCarouselUI();
    startCarouselAutoplay();
  }

  function resetProgressBarAnimation() {
    if (!carouselProgressBar) return;
    carouselProgressBar.style.transition = 'none';
    carouselProgressBar.style.width = '0%';
    // Force reflow before starting transition
    void carouselProgressBar.offsetWidth;
    if (!state.carouselPaused) {
      carouselProgressBar.style.transition = `width ${CAROUSEL_INTERVAL_MS}ms linear`;
      carouselProgressBar.style.width = '100%';
    }
  }

  function updateCarouselUI() {
    const total = allCourses.length;
    if (!spotlightTrack || total === 0) return;

    spotlightTrack.style.transform = `translateX(-${state.carouselIndex * 100}%)`;

    if (carouselCounter) {
      const currentStr = String(state.carouselIndex + 1).padStart(2, '0');
      const totalStr = String(total).padStart(2, '0');
      carouselCounter.textContent = `${currentStr} / ${totalStr}`;
    }

    if (carouselDots) {
      carouselDots.querySelectorAll('.carousel-dot').forEach((dot, idx) => {
        const isActive = idx === state.carouselIndex;
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
    }

    resetProgressBarAnimation();
  }

  function goToSlide(index) {
    const total = allCourses.length;
    if (total === 0) return;
    state.carouselIndex = ((index % total) + total) % total;
    updateCarouselUI();
  }

  function stopCarouselAutoplay() {
    if (carouselTimer) {
      clearInterval(carouselTimer);
      carouselTimer = null;
    }
    if (carouselProgressBar) {
      carouselProgressBar.style.transition = 'none';
      carouselProgressBar.style.width = '0%';
    }
  }

  function startCarouselAutoplay() {
    stopCarouselAutoplay();
    if (state.carouselPaused || allCourses.length <= 1) return;
    resetProgressBarAnimation();
    carouselTimer = setInterval(() => {
      goToSlide(state.carouselIndex + 1);
    }, CAROUSEL_INTERVAL_MS);
  }

  // Filter & Sort Logic
  function getFilteredCourses() {
    const query = state.search.trim().toLowerCase();

    const filtered = allCourses.filter((course) => {
      if (state.filter !== 'all' && course.category !== state.filter) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        course.title,
        course.badge,
        course.desc,
        course.overview,
        course.roles,
        course.certification,
        course.level,
        ...(course.tools || []),
        ...(course.modules || []).flatMap((m) => [m.title, ...(m.topics || [])])
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    const sorted = [...filtered];
    if (state.sort === 'title-asc') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (state.sort === 'title-desc') {
      sorted.sort((a, b) => b.title.localeCompare(a.title));
    }

    return sorted;
  }

  // Render Course Catalog Grid
  function renderCoursesGrid() {
    const courses = getFilteredCourses();

    if (catalogResultsMeta) {
      if (courses.length === allCourses.length && !state.search.trim()) {
        catalogResultsMeta.textContent = `Showing all ${allCourses.length} career programs`;
      } else {
        catalogResultsMeta.textContent = `Showing ${courses.length} of ${allCourses.length} programs`;
      }
    }

    if (!coursesGrid || !emptyState) return;

    if (courses.length === 0) {
      coursesGrid.innerHTML = '';
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    coursesGrid.innerHTML = courses
      .map((course) => {
        const visibleTools = (course.tools || []).slice(0, 4);
        const remainingTools = Math.max(0, (course.tools || []).length - visibleTools.length);

        return `
          <article class="course-card">
            <div class="course-media">
              <img src="${escapeHtml(course.img)}" alt="${escapeHtml(course.title)}" loading="lazy" />
              <div class="course-media-overlay">
                <div class="course-media-top">
                  <span class="course-badge">${escapeHtml(course.icon)} ${escapeHtml(course.badge)}</span>
                  <span class="course-modules-pill">${course.modules.length} Modules</span>
                </div>
                <div class="course-rating-bar">★ ${escapeHtml(course.rating)}</div>
              </div>
            </div>

            <div class="course-body">
              <div class="course-meta-row">
                <span>🎯 ${escapeHtml(course.level)}</span>
              </div>

              <h3 class="course-title">${escapeHtml(course.title)}</h3>
              <p class="course-desc">${escapeHtml(course.desc)}</p>
              <p class="course-mode">${escapeHtml(course.mode)}</p>

              <div class="course-tools">
                ${visibleTools.map((t) => `<span class="tool-chip">${escapeHtml(t)}</span>`).join('')}
                ${remainingTools > 0 ? `<span class="tool-chip tool-chip-more">+${remainingTools} more</span>` : ''}
              </div>
            </div>

            <div class="course-footer">
              <div class="course-actions">
                <button type="button" class="btn btn-outline btn-sm" data-open-modal="${escapeHtml(course.id)}">
                  View Syllabus
                </button>
                <button type="button" class="btn btn-primary btn-sm" data-enroll-course="${escapeHtml(course.formValue)}">
                  Enroll Now
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // Render Comparison Table
  function renderCompareTable() {
    if (!compareTableBody) return;

    compareTableBody.innerHTML = allCourses
      .map(
        (course) => `
        <tr>
          <td>
            <div class="table-course-name">
              <span aria-hidden="true">${escapeHtml(course.icon)}</span>
              <span>${escapeHtml(course.title)}</span>
            </div>
            <span class="table-sub">${escapeHtml(course.badge)} &bull; ${course.modules.length} Modules</span>
          </td>
          <td>
            <strong>${escapeHtml(course.level)}</strong>
          </td>
          <td>${escapeHtml(course.certification)}</td>
          <td>${escapeHtml(course.roles)}</td>
          <td>
            <button type="button" class="btn btn-outline btn-sm" data-open-modal="${escapeHtml(course.id)}">
              Syllabus
            </button>
          </td>
        </tr>
      `
      )
      .join('');
  }

  // Populate Footer Quick Course Links
  function renderFooterLinks() {
    const techList = document.getElementById('footerTechLinks');
    const businessList = document.getElementById('footerBusinessLinks');

    if (techList) {
      techList.innerHTML = allCourses
        .filter((c) => c.category === 'tech' || c.category === 'data')
        .map(
          (c) => `
            <li>
              <button type="button" class="footer-link-btn" data-open-modal="${escapeHtml(c.id)}">
                ${escapeHtml(c.title)}
              </button>
            </li>
          `
        )
        .join('');
    }

    if (businessList) {
      businessList.innerHTML = allCourses
        .filter((c) => c.category === 'business')
        .map(
          (c) => `
            <li>
              <button type="button" class="footer-link-btn" data-open-modal="${escapeHtml(c.id)}">
                ${escapeHtml(c.title)}
              </button>
            </li>
          `
        )
        .join('');
    }
  }

  // Modal: Open & Render 10 Modules
  function openCourseModal(courseId) {
    const course = coursesMap[courseId];
    if (!course || !modalBackdrop) return;

    state.activeCourseId = course.id;
    state.allModulesExpanded = false;
    toggleAllModulesBtn.textContent = 'Expand All';

    modalBadge.textContent = `${course.icon} ${course.badge}`;
    modalRating.textContent = `★ ${course.rating}`;
    modalImg.src = course.img;
    modalImg.alt = course.title;
    modalCourseTitle.textContent = course.title;
    modalOverview.textContent = course.overview;
    modalLevel.textContent = course.level;
    modalModulesCount.textContent = `${course.modules.length} Structured Modules`;
    modalTrack.textContent = course.badge;
    modalMode.textContent = course.mode;
    modalCertification.textContent = course.certification;
    modalEligibility.textContent = course.eligibility;

    const rolesArray = String(course.roles || '')
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);
    modalRoles.innerHTML = rolesArray
      .map((role) => `<span class="chip-item">${escapeHtml(role)}</span>`)
      .join('');

    modalTools.innerHTML = (course.tools || [])
      .map((tool) => `<span class="chip-item">${escapeHtml(tool)}</span>`)
      .join('');

    modalModulesList.innerHTML = (course.modules || [])
      .map((mod, idx) => {
        const isOpen = idx === 0;
        return `
          <div class="module-item ${isOpen ? 'open' : ''}">
            <button
              type="button"
              class="module-trigger"
              aria-expanded="${isOpen ? 'true' : 'false'}"
            >
              <span class="module-trigger-left">
                <span class="module-num">${escapeHtml(mod.num)}</span>
                <span class="module-title-text">${escapeHtml(mod.title)}</span>
              </span>
              <span class="module-chevron" aria-hidden="true">▾</span>
            </button>
            <div class="module-panel" ${isOpen ? '' : 'hidden'}>
              <p class="module-desc">${escapeHtml(mod.desc)}</p>
              <ul class="module-topics">
                ${(mod.topics || []).map((topic) => `<li>${escapeHtml(topic)}</li>`).join('')}
              </ul>
            </div>
          </div>
        `;
      })
      .join('');

    modalFooterTitle.textContent = course.title;
    modalFooterSub.textContent = `${course.modules.length} Modules • ${course.level}`;
    modalEnrollBtn.textContent = `Enroll in ${course.title}`;

    modalBackdrop.hidden = false;
    document.body.classList.add('modal-open');
    if (modalScrollBody) modalScrollBody.scrollTop = 0;
    modalCloseBtn.focus();
  }

  function closeCourseModal() {
    if (!modalBackdrop) return;
    modalBackdrop.hidden = true;
    document.body.classList.remove('modal-open');
    state.activeCourseId = null;
  }

  function setActiveCategoryFilter(category) {
    state.filter = category;
    filterPills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.filter === category);
    });
    renderCoursesGrid();
  }

  // Event Listeners
  if (carouselPrevBtn) {
    carouselPrevBtn.addEventListener('click', () => {
      goToSlide(state.carouselIndex - 1);
      startCarouselAutoplay();
    });
  }

  if (carouselNextBtn) {
    carouselNextBtn.addEventListener('click', () => {
      goToSlide(state.carouselIndex + 1);
      startCarouselAutoplay();
    });
  }

  if (carouselDots) {
    carouselDots.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-slide-index]');
      if (!dot) return;
      const idx = parseInt(dot.getAttribute('data-slide-index'), 10);
      if (!Number.isNaN(idx)) {
        goToSlide(idx);
        startCarouselAutoplay();
      }
    });
  }

  if (spotlightCarousel) {
    spotlightCarousel.addEventListener('mouseenter', () => {
      state.carouselPaused = true;
      stopCarouselAutoplay();
    });

    spotlightCarousel.addEventListener('mouseleave', () => {
      state.carouselPaused = false;
      startCarouselAutoplay();
    });

    spotlightCarousel.addEventListener('focusin', () => {
      state.carouselPaused = true;
      stopCarouselAutoplay();
    });

    spotlightCarousel.addEventListener('focusout', (e) => {
      if (!spotlightCarousel.contains(e.relatedTarget)) {
        state.carouselPaused = false;
        startCarouselAutoplay();
      }
    });
  }

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      setActiveCategoryFilter(pill.dataset.filter || 'all');
    });
  });

  document.querySelectorAll('[data-category-jump]').forEach((card) => {
    card.addEventListener('click', () => {
      const cat = card.getAttribute('data-category-jump') || 'all';
      setActiveCategoryFilter(cat);
      const programsSection = document.getElementById('programs');
      if (programsSection) {
        programsSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderCoursesGrid();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderCoursesGrid();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      state.search = '';
      state.sort = 'featured';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'featured';
      setActiveCategoryFilter('all');
    });
  }

  // Delegated clicks for modal open & enroll buttons
  document.addEventListener('click', (e) => {
    const modalBtn = e.target.closest('[data-open-modal]');
    if (modalBtn) {
      openCourseModal(modalBtn.getAttribute('data-open-modal'));
      return;
    }

    const enrollBtn = e.target.closest('[data-enroll-course]');
    if (enrollBtn) {
      triggerEnroll(enrollBtn.getAttribute('data-enroll-course'));
      return;
    }

    const moduleTrigger = e.target.closest('.module-trigger');
    if (moduleTrigger) {
      const item = moduleTrigger.closest('.module-item');
      const panel = item ? item.querySelector('.module-panel') : null;
      if (!item || !panel) return;
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      item.classList.toggle('open', willOpen);
      moduleTrigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    }
  });

  if (toggleAllModulesBtn) {
    toggleAllModulesBtn.addEventListener('click', () => {
      state.allModulesExpanded = !state.allModulesExpanded;
      const items = modalModulesList.querySelectorAll('.module-item');
      items.forEach((item) => {
        const panel = item.querySelector('.module-panel');
        const trigger = item.querySelector('.module-trigger');
        if (!panel || !trigger) return;
        panel.hidden = !state.allModulesExpanded;
        item.classList.toggle('open', state.allModulesExpanded);
        trigger.setAttribute('aria-expanded', state.allModulesExpanded ? 'true' : 'false');
      });
      toggleAllModulesBtn.textContent = state.allModulesExpanded ? 'Collapse All' : 'Expand All';
    });
  }

  if (modalEnrollBtn) {
    modalEnrollBtn.addEventListener('click', () => {
      const course = state.activeCourseId ? coursesMap[state.activeCourseId] : null;
      triggerEnroll(course ? course.formValue : 'Course Enrollment');
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeCourseModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeCourseModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) {
      closeCourseModal();
    }
  });

  [headerEnrollBtn, mobileEnrollBtn, footerEnrollBtn].forEach((btn) => {
    if (btn) {
      btn.addEventListener('click', () => triggerEnroll('Future Hire Solution'));
    }
  });

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileNav.hidden;
      mobileNav.hidden = !isHidden;
      mobileMenuBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.hidden = true;
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Initialize Page
  initCountsAndStats();
  renderSpotlightCarousel();
  renderCoursesGrid();
  renderCompareTable();
  renderFooterLinks();
})();
