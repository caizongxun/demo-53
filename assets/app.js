(function () {
  'use strict';

  var THEME_KEY = 'blackbriar_theme_v1';
  var VALID_THEMES = ['obsidian', 'parchment', 'oxblood'];

  function applyTheme(theme) {
    var t = VALID_THEMES.indexOf(theme) !== -1 ? theme : 'obsidian';
    document.documentElement.setAttribute('data-theme', t);
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch (e) {
      /* ignore storage restrictions */
    }
    var btns = document.querySelectorAll('[data-theme-set]');
    btns.forEach(function (btn) {
      var active = btn.getAttribute('data-theme-set') === t;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function initThemes() {
    var saved = 'obsidian';
    try {
      saved = localStorage.getItem(THEME_KEY) || document.documentElement.getAttribute('data-theme') || 'obsidian';
    } catch (e) {
      saved = document.documentElement.getAttribute('data-theme') || 'obsidian';
    }
    applyTheme(saved);

    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-theme-set'));
      });
    });
  }

  /* Mobile Drawer */
  function initMobileDrawer() {
    var openBtn = document.getElementById('mobileMenuOpen');
    var closeBtn = document.getElementById('mobileMenuClose');
    var drawer = document.getElementById('mobileDrawer');
    if (!openBtn || !closeBtn || !drawer) return;

    function setOpen(isOpen) {
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    openBtn.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) setOpen(false);
    });
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false);
    });
  }

  /* Hero Stencil Quick-Inspect */
  var STENCILS = {
    moth: {
      needle: '3RL + 5RL Tight',
      zone: 'Sternum / Forearm',
      fee: '$340 Fixed Flash'
    },
    dagger: {
      needle: '5RL + 7CM Stipple',
      zone: 'Inner Forearm / Shin',
      fee: '$390 Fixed Flash'
    },
    serpent: {
      needle: '3RL + 9M Whip',
      zone: 'Upper Arm / Rib',
      fee: '$460 Fixed Flash'
    }
  };

  function initHeroStencils() {
    var tabs = document.querySelectorAll('[data-stencil-key]');
    var elNeedle = document.getElementById('stencilNeedle');
    var elZone = document.getElementById('stencilZone');
    var elFee = document.getElementById('stencilFee');
    if (!tabs.length || !elNeedle) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-stencil-key');
        var data = STENCILS[key];
        if (!data) return;
        tabs.forEach(function (b) {
          b.setAttribute('aria-pressed', b === tab ? 'true' : 'false');
        });
        elNeedle.textContent = data.needle;
        elZone.textContent = data.zone;
        elFee.textContent = data.fee;
      });
    });
  }

  /* Interactive Tattoo Placement, Size & Session Estimator */
  var STYLES = {
    botanical: { label: 'Fine-Line Botanical', mult: 1.0, needles: '3RL + 5RL Bugpin' },
    blackwork: { label: 'Illustrative Blackwork', mult: 1.15, needles: '5RL + 9RS + 11CM' },
    ornamental: { label: 'Ornamental Dotwork', mult: 1.2, needles: '3RL Tight + 7RL' },
    micro: { label: 'Micro-Realism', mult: 1.35, needles: '1RL + 3RL + 7CM' },
    neotrad: { label: 'Neo-Traditional', mult: 1.25, needles: '7RL + 11CM + 13M' }
  };

  var ZONES = {
    forearm: {
      label: 'Inner Forearm',
      pain: 4,
      painText: '4 / 10 — Low-Moderate',
      note: 'Stable dermal canvas with minimal distortion; holds delicate 3RL linework cleanly over decades.',
      cx: 35, cy: 132, r: 10, mult: 1.0
    },
    shoulder: {
      label: 'Upper Arm / Shoulder',
      pain: 3,
      painText: '3 / 10 — Mild',
      note: 'Generous muscle cushion makes long blackwork or floral wrap sessions comfortable.',
      cx: 41, cy: 84, r: 11, mult: 1.0
    },
    ribcage: {
      label: 'Ribcage / Sternum',
      pain: 8,
      painText: '8 / 10 — High',
      note: 'Thin tissue over bone with breath movement; artists pace passes with shorter 90-minute blocks.',
      cx: 80, cy: 110, r: 11, mult: 1.15
    },
    spine: {
      label: 'Spine / Upper Back',
      pain: 7,
      painText: '7 / 10 — Elevated',
      note: 'High-impact vertical axis ideal for botanical stems and ornamental symmetry.',
      cx: 80, cy: 76, r: 10, mult: 1.1
    },
    calf: {
      label: 'Outer Calf / Shin',
      pain: 5,
      painText: '5 / 10 — Moderate',
      note: 'Broad vertical plane for daggers and serpents; expect slight swelling for 48 hours.',
      cx: 66, cy: 204, r: 10, mult: 1.05
    },
    collarbone: {
      label: 'Collarbone / Neck',
      pain: 7,
      painText: '7 / 10 — Sharp',
      note: 'Delicate skin requires lighter machine voltage and strict UV sun protection post-heal.',
      cx: 95, cy: 62, r: 9, mult: 1.15
    }
  };

  var SIZES = {
    micro: { label: 'Micro (2 in / 5 cm)', baseHours: 1.0, deposit: 100 },
    small: { label: 'Small (4 in / 10 cm)', baseHours: 2.0, deposit: 120 },
    medium: { label: 'Medium (6 in / 15 cm)', baseHours: 3.25, deposit: 150 },
    large: { label: 'Large Piece (9 in / 23 cm)', baseHours: 5.0, deposit: 200 },
    sleeve: { label: 'Half Sleeve / Panel (12+ in)', baseHours: 8.5, deposit: 250 }
  };

  var DENSITIES = {
    linework: { label: 'Single-Needle Linework', mult: 0.9 },
    whip: { label: 'Whip-Shaded Black & Grey', mult: 1.1 },
    heavy: { label: 'Heavy Blackwork / Color Accent', mult: 1.3 }
  };

  var TIERS = {
    resident: { label: 'Resident Artist ($180/hr)', rate: 180, artist: 'Sloane Mercer (Resident)' },
    senior: { label: 'Senior Specialist ($220/hr)', rate: 220, artist: 'Dante Kurosawa (Senior)' },
    founder: { label: 'Studio Founder ($260/hr)', rate: 260, artist: 'Maren Solberg (Founder)' }
  };

  var estState = {
    style: 'botanical',
    zone: 'forearm',
    size: 'medium',
    density: 'whip',
    tier: 'senior'
  };

  var lastComputed = null;

  function roundHalf(num) {
    return Math.max(1.0, Math.round(num * 2) / 2);
  }

  function updateEstimator() {
    var st = STYLES[estState.style];
    var zn = ZONES[estState.zone];
    var sz = SIZES[estState.size];
    var dn = DENSITIES[estState.density];
    var tr = TIERS[estState.tier];

    var hours = roundHalf(sz.baseHours * st.mult * zn.mult * dn.mult);
    var sessions = hours > 5.5 ? 2 : 1;
    var low = Math.round((hours * tr.rate) / 10) * 10;
    var high = Math.round(((hours + 0.5) * tr.rate) / 10) * 10;
    var healWindow = dn.mult >= 1.3 ? '21–28 days' : (dn.mult >= 1.1 ? '14–21 days' : '10–14 days');

    lastComputed = {
      type: 'Custom Estimate',
      title: st.label + ' — ' + zn.label,
      size: sz.label,
      density: dn.label,
      hoursText: hours.toFixed(1) + ' hrs · ' + sessions + (sessions > 1 ? ' Sessions' : ' Session'),
      quoteText: '$' + low + ' – $' + high,
      depositText: '$' + sz.deposit,
      artist: tr.artist
    };

    var elZoneTitle = document.getElementById('estZoneTitle');
    var elZoneNote = document.getElementById('estZoneNote');
    var elPainLabel = document.getElementById('estPainLabel');
    var elPainFill = document.getElementById('estPainFill');
    var elQuote = document.getElementById('estQuoteRange');
    var elDeposit = document.getElementById('estDepositNote');
    var elDuration = document.getElementById('estDuration');
    var elNeedles = document.getElementById('estNeedles');
    var elHeal = document.getElementById('estHeal');
    var elRate = document.getElementById('estRate');
    var elDot = document.getElementById('anatomyMarker');
    var elRing = document.getElementById('anatomyPulse');

    if (elZoneTitle) elZoneTitle.textContent = zn.label;
    if (elZoneNote) elZoneNote.textContent = zn.note;
    if (elPainLabel) elPainLabel.textContent = zn.painText;
    if (elPainFill) elPainFill.style.width = (zn.pain * 10) + '%';
    if (elQuote) elQuote.textContent = lastComputed.quoteText;
    if (elDeposit) elDeposit.textContent = 'Deposit: ' + lastComputed.depositText + ' (applied to final session total)';
    if (elDuration) elDuration.textContent = lastComputed.hoursText;
    if (elNeedles) elNeedles.textContent = st.needles;
    if (elHeal) elHeal.textContent = healWindow;
    if (elRate) elRate.textContent = '$' + tr.rate + ' / hr';

    if (elDot && elRing) {
      elDot.setAttribute('cx', String(zn.cx));
      elDot.setAttribute('cy', String(zn.cy));
      elRing.setAttribute('cx', String(zn.cx));
      elRing.setAttribute('cy', String(zn.cy));
      elRing.setAttribute('r', String(zn.r + 5));
    }
  }

  function bindChoiceGroup(attr, stateKey) {
    var btns = document.querySelectorAll('[' + attr + ']');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute(attr);
        estState[stateKey] = val;
        btns.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        updateEstimator();
      });
    });
  }

  /* Booking Dossier State */
  function attachToBooking(payload, shouldScroll) {
    var elType = document.getElementById('dossierType');
    var elTitle = document.getElementById('dossierPiece');
    var elSize = document.getElementById('dossierSize');
    var elDuration = document.getElementById('dossierDuration');
    var elQuote = document.getElementById('dossierQuote');
    var elDeposit = document.getElementById('dossierDeposit');
    var elArtistSelect = document.getElementById('bookArtist');
    var elNotes = document.getElementById('bookNotes');

    if (elType) elType.textContent = payload.type;
    if (elTitle) elTitle.textContent = payload.title;
    if (elSize) elSize.textContent = payload.size;
    if (elDuration) elDuration.textContent = payload.hoursText;
    if (elQuote) elQuote.textContent = payload.quoteText;
    if (elDeposit) elDeposit.textContent = payload.depositText;

    if (elArtistSelect && payload.artist) {
      for (var i = 0; i < elArtistSelect.options.length; i++) {
        if (elArtistSelect.options[i].value === payload.artist) {
          elArtistSelect.selectedIndex = i;
          break;
        }
      }
    }
    if (elNotes && payload.notePrefill) {
      elNotes.value = payload.notePrefill;
    }

    if (shouldScroll) {
      var bookSec = document.getElementById('book');
      if (bookSec) bookSec.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function initEstimator() {
    bindChoiceGroup('data-est-style', 'style');
    bindChoiceGroup('data-est-zone', 'zone');
    bindChoiceGroup('data-est-size', 'size');
    bindChoiceGroup('data-est-density', 'density');
    bindChoiceGroup('data-est-tier', 'tier');
    updateEstimator();

    var loadBtn = document.getElementById('loadEstimateBtn');
    if (loadBtn) {
      loadBtn.addEventListener('click', function () {
        if (!lastComputed) return;
        attachToBooking({
          type: lastComputed.type,
          title: lastComputed.title,
          size: lastComputed.size + ' · ' + lastComputed.density,
          hoursText: lastComputed.hoursText,
          quoteText: lastComputed.quoteText,
          depositText: lastComputed.depositText,
          artist: lastComputed.artist,
          notePrefill: 'Loaded from Session Estimator: ' + lastComputed.title + ' (' + lastComputed.size + ', ' + lastComputed.density + ').'
        }, true);
      });
    }
  }

  /* Flash Sheet Filtering & Claiming */
  function initFlashSheet() {
    var filters = document.querySelectorAll('[data-flash-filter]');
    var cards = document.querySelectorAll('[data-flash-cat]');
    var countEl = document.getElementById('flashCount');

    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-flash-filter');
        filters.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        var visible = 0;
        cards.forEach(function (card) {
          var match = cat === 'all' || card.getAttribute('data-flash-cat') === cat;
          card.hidden = !match;
          if (match) visible += 1;
        });
        if (countEl) {
          countEl.textContent = 'Showing ' + visible + ' of ' + cards.length + ' archival flash designs';
        }
      });
    });

    document.querySelectorAll('[data-claim-flash]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-claim-flash');
        var title = btn.getAttribute('data-flash-title');
        var size = btn.getAttribute('data-flash-size');
        var price = btn.getAttribute('data-flash-price');
        var artist = btn.getAttribute('data-flash-artist');
        attachToBooking({
          type: 'Flash Claim (' + id + ')',
          title: title,
          size: size,
          hoursText: '2.0 – 2.5 hrs · 1 Session',
          quoteText: price + ' Fixed Flash',
          depositText: '$100',
          artist: artist,
          notePrefill: 'Requesting to claim flash piece ' + id + ' — ' + title + ' (' + size + ', ' + price + ').'
        }, true);
      });
    });
  }

  /* Artist Quick-Select */
  function initArtistSelect() {
    document.querySelectorAll('[data-request-artist]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var artist = btn.getAttribute('data-request-artist');
        var sel = document.getElementById('bookArtist');
        if (sel) {
          for (var i = 0; i < sel.options.length; i++) {
            if (sel.options[i].value === artist) {
              sel.selectedIndex = i;
              break;
            }
          }
        }
        var bookSec = document.getElementById('book');
        if (bookSec) bookSec.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  /* 4-Phase Healing Timeline Switcher */
  var PHASES = {
    p1: {
      title: 'Days 1–3: Second-Skin Seal & Plasma Cushion',
      summary: 'Your studio-applied sterile dermal membrane seals out airborne bacteria while letting natural plasma hydrate fresh fine lines.',
      dos: [
        'Keep the initial sterile film on for 24–72 hours if edges stay sealed.',
        'Shower briefly with lukewarm water; pat surrounding skin dry.',
        'Remove slowly under warm running water if fluid leaks past the border.'
      ],
      donts: [
        'Do not submerge in baths, saunas, pools, or hot tubs.',
        'Avoid heavy cardio that causes trapped sweat under the film.',
        'Never re-bandage with household plastic wrap.'
      ]
    },
    p2: {
      title: 'Days 4–7: Gentle Wash & Micro-Flaking',
      summary: 'Once the film comes off, thin outer skin begins shedding like a mild sunburn. Keeping layers breathable preserves crisp edges.',
      dos: [
        'Wash twice daily with fragrance-free antimicrobial liquid soap.',
        'Blot dry with a clean single-use paper towel and air-dry 10 minutes.',
        'Apply a rice-grain layer of unscented botanical balm twice a day.'
      ],
      donts: [
        'Never pick, scratch, or pull loose ink flakes.',
        'Avoid petroleum jelly or thick suffocating ointments.',
        'Skip tight denim or wool cuffs rubbing directly across fresh work.'
      ]
    },
    p3: {
      title: 'Days 8–14: Silver-Skin Maturation',
      summary: 'Flaking subsides and a slightly matte "silver skin" sheen appears while the epidermis rebuilds over the pigment layer.',
      dos: [
        'Switch to a lightweight fragrance-free daily lotion morning and night.',
        'Resume moderate exercise with loose cotton layers over the piece.',
        'Keep freshly healed skin shaded outdoors.'
      ],
      donts: [
        'Do not exfoliate, shave over, or use retinol/AHA acids on the zone.',
        'Avoid direct midday sun exposure before the epidermis closes.',
        'Hold off on swimming until all surface texture feels flat.'
      ]
    },
    p4: {
      title: 'Weeks 3–6: Deep Dermis Settle & Touch-Up Check',
      summary: 'Pigment locks permanently into the dermis and true charcoal-black contrast returns. Complimentary 60-day studio check-ins apply.',
      dos: [
        'Apply broad-spectrum SPF 50+ whenever the tattoo sees daylight.',
        'Send a daylight healed photo at week 6 if any fine line needs a pass.',
        'Moisturize daily to keep blackwork saturated and crisp.'
      ],
      donts: [
        'Avoid tanning beds, which accelerate ink spread and fading.',
        'Do not judge final line density before week 4 settlement.',
        'Skip harsh alcohol-based sprays directly on healed fine-line work.'
      ]
    }
  };

  function initHealingTabs() {
    var btns = document.querySelectorAll('[data-phase-key]');
    var elTitle = document.getElementById('phaseTitle');
    var elSummary = document.getElementById('phaseSummary');
    var elDos = document.getElementById('phaseDos');
    var elDonts = document.getElementById('phaseDonts');
    if (!btns.length || !elTitle) return;

    function renderPhase(key) {
      var data = PHASES[key];
      if (!data) return;
      elTitle.textContent = data.title;
      elSummary.textContent = data.summary;
      elDos.innerHTML = data.dos.map(function (item) { return '<li>' + item + '</li>'; }).join('');
      elDonts.innerHTML = data.donts.map(function (item) { return '<li>' + item + '</li>'; }).join('');
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-phase-key');
        btns.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderPhase(key);
      });
    });
    renderPhase('p1');
  }

  /* Booking Desk Submission */
  function initBookingForm() {
    var form = document.getElementById('bookingForm');
    var status = document.getElementById('bookingStatus');
    var resetBtn = document.getElementById('resetDossierBtn');
    if (!form || !status) return;

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        attachToBooking({
          type: 'Custom Consultation',
          title: 'Open Concept Brief',
          size: 'To be confirmed at studio',
          hoursText: '30 min Free Consult',
          quoteText: 'Quoted after stencil review',
          depositText: '$100 upon slot lock'
        }, false);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('bookName').value || '').trim();
      var email = (document.getElementById('bookEmail').value || '').trim();
      var artist = document.getElementById('bookArtist').value;
      var windowSlot = document.getElementById('bookWindow').value;
      var ageOk = document.getElementById('bookAge').checked;
      var piece = document.getElementById('dossierPiece').textContent;
      var deposit = document.getElementById('dossierDeposit').textContent;

      status.className = 'form-status is-visible';
      if (name.length < 2 || email.indexOf('@') === -1 || !ageOk) {
        status.classList.add('form-status--error');
        status.innerHTML = '<strong>Please complete required fields:</strong> Enter your full name, a valid email address, and confirm you are 18 or older with government photo ID.';
        return;
      }

      var hash = 0;
      var seed = name + email + artist + piece;
      for (var i = 0; i < seed.length; i++) {
        hash = ((hash << 5) - hash) + seed.charCodeAt(i);
        hash |= 0;
      }
      var refNum = 1000 + (Math.abs(hash) % 9000);
      var ref = 'BB-' + refNum;

      status.classList.add('form-status--success');
      status.innerHTML =
        '<strong>Consultation Dossier Logged</strong><br>' +
        'Request for <strong>' + name.replace(/</g, '&lt;') + '</strong> with <strong>' + artist + '</strong> (' + windowSlot + ') — <em>' + piece + '</em>. ' +
        'A studio coordinator will send your stencil brief &amp; ' + deposit + ' deposit invoice to <strong>' + email.replace(/</g, '&lt;') + '</strong> within 24 hours.<br>' +
        '<span class="ref-code">' + ref + '</span>';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemes();
    initMobileDrawer();
    initHeroStencils();
    initEstimator();
    initFlashSheet();
    initArtistSelect();
    initHealingTabs();
    initBookingForm();
  });
})();
