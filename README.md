# InnoLite Technologies Website

Static marketing and program-explorer website for **InnoLite Technologies**, a hands-on engineering, robotics, and software training lab in Anna Nagar, Madurai.

Built with plain HTML, modular CSS custom properties, and vanilla JavaScript — no build tools, bundlers, or external runtime frameworks required.

## Features

- **Dark & Light Themes:** Defaults to dark mode and persists user preference via `localStorage` (`innolite-theme`), with full token-based light mode support in `css/tokens.css`.
- **Interactive Hero Track Preview:** Switch between featured tracks (`ROS 2`, `AI`, `Drones`) directly inside the hero bento card using mouse or arrow-key navigation.
- **Filterable 11-Course Catalog:** Responsive card grid (3 columns on desktop, 2 on tablet, 1 on mobile) with category filters (`All`, `AI & data`, `Robotics`, `Software`), course brief `<dialog>` modals, and one-click `Enquire` pre-fill into the contact form.
- **Audience Tracks & Methodology:** Accessible tab switcher comparing `Students` and `Professionals & teams`, four-stage capstone workflow, core toolchain grid, and expandable FAQ `<details>` items.
- **Enquiry Form Validation:** Client-side validation for name, email, phone number (7–15 digits), role, program selection, and optional notes, with accessible error messages and demo confirmation state.
- **Progressive Motion & Accessibility:** Scroll-triggered section reveals, active navigation highlighting, header scroll shadow, and stat counters that respect `prefers-reduced-motion: reduce` and remain visible when JavaScript is disabled.

## Programs Covered

All 11 tracks are defined in `js/data.js`:

| Program | Category | Duration | Core Tools |
|---|---|---|---|
| ROS 2 (Robot Operating System) *(Featured)* | Robotics & Drones | 8 weeks | ROS 2, Gazebo, Nav2, SLAM |
| Artificial Intelligence (AI) | AI & Data | 8 weeks | Python, TensorFlow |
| Robotics | Robotics & Drones | 6 weeks | Arduino, Raspberry Pi, SOLIDWORKS |
| PCB Designing & Embedded Systems | Robotics & Drones | 6 weeks | Arduino, Raspberry Pi |
| Drone Technology | Robotics & Drones | 4 weeks | Flight controllers, Sensors |
| Data Analytics | AI & Data | 4 weeks | Python, Power BI |
| Python Development | Software & Design | 5 weeks | Python |
| Java Development | Software & Design | 6 weeks | Java |
| Website Development | Software & Design | 6 weeks | HTML & CSS, React, Node.js |
| Mobile App Development | Software & Design | 6 weeks | Flutter |
| UI/UX Design | Software & Design | 4 weeks | Figma |

## Project Structure

```text
.
├── index.html          # Main landing page markup and section structure
├── README.md           # Project documentation
├── assets/
│   ├── innolite/       # Brand logos, drone lab photos, SLAM/SOLIDWORKS/Nav2 assets
│   ├── photos/         # Hardware, PCB, silicon chip, and workstation photography
│   └── tech/           # Toolchain SVG icons (Python, React, Flutter, Figma, ROS, etc.)
├── css/
│   ├── tokens.css      # Spacing, typography, motion, and dark/light color tokens
│   ├── base.css        # Base resets, container, typography defaults, reduced-motion rules
│   └── styles.css      # Layout, component styles, responsive breakpoints, and reveal states
└── js/
    ├── theme.js        # Theme initialization and toggle persistence
    ├── data.js         # Course inventory data (window.INNOLITE_COURSES)
    ├── courses.js      # Course grid rendering, category filtering, dialog, and pre-fill
    ├── audience.js     # Accessible tablist switcher for student/team tracks
    ├── form.js         # Enquiry form validation and submission state handling
    └── main.js         # Mobile drawer, hero preview, anchor scroll, header state, scroll reveals
```

## Local Preview

Because the site uses standard static files, you can preview it with any local HTTP server:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve -l 8080 .
```

Then open `http://localhost:8080` in your browser.

## Customization

- **Courses & Thumbnails:** Edit `window.INNOLITE_COURSES` in `js/data.js` to update titles, summaries, durations, tool tags, or card images (`imageFit: 'cover'` for photos, `'contain'` for SVG emblems). Note that the `#course` `<select>` options in `index.html` should match course `title` values for `Enquire` pre-fill to work.
- **Colors, Spacing & Motion:** Adjust design tokens in `css/tokens.css` under `:root` (dark mode) and `[data-mode="light"]` (light mode).
- **Enquiry Backend:** Set `data-endpoint="https://your-endpoint.example/..."` on the `<form data-enquiry-form>` element in `index.html` and wire the submission fetch in `js/form.js`.
- **Contact Details:** Update phone, email, address, and map links in the `#contact` and `<footer>` sections of `index.html`.
