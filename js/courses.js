/* Interactive 3-column Course Explorer, filter tabs, detail dialog and form pre-selection */
(() => {
  const createPill = (text, modifier) => {
    const pill = document.createElement('span');
    pill.className = modifier ? `course-card__pill ${modifier}` : 'course-card__pill';
    pill.textContent = text;
    return pill;
  };

  const createCourseCard = (course, index, onOpenDialog, onEnquire) => {
    const card = document.createElement('article');
    card.className = 'course-card';
    card.dataset.courseId = course.id;
    card.dataset.reveal = '';
    card.style.setProperty('--reveal-i', String(index));

    const media = document.createElement('figure');
    media.className = course.imageFit === 'contain'
      ? 'photo-slot course-card__media course-card__media--contain'
      : 'photo-slot course-card__media';

    if (course.image) {
      const img = document.createElement('img');
      img.src = course.image;
      img.alt = course.imageAlt || course.title;
      img.width = course.imageWidth || 400;
      img.height = course.imageHeight || 250;
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);
    }

    const body = document.createElement('div');
    body.className = 'course-card__body';

    const title = document.createElement('h3');
    title.className = 'course-card__title';
    title.textContent = course.title;

    const desc = document.createElement('p');
    desc.className = 'course-card__desc';
    desc.textContent = course.summary;

    const metaRow = document.createElement('div');
    metaRow.className = 'course-card__meta-row';
    if (course.featured) {
      metaRow.appendChild(createPill('Star track', 'course-card__pill--star'));
    }
    metaRow.appendChild(createPill(course.duration, 'course-card__pill--duration'));

    body.append(title, desc, metaRow);

    const actions = document.createElement('div');
    actions.className = 'course-card__actions';

    const inspectBtn = document.createElement('button');
    inspectBtn.type = 'button';
    inspectBtn.className = 'course-link';
    inspectBtn.textContent = 'Brief';
    inspectBtn.addEventListener('click', () => onOpenDialog(course));

    const enquireBtn = document.createElement('button');
    enquireBtn.type = 'button';
    enquireBtn.className = 'course-link course-link--accent';
    enquireBtn.textContent = 'Enquire';
    enquireBtn.addEventListener('click', () => onEnquire(course.title));

    actions.append(inspectBtn, enquireBtn);
    body.appendChild(actions);

    card.append(media, body);
    return card;
  };

  const initCourses = () => {
    const grid = document.querySelector('[data-course-grid]');
    const filterButtons = document.querySelectorAll('[data-course-filter]');
    const dialog = document.querySelector('[data-course-dialog]');
    const courses = window.INNOLITE_COURSES || [];
    if (!grid || !courses.length) return;

    const courseById = new Map(courses.map((c) => [c.id, c]));

    const openDialog = (course) => {
      if (!dialog) return;
      dialog.querySelector('[data-dialog-badge]').textContent = course.featured ? 'Star track' : course.categoryLabel;
      dialog.querySelector('[data-dialog-title]').textContent = course.title;
      dialog.querySelector('[data-dialog-duration]').textContent = 'Duration: ' + course.duration;
      dialog.querySelector('[data-dialog-summary]').textContent = course.summary;
      const toolsList = dialog.querySelector('[data-dialog-tools]');
      toolsList.innerHTML = '';
      course.tools.forEach((tool) => {
        const li = document.createElement('li');
        li.textContent = tool;
        toolsList.appendChild(li);
      });
      const enquireBtn = dialog.querySelector('[data-dialog-enquire]');
      if (enquireBtn) {
        enquireBtn.dataset.courseName = course.title;
      }
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    };

    const prefillCourse = (courseTitle) => {
      const select = document.querySelector('#course');
      const target = document.querySelector('#contact');
      if (select) {
        const match = [...select.options].find((opt) => opt.value === courseTitle || opt.textContent === courseTitle);
        if (match) {
          select.value = match.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      if (target) {
        const header = document.querySelector('.site-header');
        const anchorEl = target.querySelector('h2, .section-head') || target;
        const headerHeight = header ? header.getBoundingClientRect().height : 72;
        const top = Math.max(0, anchorEl.getBoundingClientRect().top + window.scrollY - headerHeight - 28);
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      const nameInput = document.querySelector('#name');
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), 350);
      }
    };

    const render = (filter) => {
      const visible = filter === 'all' ? courses : courses.filter((c) => c.category === filter);
      grid.dataset.filter = filter;
      grid.dataset.count = String(visible.length);
      grid.innerHTML = '';

      const fragment = document.createDocumentFragment();
      visible.forEach((course, index) => {
        fragment.appendChild(createCourseCard(course, index, openDialog, prefillCourse));
      });
      grid.appendChild(fragment);

      if (typeof window.initCourseReveals === 'function') {
        window.initCourseReveals(grid);
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextFilter = btn.dataset.courseFilter || 'all';
        filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        render(nextFilter);
      });
    });

    if (dialog) {
      const closeBtn = dialog.querySelector('[data-dialog-close]');
      const enquireBtn = dialog.querySelector('[data-dialog-enquire]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => dialog.close());
      }
      if (enquireBtn) {
        enquireBtn.addEventListener('click', () => {
          const courseName = enquireBtn.dataset.courseName;
          dialog.close();
          if (courseName) prefillCourse(courseName);
        });
      }
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
      });
    }

    // Wire hero preview tabs to also jump cleanly to course detail
    document.querySelectorAll('[data-open-course]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        const c = courseById.get(trigger.dataset.openCourse);
        if (c) {
          e.preventDefault();
          openDialog(c);
        }
      });
    });

    render('all');
  };

  window.addEventListener('DOMContentLoaded', initCourses);
})();
