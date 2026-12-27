(function (global) {
  'use strict';

  var SRMS = global.SRMS = global.SRMS || {};

  // Safe inline SVG icon paths (static constants only, never user input)
  var ICONS = {
    grad:     ['M22 10v6M2 10l10-5 10 5-10 5z', 'M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5'],
    home:     ['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10'],
    users:    ['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
    book:     ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'],
    calendar: ['M3 4h18v18H3z', 'M16 2v4', 'M8 2v4', 'M3 10h18'],
    edit:     ['M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7', 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'],
    award:    ['M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M8.21 13.89L7 23l5-3 5 3-1.21-9.12'],
    fileText: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M16 13H8', 'M16 17H8', 'M10 9H8'],
    settings: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'],
    logout:   ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
    menu:     ['M3 12h18', 'M3 6h18', 'M3 18h18'],
    plus:     ['M12 5v14', 'M5 12h14'],
    trash:    ['M3 6h18', 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6', 'M10 11v6', 'M14 11v6', 'M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2'],
    download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
    upload:   ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'],
    printer:  ['M6 9V2h12v7', 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2', 'M6 14h12v8H6z'],
    close:    ['M18 6L6 18', 'M6 6l12 12']
  };

  function icon(name, size) {
    var s = size || 18;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', String(s));
    svg.setAttribute('height', String(s));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    var paths = ICONS[name] || ICONS.fileText;
    paths.forEach(function (d) {
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    return svg;
  }

  // Strictly safe DOM helper (never uses innerHTML)
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var val = attrs[key];
        if (val === undefined || val === null || val === false) return;
        if (key === 'className') {
          node.className = String(val);
        } else if (key === 'text') {
          node.textContent = String(val);
        } else if (key === 'style' && typeof val === 'object') {
          Object.keys(val).forEach(function (prop) {
            node.style[prop] = val[prop];
          });
        } else if (key === 'dataset' && typeof val === 'object') {
          Object.keys(val).forEach(function (dk) {
            node.dataset[dk] = String(val[dk]);
          });
        } else if (key.indexOf('on') === 0 && typeof val === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (key === 'disabled' || key === 'checked' || key === 'selected' || key === 'required' || key === 'readOnly' || key === 'multiple') {
          node[key] = Boolean(val);
        } else if (key === 'value') {
          node.value = String(val);
        } else {
          node.setAttribute(key, String(val));
        }
      });
    }
    appendChildren(node, children);
    return node;
  }

  function appendChildren(parent, children) {
    if (children === undefined || children === null || children === false) return;
    if (Array.isArray(children)) {
      children.forEach(function (c) { appendChildren(parent, c); });
    } else if (typeof children === 'string' || typeof children === 'number') {
      parent.appendChild(document.createTextNode(String(children)));
    } else if (children && children.nodeType) {
      parent.appendChild(children);
    }
  }

  function clear(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
    return node;
  }

  function toast(message, type, duration) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var kind = type || 'info';
    var node = el('div', { className: 'toast toast-' + kind, role: 'status' }, [
      el('span', { text: String(message) }),
      el('button', {
        type: 'button',
        className: 'toast-close',
        'aria-label': 'Dismiss notification',
        text: '\u00d7',
        onClick: function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }
      })
    ]);
    root.appendChild(node);
    var ms = duration || 3600;
    global.setTimeout(function () {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, ms);
  }

  var activeModalClose = null;

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (root) clear(root);
    if (typeof activeModalClose === 'function') {
      var fn = activeModalClose;
      activeModalClose = null;
      fn();
    }
  }

  function openModal(opts) {
    var root = document.getElementById('modal-root');
    if (!root) return;
    closeModal();
    activeModalClose = opts.onClose || null;

    var sizeClass = opts.size ? ' modal-' + opts.size : '';
    var dialog = el('div', { className: 'modal-dialog' + sizeClass, role: 'dialog', 'aria-modal': 'true' }, [
      el('div', { className: 'modal-header' }, [
        el('h2', { text: opts.title || '' }),
        el('button', {
          type: 'button',
          className: 'btn btn-ghost btn-sm',
          'aria-label': 'Close modal',
          onClick: closeModal
        }, icon('close', 18))
      ]),
      el('div', { className: 'modal-body' }, opts.body),
      opts.footer ? el('div', { className: 'modal-footer' }, opts.footer) : null
    ]);

    var backdrop = el('div', {
      className: 'modal-backdrop',
      onClick: function (ev) {
        if (ev.target === backdrop) closeModal();
      }
    }, dialog);

    root.appendChild(backdrop);

    var firstInput = dialog.querySelector('input, select, textarea, button');
    if (firstInput) {
      global.setTimeout(function () {
        if (dialog.contains(firstInput)) firstInput.focus();
      }, 20);
    }
  }

  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      var resolved = false;
      function done(result) {
        if (resolved) return;
        resolved = true;
        activeModalClose = null;
        var root = document.getElementById('modal-root');
        if (root) clear(root);
        resolve(result);
      }

      var confirmBtn = el('button', {
        type: 'button',
        className: 'btn ' + (opts.danger ? 'btn-danger' : 'btn-primary'),
        text: opts.confirmText || 'Confirm',
        disabled: Boolean(opts.requireText),
        onClick: function () { done(true); }
      });

      var bodyChildren = [
        el('p', { style: { margin: '0', color: 'var(--text-secondary)' }, text: opts.message || 'Are you sure?' })
      ];

      if (opts.detail) {
        bodyChildren.push(el('div', {
          className: 'banner ' + (opts.danger ? 'banner-danger' : 'banner-warning'),
          style: { marginTop: '12px', marginBottom: '0' },
          text: opts.detail
        }));
      }

      if (opts.requireText) {
        var reqInput = el('input', {
          type: 'text',
          className: 'form-control',
          placeholder: 'Type ' + opts.requireText + ' to confirm',
          onInput: function () {
            confirmBtn.disabled = reqInput.value.trim() !== opts.requireText;
          }
        });
        bodyChildren.push(el('div', { className: 'form-group', style: { marginTop: '12px', marginBottom: '0' } }, [
          el('label', { className: 'form-label', text: 'Type "' + opts.requireText + '" to enable confirmation:' }),
          reqInput
        ]));
      }

      openModal({
        title: opts.title || 'Confirm Action',
        size: 'sm',
        body: bodyChildren,
        footer: [
          el('button', { type: 'button', className: 'btn btn-secondary', text: opts.cancelText || 'Cancel', onClick: function () { done(false); } }),
          confirmBtn
        ],
        onClose: function () { done(false); }
      });
    });
  }

  function makeSelect(options, selectedValue, placeholder, attrs) {
    var sel = el('select', Object.assign({ className: 'form-control' }, attrs || {}));
    if (placeholder !== undefined && placeholder !== null) {
      sel.appendChild(el('option', { value: '', text: placeholder }));
    }
    options.forEach(function (opt) {
      var val = typeof opt === 'object' ? opt.value : opt;
      var lbl = typeof opt === 'object' ? opt.label : opt;
      sel.appendChild(el('option', {
        value: val,
        text: lbl,
        selected: String(val) === String(selectedValue === undefined || selectedValue === null ? '' : selectedValue)
      }));
    });
    return sel;
  }

  function formatDate(iso) {
    if (!iso) return '-';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function downloadText(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = el('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    global.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // RFC 4180 CSV escaping + formula injection mitigation for string cells
  function escapeCsvCell(val, isNumeric) {
    if (val === null || val === undefined) return '';
    var str = String(val);
    if (!isNumeric && /^[=+\-@\t\r]/.test(str)) {
      str = "'" + str;
    }
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  SRMS.ui = {
    el: el,
    clear: clear,
    icon: icon,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirm: confirmDialog,
    makeSelect: makeSelect,
    formatDate: formatDate,
    downloadText: downloadText,
    escapeCsvCell: escapeCsvCell
  };

  // =========================================================
  // Navigation & App State
  // =========================================================
  var NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard',   icon: 'home' },
    { id: 'students',  label: 'Students',    icon: 'users' },
    { id: 'subjects',  label: 'Subjects',    icon: 'book' },
    { id: 'exams',     label: 'Exams',       icon: 'calendar' },
    { id: 'marks',     label: 'Marks Entry', icon: 'edit' },
    { id: 'results',   label: 'Results',     icon: 'award' },
    { id: 'reports',   label: 'Reports',     icon: 'fileText' },
    { id: 'settings',  label: 'Settings',    icon: 'settings' }
  ];

  SRMS.state = {
    route: 'dashboard',
    routeParams: {},
    dashboardExamId: ''
  };

  // Modules register their render functions here
  SRMS.routes = {};

  function navigate(routeId, params) {
    SRMS.state.route = routeId || 'dashboard';
    SRMS.state.routeParams = params || {};
    closeMobileSidebar();
    renderAppShell();
  }

  function openMobileSidebar() {
    var sb = document.getElementById('sidebar');
    var bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.add('open');
    if (bd) bd.classList.add('open');
  }

  function closeMobileSidebar() {
    var sb = document.getElementById('sidebar');
    var bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.remove('open');
  }

  // =========================================================
  // Login View
  // =========================================================
  function renderLogin() {
    var loginRoot = document.getElementById('login-view');
    var appShell = document.getElementById('app-shell');
    appShell.classList.add('hidden');
    loginRoot.classList.remove('hidden');
    clear(loginRoot);

    var settings = SRMS.storage.getSettings();
    var isDefaultPwd = SRMS.storage.isUsingDefaultPassword();

    var pwdInput = el('input', {
      type: 'password',
      id: 'login-password',
      className: 'form-control',
      placeholder: 'Enter admin password',
      autocomplete: 'current-password',
      required: true
    });
    var errBox = el('div', { className: 'form-error hidden', style: { marginBottom: '10px' } });

    var form = el('form', {
      onSubmit: function (ev) {
        ev.preventDefault();
        var val = pwdInput.value;
        if (!SRMS.storage.verifyPassword(val)) {
          errBox.textContent = 'Incorrect password. Please try again.';
          errBox.classList.remove('hidden');
          pwdInput.classList.add('is-invalid');
          pwdInput.focus();
          pwdInput.select();
          return;
        }
        SRMS.storage.setAuthenticated(true);
        SRMS.state.route = 'dashboard';
        renderAppShell();
        toast('Welcome back!', 'success');
      }
    }, [
      el('div', { className: 'form-group' }, [
        el('label', { className: 'form-label', for: 'login-password', text: 'Admin Password' }),
        pwdInput
      ]),
      errBox,
      el('button', { type: 'submit', className: 'btn btn-primary btn-block', text: 'Sign In' })
    ]);

    var card = el('div', { className: 'login-card' }, [
      el('div', { className: 'login-brand' }, [
        el('div', { className: 'login-brand-icon' }, icon('grad', 26)),
        el('div', {}, [
          el('h1', { text: settings.instituteName }),
          el('p', { text: settings.instituteSubtitle || 'Student Result Management System' })
        ])
      ]),
      form,
      isDefaultPwd
        ? el('div', { className: 'login-hint' }, [
            el('strong', { text: 'Default password: ' }),
            el('code', { text: SRMS.storage.DEFAULT_PASSWORD }),
            '. You can change it anytime in Settings.'
          ])
        : null
    ]);

    loginRoot.appendChild(card);
    global.setTimeout(function () { pwdInput.focus(); }, 30);
  }

  // =========================================================
  // App Shell (Sidebar + Topbar + Router)
  // =========================================================
  function renderSidebar() {
    var sb = document.getElementById('sidebar');
    clear(sb);
    var settings = SRMS.storage.getSettings();

    var nav = el('nav', { className: 'sidebar-nav' });
    NAV_ITEMS.forEach(function (item) {
      var btn = el('button', {
        type: 'button',
        className: 'nav-item' + (SRMS.state.route === item.id ? ' active' : ''),
        dataset: { route: item.id },
        onClick: function () { navigate(item.id); }
      }, [
        el('span', { className: 'nav-icon' }, icon(item.icon, 17)),
        el('span', { text: item.label })
      ]);
      nav.appendChild(btn);
    });

    sb.appendChild(el('div', { className: 'sidebar-header' }, [
      el('div', { className: 'sidebar-logo' }, icon('grad', 20)),
      el('div', { className: 'sidebar-title' }, [
        el('strong', { text: settings.instituteName, title: settings.instituteName }),
        el('span', { text: 'Result Management' })
      ])
    ]));
    sb.appendChild(nav);
    sb.appendChild(el('div', { className: 'sidebar-footer' }, [
      el('button', {
        type: 'button',
        className: 'nav-item',
        onClick: function () {
          SRMS.storage.setAuthenticated(false);
          renderLogin();
          toast('Signed out.', 'info');
        }
      }, [
        el('span', { className: 'nav-icon' }, icon('logout', 17)),
        el('span', { text: 'Log Out' })
      ])
    ]));
  }

  function renderTopbar() {
    var topbar = document.getElementById('topbar');
    clear(topbar);
    var current = NAV_ITEMS.find(function (n) { return n.id === SRMS.state.route; }) || NAV_ITEMS[0];
    var counts = SRMS.storage.getCounts();

    topbar.appendChild(el('div', { className: 'topbar-left' }, [
      el('button', {
        type: 'button',
        className: 'btn btn-ghost btn-sm menu-toggle',
        'aria-label': 'Open menu',
        onClick: openMobileSidebar
      }, icon('menu', 20)),
      el('h1', { className: 'topbar-title', text: current.label })
    ]));

    topbar.appendChild(el('div', { className: 'topbar-right' }, [
      el('span', { className: 'badge badge-neutral', text: counts.students + ' Students' }),
      el('button', {
        type: 'button',
        className: 'btn btn-secondary btn-sm',
        onClick: function () { navigate('settings'); }
      }, [icon('settings', 15), el('span', { text: 'Settings' })])
    ]));
  }

  function renderAppShell() {
    var loginRoot = document.getElementById('login-view');
    var appShell = document.getElementById('app-shell');
    loginRoot.classList.add('hidden');
    appShell.classList.remove('hidden');

    renderSidebar();
    renderTopbar();

    var container = document.getElementById('view-container');
    clear(container);

    var routeId = SRMS.state.route;
    var renderer = SRMS.routes[routeId];
    if (typeof renderer === 'function') {
      renderer(container, SRMS.state.routeParams || {});
    } else {
      container.appendChild(el('div', { className: 'card' }, [
        el('div', { className: 'empty-state' }, [
          el('h3', { text: 'Module not yet loaded' }),
          el('p', { text: 'This section will be available in the next build step.' }),
          el('button', {
            type: 'button',
            className: 'btn btn-primary btn-sm',
            text: 'Back to Dashboard',
            onClick: function () { navigate('dashboard'); }
          })
        ])
      ]));
    }
  }

  // =========================================================
  // Dashboard View (integrates live Pass Rate & Top Students when results.js loads)
  // =========================================================
  function renderDashboard(container) {
    var counts = SRMS.storage.getCounts();
    var hasSample = SRMS.storage.hasSampleData();
    var exams = SRMS.storage.getExams();

    if (hasSample) {
      container.appendChild(el('div', { className: 'banner banner-info' }, [
        el('span', {}, [
          el('strong', { text: 'Sample data is loaded. ' }),
          'You can explore all features right away and clear sample records anytime.'
        ]),
        el('div', { className: 'banner-actions' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-secondary btn-sm',
            text: 'Clear Sample Data',
            onClick: async function () {
              var ok = await SRMS.ui.confirm({
                title: 'Clear Sample Data',
                message: 'Remove all sample students, subjects, exams, and marks?',
                detail: 'Any records you added manually will be kept.',
                confirmText: 'Clear Sample Data',
                danger: true
              });
              if (!ok) return;
              var removed = SRMS.storage.clearSampleData();
              toast('Cleared ' + removed.students + ' sample students, ' + removed.subjects + ' subjects, and ' + removed.exams + ' exams.', 'success');
              renderAppShell();
            }
          })
        ])
      ]));
    } else if (counts.students === 0 && counts.subjects === 0) {
      container.appendChild(el('div', { className: 'banner banner-warning' }, [
        el('span', { text: 'Your database is currently empty. Add records manually or load sample data to test everything.' }),
        el('div', { className: 'banner-actions' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-primary btn-sm',
            text: 'Load Sample Data',
            onClick: function () {
              var added = SRMS.storage.seedSampleData();
              toast('Loaded ' + added.students + ' students, ' + added.subjects + ' subjects, and ' + added.exams + ' exams.', 'success');
              renderAppShell();
            }
          })
        ])
      ]));
    }

    // Choose exam for pass-rate & top students
    if (exams.length > 0 && !exams.some(function (e) { return e.id === SRMS.state.dashboardExamId; })) {
      SRMS.state.dashboardExamId = exams[0].id;
    } else if (exams.length === 0) {
      SRMS.state.dashboardExamId = '';
    }

    var passRateValue = '—';
    var passRateMeta = exams.length === 0 ? 'Create an exam to view' : 'Available once Results loads';
    var examResults = null;

    if (SRMS.state.dashboardExamId && SRMS.results && typeof SRMS.results.computeExamResults === 'function') {
      examResults = SRMS.results.computeExamResults(SRMS.state.dashboardExamId);
      if (examResults.stats.evaluated > 0) {
        passRateValue = examResults.stats.passRate.toFixed(1) + '%';
        passRateMeta = examResults.stats.passed + ' passed / ' + examResults.stats.failed + ' failed';
      } else {
        passRateValue = '—';
        passRateMeta = examResults.stats.incomplete + ' incomplete';
      }
    }

    container.appendChild(el('div', { className: 'kpi-grid' }, [
      el('div', { className: 'kpi-card' }, [
        el('div', {}, [
          el('div', { className: 'kpi-label', text: 'Total Students' }),
          el('div', { className: 'kpi-value', text: String(counts.students) }),
          el('div', { className: 'kpi-meta', text: 'Across all classes' })
        ]),
        el('div', { className: 'kpi-icon' }, icon('users', 20))
      ]),
      el('div', { className: 'kpi-card' }, [
        el('div', {}, [
          el('div', { className: 'kpi-label', text: 'Classes' }),
          el('div', { className: 'kpi-value', text: String(counts.classes) }),
          el('div', { className: 'kpi-meta', text: 'Active classes' })
        ]),
        el('div', { className: 'kpi-icon sky' }, icon('calendar', 20))
      ]),
      el('div', { className: 'kpi-card' }, [
        el('div', {}, [
          el('div', { className: 'kpi-label', text: 'Subjects' }),
          el('div', { className: 'kpi-value', text: String(counts.subjects) }),
          el('div', { className: 'kpi-meta', text: counts.exams + ' exam(s) configured' })
        ]),
        el('div', { className: 'kpi-icon amber' }, icon('book', 20))
      ]),
      el('div', { className: 'kpi-card' }, [
        el('div', {}, [
          el('div', { className: 'kpi-label', text: 'Pass Rate' }),
          el('div', { className: 'kpi-value', text: passRateValue }),
          el('div', { className: 'kpi-meta', text: passRateMeta })
        ]),
        el('div', { className: 'kpi-icon green' }, icon('award', 20))
      ])
    ]));

    // Top students + Quick actions
    var topCard = el('div', { className: 'card' });
    var examSelect = exams.length > 0
      ? makeSelect(
          exams.map(function (e) { return { value: e.id, label: e.name + ' (' + e.className + ' · ' + e.session + ')' }; }),
          SRMS.state.dashboardExamId,
          null,
          {
            style: { width: 'auto', minWidth: '220px' },
            'aria-label': 'Select exam for top students',
            onChange: function (ev) {
              SRMS.state.dashboardExamId = ev.target.value;
              renderAppShell();
            }
          }
        )
      : null;

    topCard.appendChild(el('div', { className: 'card-header' }, [
      el('div', {}, [
        el('h2', { className: 'card-title', text: 'Top Students' }),
        el('p', { className: 'card-subtitle', text: 'Ranked by merit order (passed first, GPA, total marks)' })
      ]),
      examSelect
    ]));

    var topBody = el('div', { className: 'card-body', style: { padding: '0' } });
    if (examResults && examResults.rows.length > 0) {
      var passedRows = examResults.rows.filter(function (r) { return r.status === 'Pass'; }).slice(0, 5);
      if (passedRows.length > 0) {
        var tbody = el('tbody');
        passedRows.forEach(function (r) {
          tbody.appendChild(el('tr', {}, [
            el('td', { className: 'num text-center' }, el('strong', { text: '#' + r.merit })),
            el('td', { text: r.student.name }),
            el('td', { className: 'num', text: r.student.roll }),
            el('td', { text: r.student.section }),
            el('td', { className: 'num text-right', text: r.grandTotal.toFixed(r.grandTotal % 1 ? 1 : 0) }),
            el('td', { className: 'num text-right', text: r.gpa.toFixed(2) }),
            el('td', { className: 'text-center' }, el('span', { className: 'badge badge-pass', text: r.grade }))
          ]));
        });
        topBody.appendChild(el('div', { className: 'table-wrap' }, [
          el('table', { className: 'table' }, [
            el('thead', {}, el('tr', {}, [
              el('th', { className: 'text-center', text: 'Merit' }),
              el('th', { text: 'Student' }),
              el('th', { text: 'Roll' }),
              el('th', { text: 'Sec' }),
              el('th', { className: 'text-right', text: 'Total' }),
              el('th', { className: 'text-right', text: 'GPA' }),
              el('th', { className: 'text-center', text: 'Grade' })
            ])),
            tbody
          ])
        ]));
      } else {
        topBody.appendChild(el('div', { className: 'empty-state', text: 'No passed students yet for this exam.' }));
      }
    } else {
      topBody.appendChild(el('div', { className: 'empty-state' }, [
        el('p', {
          text: exams.length === 0
            ? 'Create an exam and enter marks to see top students here.'
            : (SRMS.results ? 'No marks evaluated yet for this exam.' : 'Top students will populate once the Results module is loaded.')
        })
      ]));
    }
    topCard.appendChild(topBody);
    container.appendChild(topCard);

    // Quick actions
    container.appendChild(el('div', { className: 'card' }, [
      el('div', { className: 'card-header' }, el('h2', { className: 'card-title', text: 'Quick Actions' })),
      el('div', { className: 'card-body' }, [
        el('div', { className: 'quick-links' }, [
          el('button', { type: 'button', className: 'quick-link-card', onClick: function () { navigate('students'); } }, [
            el('strong', { text: 'Manage Students' }),
            el('span', { text: 'Add, edit, search & filter' })
          ]),
          el('button', { type: 'button', className: 'quick-link-card', onClick: function () { navigate('subjects'); } }, [
            el('strong', { text: 'Manage Subjects' }),
            el('span', { text: 'Full/pass marks & 4th subject' })
          ]),
          el('button', { type: 'button', className: 'quick-link-card', onClick: function () { navigate('marks'); } }, [
            el('strong', { text: 'Enter Marks' }),
            el('span', { text: 'Whole-class table with absent' })
          ]),
          el('button', { type: 'button', className: 'quick-link-card', onClick: function () { navigate('reports'); } }, [
            el('strong', { text: 'Print Reports' }),
            el('span', { text: 'Marksheets, tabulation & CSV' })
          ])
        ])
      ])
    ]));
  }

  // =========================================================
  // Settings View
  // =========================================================
  function renderSettings(container) {
    var settings = SRMS.storage.getSettings();
    var counts = SRMS.storage.getCounts();
    var hasSample = SRMS.storage.hasSampleData();

    // 1. Institute Info Card
    var instNameInput = el('input', { type: 'text', className: 'form-control', value: settings.instituteName, required: true });
    var instSubInput = el('input', { type: 'text', className: 'form-control', value: settings.instituteSubtitle || '' });

    var instCard = el('div', { className: 'card' }, [
      el('div', { className: 'card-header' }, [
        el('div', {}, [
          el('h2', { className: 'card-title', text: 'Institute Profile' }),
          el('p', { className: 'card-subtitle', text: 'Shown on login screen, sidebar, and printed marksheets.' })
        ])
      ]),
      el('div', { className: 'card-body' }, [
        el('form', {
          onSubmit: function (ev) {
            ev.preventDefault();
            try {
              SRMS.storage.updateSettings({
                instituteName: instNameInput.value,
                instituteSubtitle: instSubInput.value
              });
              toast('Institute profile updated.', 'success');
              renderAppShell();
            } catch (err) {
              toast(err.message, 'error');
            }
          }
        }, [
          el('div', { className: 'form-group' }, [
            el('label', { className: 'form-label' }, ['Institute Name', el('span', { className: 'req', text: '*' })]),
            instNameInput
          ]),
          el('div', { className: 'form-group' }, [
            el('label', { className: 'form-label', text: 'Subtitle / Tagline' }),
            instSubInput
          ]),
          el('button', { type: 'submit', className: 'btn btn-primary', text: 'Save Profile' })
        ])
      ])
    ]);

    // 2. Password Card
    var curPwd = el('input', { type: 'password', className: 'form-control', required: true, autocomplete: 'current-password' });
    var newPwd = el('input', { type: 'password', className: 'form-control', required: true, minlength: '4', autocomplete: 'new-password' });
    var cfmPwd = el('input', { type: 'password', className: 'form-control', required: true, minlength: '4', autocomplete: 'new-password' });

    var pwdCard = el('div', { className: 'card' }, [
      el('div', { className: 'card-header' }, [
        el('div', {}, [
          el('h2', { className: 'card-title', text: 'Change Admin Password' }),
          el('p', { className: 'card-subtitle', text: 'Stored locally as a salted SHA-256 hash.' })
        ])
      ]),
      el('div', { className: 'card-body' }, [
        el('form', {
          onSubmit: function (ev) {
            ev.preventDefault();
            if (newPwd.value !== cfmPwd.value) {
              toast('New password and confirmation do not match.', 'error');
              cfmPwd.focus();
              return;
            }
            try {
              SRMS.storage.changePassword(curPwd.value, newPwd.value);
              curPwd.value = '';
              newPwd.value = '';
              cfmPwd.value = '';
              toast('Password changed successfully.', 'success');
            } catch (err) {
              toast(err.message, 'error');
            }
          }
        }, [
          el('div', { className: 'form-group' }, [
            el('label', { className: 'form-label', text: 'Current Password' }),
            curPwd
          ]),
          el('div', { className: 'form-grid' }, [
            el('div', { className: 'form-group' }, [
              el('label', { className: 'form-label', text: 'New Password' }),
              newPwd
            ]),
            el('div', { className: 'form-group' }, [
              el('label', { className: 'form-label', text: 'Confirm New Password' }),
              cfmPwd
            ])
          ]),
          el('button', { type: 'submit', className: 'btn btn-primary', style: { marginTop: '14px' }, text: 'Update Password' })
        ])
      ])
    ]);

    container.appendChild(el('div', { className: 'settings-grid' }, [instCard, pwdCard]));

    // 3. Grading Scale Card
    var workingScale = settings.gradingScale.map(function (r) {
      return { min: r.min, max: r.max, grade: r.grade, point: r.point };
    });
    var gradeErrorBox = el('div', { className: 'banner banner-danger hidden', style: { marginTop: '12px', marginBottom: '0' } });
    var gradeTbody = el('tbody');

    function renderGradeRows() {
      clear(gradeTbody);
      workingScale.forEach(function (row, idx) {
        var minIn = el('input', {
          type: 'number', className: 'grade-input grade-input-sm', min: '0', max: '100', step: '1',
          value: row.min,
          onInput: function () { row.min = minIn.value === '' ? '' : Number(minIn.value); }
        });
        var maxIn = el('input', {
          type: 'number', className: 'grade-input grade-input-sm', min: '0', max: '100', step: '1',
          value: row.max,
          onInput: function () { row.max = maxIn.value === '' ? '' : Number(maxIn.value); }
        });
        var gradeIn = el('input', {
          type: 'text', className: 'grade-input grade-input-sm',
          value: row.grade,
          onInput: function () { row.grade = gradeIn.value; }
        });
        var ptIn = el('input', {
          type: 'number', className: 'grade-input', min: '0', max: '5', step: '0.01',
          value: Number(row.point).toFixed(2),
          onInput: function () { row.point = ptIn.value === '' ? '' : Number(ptIn.value); }
        });

        gradeTbody.appendChild(el('tr', {}, [
          el('td', {}, minIn),
          el('td', {}, maxIn),
          el('td', {}, gradeIn),
          el('td', {}, ptIn),
          el('td', { className: 'text-right' }, [
            el('button', {
              type: 'button',
              className: 'btn btn-danger-outline btn-sm',
              disabled: workingScale.length <= 1,
              onClick: function () {
                workingScale.splice(idx, 1);
                renderGradeRows();
              }
            }, icon('trash', 14))
          ])
        ]));
      });
    }
    renderGradeRows();

    container.appendChild(el('div', { className: 'card' }, [
      el('div', { className: 'card-header' }, [
        el('div', {}, [
          el('h2', { className: 'card-title', text: 'Grading Scale (Percentage Based)' }),
          el('p', { className: 'card-subtitle', text: 'Must cover 0–100% continuously with no overlaps or gaps.' })
        ]),
        el('div', { className: 'btn-group' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-secondary btn-sm',
            onClick: function () {
              workingScale.push({ min: 0, max: 0, grade: '', point: 0 });
              renderGradeRows();
            }
          }, [icon('plus', 14), 'Add Row']),
          el('button', {
            type: 'button',
            className: 'btn btn-secondary btn-sm',
            text: 'Reset Default',
            onClick: async function () {
              var ok = await SRMS.ui.confirm({
                title: 'Reset Grading Scale',
                message: 'Restore the default grading table (A+ to F)?',
                confirmText: 'Reset'
              });
              if (!ok) return;
              workingScale = SRMS.storage.resetGradingScale();
              gradeErrorBox.classList.add('hidden');
              renderGradeRows();
              toast('Default grading scale restored.', 'success');
            }
          })
        ])
      ]),
      el('div', { className: 'card-body' }, [
        el('div', { className: 'table-wrap' }, [
          el('table', { className: 'table table-compact' }, [
            el('thead', {}, el('tr', {}, [
              el('th', { text: 'Min %' }),
              el('th', { text: 'Max %' }),
              el('th', { text: 'Letter Grade' }),
              el('th', { text: 'Grade Point' }),
              el('th', { className: 'text-right', text: 'Remove' })
            ])),
            gradeTbody
          ])
        ]),
        gradeErrorBox,
        el('div', { style: { marginTop: '14px' } }, [
          el('button', {
            type: 'button',
            className: 'btn btn-primary',
            text: 'Save Grading Scale',
            onClick: function () {
              var check = SRMS.storage.validateGradingScale(workingScale);
              if (!check.valid) {
                clear(gradeErrorBox);
                gradeErrorBox.appendChild(el('div', {}, [
                  el('strong', { text: 'Please fix the grading scale:' }),
                  el('ul', { className: 'validation-list' }, check.errors.map(function (e) {
                    return el('li', { text: e });
                  }))
                ]));
                gradeErrorBox.classList.remove('hidden');
                return;
              }
              gradeErrorBox.classList.add('hidden');
              workingScale = SRMS.storage.updateGradingScale(workingScale);
              renderGradeRows();
              toast('Grading scale saved.', 'success');
            }
          })
        ])
      ])
    ]));

    // 4. Backup, Restore, Sample Data & Reset Card
    var fileInput = el('input', {
      type: 'file',
      accept: '.json,application/json',
      className: 'file-input-hidden',
      onChange: function () {
        var file = fileInput.files && fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          var check = SRMS.storage.validateBackupText(String(reader.result || ''));
          if (!check.valid) {
            openModal({
              title: 'Invalid Backup File',
              body: [
                el('p', { style: { marginTop: '0', color: 'var(--text-secondary)' }, text: 'This file failed validation and was NOT restored:' }),
                el('ul', { className: 'validation-list' }, check.errors.slice(0, 20).map(function (e) {
                  return el('li', { text: e });
                }))
              ],
              footer: el('button', { type: 'button', className: 'btn btn-secondary', text: 'Close', onClick: closeModal })
            });
            return;
          }
          var s = check.summary;
          openModal({
            title: 'Confirm Backup Restore',
            size: 'sm',
            body: [
              el('p', { style: { marginTop: '0', color: 'var(--text-secondary)' }, text: 'Backup validated successfully! Restoring will replace all current data with:' }),
              el('ul', { style: { margin: '8px 0 0', paddingLeft: '18px', fontSize: '13.5px' } }, [
                el('li', { text: 'Institute: ' + s.instituteName }),
                el('li', { text: 'Students: ' + s.students }),
                el('li', { text: 'Subjects: ' + s.subjects }),
                el('li', { text: 'Exams: ' + s.exams }),
                el('li', { text: 'Mark entries: ' + s.markEntries })
              ]),
              el('div', { className: 'banner banner-warning', style: { marginTop: '12px', marginBottom: '0' }, text: 'Your current local data will be overwritten.' })
            ],
            footer: [
              el('button', { type: 'button', className: 'btn btn-secondary', text: 'Cancel', onClick: closeModal }),
              el('button', {
                type: 'button',
                className: 'btn btn-primary',
                text: 'Restore Backup',
                onClick: function () {
                  try {
                    SRMS.storage.restoreBackupData(check.normalized);
                    closeModal();
                    toast('Backup restored successfully.', 'success');
                    renderAppShell();
                  } catch (err) {
                    toast(err.message, 'error');
                  }
                }
              })
            ]
          });
        };
        reader.onerror = function () {
          toast('Failed to read the selected file.', 'error');
        };
        reader.readAsText(file);
      }
    });

    container.appendChild(el('div', { className: 'card' }, [
      el('div', { className: 'card-header' }, [
        el('div', {}, [
          el('h2', { className: 'card-title', text: 'Backup, Restore & Data Management' }),
          el('p', { className: 'card-subtitle', text: 'Current database: ' + counts.students + ' students, ' + counts.subjects + ' subjects, ' + counts.exams + ' exams.' })
        ])
      ]),
      el('div', { className: 'card-body' }, [
        fileInput,
        el('div', { className: 'btn-group' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-primary',
            onClick: function () {
              var dateStamp = new Date().toISOString().slice(0, 10);
              var json = SRMS.storage.exportBackupJSON();
              downloadText('srms-backup-' + dateStamp + '.json', json, 'application/json');
              toast('Backup JSON downloaded.', 'success');
            }
          }, [icon('download', 15), 'Export JSON Backup']),
          el('button', {
            type: 'button',
            className: 'btn btn-secondary',
            onClick: function () { fileInput.click(); }
          }, [icon('upload', 15), 'Restore JSON Backup']),
          el('button', {
            type: 'button',
            className: 'btn btn-secondary',
            onClick: function () {
              var added = SRMS.storage.seedSampleData();
              toast(
                added.students + added.subjects + added.exams > 0
                  ? 'Loaded ' + added.students + ' sample students, ' + added.subjects + ' subjects, ' + added.exams + ' exams.'
                  : 'Sample data is already present.',
                'info'
              );
              renderAppShell();
            }
          }, 'Load Sample Data'),
          hasSample ? el('button', {
            type: 'button',
            className: 'btn btn-danger-outline',
            onClick: async function () {
              var ok = await SRMS.ui.confirm({
                title: 'Clear Sample Data',
                message: 'Remove all sample students, subjects, exams, and marks?',
                detail: 'Manually added records will remain untouched.',
                confirmText: 'Clear Sample Data',
                danger: true
              });
              if (!ok) return;
              SRMS.storage.clearSampleData();
              toast('Sample data cleared.', 'success');
              renderAppShell();
            }
          }, 'Clear Sample Data') : null,
          el('button', {
            type: 'button',
            className: 'btn btn-danger',
            onClick: async function () {
              var ok = await SRMS.ui.confirm({
                title: 'Reset All Data',
                message: 'This will permanently delete ALL students, subjects, exams, and marks from this browser.',
                detail: 'Your password and institute name will be preserved. Export a backup first if needed.',
                confirmText: 'Reset Everything',
                danger: true,
                requireText: 'RESET'
              });
              if (!ok) return;
              SRMS.storage.resetAllData();
              SRMS.state.dashboardExamId = '';
              toast('All data has been reset.', 'success');
              renderAppShell();
            }
          }, [icon('trash', 15), 'Reset All Data'])
        ])
      ])
    ]));
  }

  // Register core routes
  SRMS.routes.dashboard = renderDashboard;
  SRMS.routes.settings = renderSettings;
  SRMS.navigate = navigate;
  SRMS.refresh = renderAppShell;

  // Global keyboard & mobile backdrop wiring
  SRMS.init = function () {
    var backdrop = document.getElementById('sidebar-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', closeMobileSidebar);
    }

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        var modalRoot = document.getElementById('modal-root');
        if (modalRoot && modalRoot.firstChild) {
          closeModal();
        } else {
          closeMobileSidebar();
        }
      }
    });

    // Seed sample data automatically on very first fresh run so the user can test immediately (and clear anytime)
    var counts = SRMS.storage.getCounts();
    if (counts.students === 0 && counts.subjects === 0 && counts.exams === 0) {
      try {
        if (!global.localStorage.getItem('srms_initialized_once')) {
          SRMS.storage.seedSampleData();
          global.localStorage.setItem('srms_initialized_once', '1');
        }
      } catch (err) {
        // Ignore if storage blocked
      }
    }

    if (SRMS.storage.isAuthenticated()) {
      renderAppShell();
    } else {
      renderLogin();
    }
  };

  document.addEventListener('DOMContentLoaded', SRMS.init);
})(window);
