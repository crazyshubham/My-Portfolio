/*
	Editorial by HTML5 UP
	html5up.net | @ajlkn
	Free for personal and commercial use under the CCA 3.0 license (html5up.net/license)
*/

(function($) {

	var	$window = $(window),
		$head = $('head'),
		$body = $('body');

	// Breakpoints.
		breakpoints({
			xlarge:   [ '1281px',  '1680px' ],
			large:    [ '981px',   '1280px' ],
			medium:   [ '737px',   '980px'  ],
			small:    [ '481px',   '736px'  ],
			xsmall:   [ '361px',   '480px'  ],
			xxsmall:  [ null,      '360px'  ],
			'xlarge-to-max':    '(min-width: 1681px)',
			'small-to-xlarge':  '(min-width: 481px) and (max-width: 1680px)'
		});

	// Stops animations/transitions until the page has ...

		// ... loaded.
			$window.on('load', function() {
				window.setTimeout(function() {
					$body.removeClass('is-preload');
				}, 100);
			});

		// ... stopped resizing.
			var resizeTimeout;

			$window.on('resize', function() {

				// Mark as resizing.
					$body.addClass('is-resizing');

				// Unmark after delay.
					clearTimeout(resizeTimeout);

					resizeTimeout = setTimeout(function() {
						$body.removeClass('is-resizing');
					}, 100);

			});

	// Fixes.

		// Object fit images.
			if (!browser.canUse('object-fit')
			||	browser.name == 'safari')
				$('.image.object').each(function() {

					var $this = $(this),
						$img = $this.children('img');

					// Hide original image.
						$img.css('opacity', '0');

					// Set background.
						$this
							.css('background-image', 'url("' + $img.attr('src') + '")')
							.css('background-size', $img.css('object-fit') ? $img.css('object-fit') : 'cover')
							.css('background-position', $img.css('object-position') ? $img.css('object-position') : 'center');

				});

	// Sidebar.
		var $sidebar = $('#sidebar'),
			$sidebar_inner = $sidebar.children('.inner');

		// Inactive by default on <= large.
			breakpoints.on('<=large', function() {
				$sidebar.addClass('inactive');
			});

			breakpoints.on('>large', function() {
				$sidebar.removeClass('inactive');
			});

		// Hack: Workaround for Chrome/Android scrollbar position bug.
			if (browser.os == 'android'
			&&	browser.name == 'chrome')
				$('<style>#sidebar .inner::-webkit-scrollbar { display: none; }</style>')
					.appendTo($head);

		// Toggle.
			$('<a href="#sidebar" class="toggle">Toggle</a>')
				.appendTo($sidebar)
				.on('click', function(event) {

					// Prevent default.
						event.preventDefault();
						event.stopPropagation();

					// Toggle.
						$sidebar.toggleClass('inactive');

				});

		// Events.

			// Link clicks.
				$sidebar.on('click', 'a', function(event) {

					// >large? Bail.
						if (breakpoints.active('>large'))
							return;

					// Vars.
						var $a = $(this),
							href = $a.attr('href'),
							target = $a.attr('target');

					// Prevent default.
						event.preventDefault();
						event.stopPropagation();

					// Check URL.
						if (!href || href == '#' || href == '')
							return;

					// Hide sidebar.
						$sidebar.addClass('inactive');

					// Redirect to href.
						setTimeout(function() {

							if (target == '_blank')
								window.open(href);
							else
								window.location.href = href;

						}, 500);

				});

			// Prevent certain events inside the panel from bubbling.
				$sidebar.on('click touchend touchstart touchmove', function(event) {

					// >large? Bail.
						if (breakpoints.active('>large'))
							return;

					// Prevent propagation.
						event.stopPropagation();

				});

			// Hide panel on body click/tap.
				$body.on('click touchend', function(event) {

					// >large? Bail.
						if (breakpoints.active('>large'))
							return;

					// Deactivate.
						$sidebar.addClass('inactive');

				});

		// Scroll lock.
		// Note: If you do anything to change the height of the sidebar's content, be sure to
		// trigger 'resize.sidebar-lock' on $window so stuff doesn't get out of sync.

			$window.on('load.sidebar-lock', function() {

				var sh, wh, st;

				// Reset scroll position to 0 if it's 1.
					if ($window.scrollTop() == 1)
						$window.scrollTop(0);

				$window
					.on('scroll.sidebar-lock', function() {

						var x, y;

						// <=large? Bail.
							if (breakpoints.active('<=large')) {

								$sidebar_inner
									.data('locked', 0)
									.css('position', '')
									.css('top', '');

								return;

							}

						// Calculate positions.
							x = Math.max(sh - wh, 0);
							y = Math.max(0, $window.scrollTop() - x);

						// Lock/unlock.
							if ($sidebar_inner.data('locked') == 1) {

								if (y <= 0)
									$sidebar_inner
										.data('locked', 0)
										.css('position', '')
										.css('top', '');
								else
									$sidebar_inner
										.css('top', -1 * x);

							}
							else {

								if (y > 0)
									$sidebar_inner
										.data('locked', 1)
										.css('position', 'fixed')
										.css('top', -1 * x);

							}

					})
					.on('resize.sidebar-lock', function() {

						// Calculate heights.
							wh = $window.height();
							sh = $sidebar_inner.outerHeight() + 30;

						// Trigger scroll.
							$window.trigger('scroll.sidebar-lock');

					})
					.trigger('resize.sidebar-lock');

				});

	// Menu.
		var $menu = $('#menu'),
			$menu_openers = $menu.children('ul').find('.opener');

		// Openers.
			$menu_openers.each(function() {

				var $this = $(this);

				$this.on('click', function(event) {

					// Prevent default.
						event.preventDefault();

					// Toggle.
						$menu_openers.not($this).removeClass('active');
						$this.toggleClass('active');

					// Trigger resize (sidebar lock).
						$window.triggerHandler('resize.sidebar-lock');

				});

			});

})(jQuery);


/* ==========================================================================
   Portfolio enhancements (vanilla JS)
   1. Light/dark theme toggle        2. Skill bars fill on scroll (and in print)
   3. Current page in menu           4. Click-to-zoom lightbox (a.zoom links)
   5. Project filter chips           6. Print / save-as-PDF button
   7. Calmer videos for reduced-motion visitors
   ========================================================================== */
(function () {
	'use strict';

	var root = document.documentElement;
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// Safety net: if the window "load" event is delayed (slow or blocked requests), still reveal the page.
	window.setTimeout(function () { document.body.classList.remove('is-preload'); }, 1500);

	function store(key, value) {
		try {
			if (value === undefined) return localStorage.getItem(key);
			localStorage.setItem(key, value);
		} catch (e) { return null; }
	}

	// 1. Theme ---------------------------------------------------------------
	function systemPrefersDark() {
		return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
	}
	function currentTheme() {
		return root.getAttribute('data-theme') || 'light';
	}

	var saved = store('theme');
	if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);

	// The theme toggle button lives in the HTML and has its own inline script.

	// 2. Skill bars ----------------------------------------------------------
	var fills = document.querySelectorAll('.skill-bar-fill');
	if (fills.length && 'IntersectionObserver' in window && !reduceMotion) {
		var targets = [];
		fills.forEach(function (el) {
			targets.push(el.style.width);
			el.style.width = '0%';
		});
		var io = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) return;
				var i = Array.prototype.indexOf.call(fills, entry.target);
				entry.target.style.width = targets[i];
				io.unobserve(entry.target);
			});
		}, { threshold: 0.4 });
		fills.forEach(function (el) { io.observe(el); });
		// Printing from the top of the page: make sure every bar is full.
		window.addEventListener('beforeprint', function () {
			fills.forEach(function (el, i) { el.style.width = targets[i]; });
		});
	}

	// 3. Current page in menu (also set in the HTML; this is a safety net) ---
	var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
	document.querySelectorAll('#menu a[href]').forEach(function (a) {
		var file = (a.getAttribute('href').split('/').pop() || '').toLowerCase();
		if (file === here) {
			a.classList.add('is-current');
			a.setAttribute('aria-current', 'page');
		}
	});

	// 4. Lightbox: <a class="zoom" href="full-size.jpg"><img ...></a> ---------
	var zoomLinks = document.querySelectorAll('a.zoom');
	if (zoomLinks.length) {
		var box = document.createElement('div');
		box.className = 'lightbox';
		box.setAttribute('role', 'dialog');
		box.setAttribute('aria-modal', 'true');
		box.setAttribute('aria-label', 'Enlarged image');
		var big = document.createElement('img');
		var close = document.createElement('button');
		close.type = 'button';
		close.className = 'lightbox-close';
		close.setAttribute('aria-label', 'Close');
		close.innerHTML = '&times;';
		box.appendChild(big);
		box.appendChild(close);
		document.body.appendChild(box);

		var lastFocus = null;
		var openBox = function (href, alt, from) {
			lastFocus = from;
			big.src = href;
			big.alt = alt || '';
			box.classList.add('is-open');
			close.focus();
		};
		var shut = function () {
			box.classList.remove('is-open');
			if (lastFocus && lastFocus.focus) lastFocus.focus();
		};

		zoomLinks.forEach(function (a) {
			a.addEventListener('click', function (e) {
				if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // let "open in new tab" work
				e.preventDefault();
				e.stopPropagation();
				var im = a.querySelector('img');
				openBox(a.getAttribute('href'), im ? im.alt : '', a);
			});
		});
		box.addEventListener('click', function (e) { e.stopPropagation(); shut(); });
		document.addEventListener('keydown', function (e) {
			if (!box.classList.contains('is-open')) return;
			if (e.key === 'Escape') shut();
			if (e.key === 'Tab') { e.preventDefault(); close.focus(); } // keep focus inside the dialog
		});
	}

	// 5. Project filters -----------------------------------------------------
	var cards = document.querySelectorAll('.project-card[data-category]');
	if (cards.length) {
		var groups = [
			['all', 'All'],
			['ml', 'AI, ML & NLP'],
			['viz', 'Analytics & visualisation'],
			['web', 'Web apps'],
			['mobile', 'Mobile'],
			['voice', 'Voice tools']
		];
		var bar = document.createElement('div');
		bar.className = 'filter-bar';
		bar.setAttribute('role', 'group');
		bar.setAttribute('aria-label', 'Filter projects');
		var status = document.createElement('p');
		status.className = 'filter-status';
		status.setAttribute('aria-live', 'polite');

		var inGroup = function (card, key) {
			return key === 'all' || card.getAttribute('data-category').split(' ').indexOf(key) > -1;
		};
		var chips = groups.map(function (g) {
			var count = Array.prototype.filter.call(cards, function (c) { return inGroup(c, g[0]); }).length;
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'chip';
			b.textContent = g[1] + ' (' + count + ')';
			b.setAttribute('aria-pressed', g[0] === 'all' ? 'true' : 'false');
			b.addEventListener('click', function () { apply(g[0]); });
			bar.appendChild(b);
			return b;
		});
		var apply = function (key) {
			var shown = 0;
			cards.forEach(function (card) {
				var show = inGroup(card, key);
				card.hidden = !show;
				if (show) shown++;
			});
			chips.forEach(function (b, i) { b.setAttribute('aria-pressed', groups[i][0] === key ? 'true' : 'false'); });
			status.textContent = key === 'all' ? '' : 'Showing ' + shown + ' of ' + cards.length + ' projects';
		};
		var catalog = cards[0].parentNode;
		catalog.before(bar);
		catalog.before(status);
	}

	// 6. Print / save as PDF -------------------------------------------------
	document.querySelectorAll('[data-print]').forEach(function (b) {
		b.hidden = false;
		b.addEventListener('click', function () { window.print(); });
	});

	// 7. Videos: don't autoplay for people who asked for less motion ---------
	if (reduceMotion) {
		document.querySelectorAll('video[autoplay]').forEach(function (v) {
			v.removeAttribute('autoplay');
			v.pause();
			v.controls = true;
		});
	}
})();
