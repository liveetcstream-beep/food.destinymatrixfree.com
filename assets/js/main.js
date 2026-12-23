// Main Website JavaScript
document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle & Search Integration
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navMenu.classList.toggle('open');
            mobileToggle.classList.toggle('active', isOpen);
            mobileToggle.setAttribute('aria-expanded', isOpen);
            mobileToggle.innerHTML = isOpen ? '&times;' : '&#9776;';
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && e.target !== mobileToggle) {
                navMenu.classList.remove('open');
                mobileToggle.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileToggle.innerHTML = '&#9776;';
            }
        });

        // Close menu on ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                mobileToggle.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileToggle.innerHTML = '&#9776;';
            }
        });
    }

    // Category Filtering & Pagination System
    const filterChips = document.querySelectorAll('.category-chip');
    const recipeCards = Array.from(document.querySelectorAll('.recipe-card'));
    // Ensure pagination container exists (either in HTML or created dynamically)
    let paginationContainer = document.getElementById('paginationControls');
    if (!paginationContainer) {
        const grid = document.getElementById('allPostsGrid');
        if (grid && grid.parentNode) {
            paginationContainer = document.createElement('div');
            paginationContainer.id = 'paginationControls';
            paginationContainer.className = 'pagination-container';
            grid.parentNode.appendChild(paginationContainer);
        }
    }

    const POSTS_PER_PAGE = 15;
    let currentPage = 1;
    let currentCategory = 'all';
    let searchQuery = '';

    function getFilteredCards() {
        return recipeCards.filter(card => {
            const cardCat = card.getAttribute('data-category') || '';
            const matchesCat = (currentCategory === 'all' || cardCat === currentCategory || cardCat.includes(currentCategory));
            const cardText = card.textContent.toLowerCase();
            const matchesSearch = !searchQuery || cardText.includes(searchQuery);
            return matchesCat && matchesSearch;
        });
    }

    function renderPagination() {
        if (!paginationContainer) return;

        const filtered = getFilteredCards();
        const totalPosts = filtered.length;
        const totalPages = Math.ceil(totalPosts / POSTS_PER_PAGE) || 1;

        if (currentPage > totalPages) {
            currentPage = totalPages;
        }
        if (currentPage < 1) {
            currentPage = 1;
        }

        // 1. Hide all cards, then show current page slice
        recipeCards.forEach(card => {
            card.style.display = 'none';
        });

        const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
        const endIndex = startIndex + POSTS_PER_PAGE;
        const currentSlice = filtered.slice(startIndex, endIndex);

        currentSlice.forEach(card => {
            card.style.display = 'flex';
        });

        // 2. Build pagination UI
        if (totalPages <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let html = '';

        // Previous button
        html += `<button class="pagination-btn pagination-prev" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">❮ Prev</button>`;

        // Page numbers logic (sliding window)
        const pagesToShow = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pagesToShow.push(i);
        } else {
            pagesToShow.push(1);
            if (currentPage > 3) pagesToShow.push('...');
            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);
            for (let i = start; i <= end; i++) {
                if (!pagesToShow.includes(i)) pagesToShow.push(i);
            }
            if (currentPage < totalPages - 2) pagesToShow.push('...');
            if (!pagesToShow.includes(totalPages)) pagesToShow.push(totalPages);
        }

        pagesToShow.forEach(p => {
            if (p === '...') {
                html += `<span class="pagination-ellipsis">...</span>`;
            } else {
                html += `<button class="pagination-btn ${p === currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`;
            }
        });

        // Next button
        html += `<button class="pagination-btn pagination-next" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">Next ❯</button>`;

        // Info text
        const showingFrom = totalPosts === 0 ? 0 : startIndex + 1;
        const showingTo = Math.min(endIndex, totalPosts);
        html += `<div class="pagination-info">Showing ${showingFrom}–${showingTo} of ${totalPosts} delicious recipes (Page ${currentPage} of ${totalPages})</div>`;

        paginationContainer.innerHTML = html;

        // Attach event listeners to pagination buttons
        paginationContainer.querySelectorAll('.pagination-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.disabled) return;
                const targetPage = parseInt(btn.getAttribute('data-page'), 10);
                if (targetPage && targetPage !== currentPage) {
                    currentPage = targetPage;
                    renderPagination();

                    // Smooth scroll to top of recipes section
                    const recipesSection = document.querySelector('.recipes-section');
                    if (recipesSection) {
                        recipesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }
            });
        });
    }

    // Category click handler
    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');

            currentCategory = chip.getAttribute('data-category') || 'all';
            currentPage = 1; // Reset to page 1 on filter
            renderPagination();
        });
    });

    // Search Modal
    const searchBtn = document.querySelector('.search-toggle-btn');
    const searchModal = document.querySelector('.search-modal');
    const closeSearchBtn = document.querySelector('.close-search-btn');
    const searchInput = document.querySelector('#siteSearchInput');

    if (searchBtn && searchModal) {
        searchBtn.addEventListener('click', () => {
            searchModal.classList.add('active');
            if (searchInput) searchInput.focus();
        });

        if (closeSearchBtn) {
            closeSearchBtn.addEventListener('click', () => {
                searchModal.classList.remove('active');
            });
        }

        searchModal.addEventListener('click', (e) => {
            if (e.target === searchModal) {
                searchModal.classList.remove('active');
            }
        });

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.toLowerCase().trim();
                currentPage = 1; // Reset to page 1 on search
                renderPagination();
            });
        }
    }

    // Initial render of pagination
    renderPagination();

    // Mobile Search Input inside Navigation Menu
    const mobileSearchInput = document.querySelector('.mobile-menu-search-input');
    if (mobileSearchInput) {
        mobileSearchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            currentPage = 1;
            renderPagination();
        });
        mobileSearchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                // If not on homepage or /posts, redirect to /posts with search
                if (!document.getElementById('allPostsGrid')) {
                    window.location.href = '/posts?q=' + encodeURIComponent(e.target.value);
                } else {
                    if (navMenu) {
                        navMenu.classList.remove('open');
                        if (mobileToggle) {
                            mobileToggle.classList.remove('active');
                            mobileToggle.innerHTML = '&#9776;';
                        }
                    }
                }
            }
        });
    }

    // =========================================================================
    // FULL TABLE OF CONTENTS + "SHOW ALL RECIPES" TOGGLE
    // =========================================================================
    (function initFullTOC() {
        const tocBox = document.querySelector('.table-of-contents');
        const mainContent = document.querySelector('.post-main-content');
        if (!tocBox || !mainContent) return;

        const recipeCards = Array.from(mainContent.querySelectorAll('.recipe-card'));
        const tocList = tocBox.querySelector('ul');
        if (!tocList || !recipeCards.length) return;

        // If static TOC doesn't already list all recipe cards, build complete recipe list
        const existingLinks = tocList.querySelectorAll('a').length;
        if (existingLinks < recipeCards.length) {
            const items = [];
            recipeCards.forEach((card, idx) => {
                if (!card.id) card.id = 'recipe-' + (idx + 1);
                const heading = card.querySelector('h3, h2');
                const title = heading ? heading.textContent.trim() : ('Recipe ' + (idx + 1));
                items.push({ href: '#' + card.id, text: title });
            });
            if (document.getElementById('takeaways')) {
                items.push({ href: '#takeaways', text: 'Essential Cooking & Grocery Takeaways' });
            }
            if (document.getElementById('faqs')) {
                items.push({ href: '#faqs', text: 'Frequently Asked Questions' });
            }
            tocList.innerHTML = items.map((item, idx) =>
                '<li' + (idx >= 10 ? ' class="toc-hidden-item"' : '') + '>' +
                '<a href="' + item.href + '" style="color: #e65b3c; text-decoration: none; font-weight: 600;">' +
                item.text.replace(/</g, '&lt;').replace(/>/g, '&gt;') +
                '</a></li>'
            ).join('');
        } else {
            // Mark items 11+ collapsible if static HTML already has all recipes
            const lis = Array.from(tocList.querySelectorAll('li'));
            lis.forEach((li, idx) => {
                if (idx >= 10) li.classList.add('toc-hidden-item');
            });
        }

        const hiddenCount = tocList.querySelectorAll('li.toc-hidden-item').length;
        if (hiddenCount > 0 && !tocBox.querySelector('.toc-toggle-btn')) {
            const totalRecipes = recipeCards.length;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'toc-toggle-btn';
            btn.setAttribute('aria-expanded', 'false');
            btn.textContent = 'Show all ' + totalRecipes + ' recipes ↓';
            btn.addEventListener('click', () => {
                const expanded = tocBox.classList.toggle('toc-expanded');
                btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
                btn.textContent = expanded ? 'Show fewer recipes ↑' : ('Show all ' + totalRecipes + ' recipes ↓');
            });
            tocBox.appendChild(btn);
        }
    })();

    // =========================================================================
    // PINTEREST FOOD-BLOGGER ADSENSE MANAGER — LAZY LOAD, COLLAPSE & IN-FEED
    // =========================================================================
    (function initAdManager() { if (location.hostname!=="food.destinymatrixfree.com"&&location.hostname!=="www.food.destinymatrixfree.com") return;
        // Never run ads on dashboard, admin, login, or 404 pages
        if (/^\/(dashboard|admin|login|404)/i.test(window.location.pathname)) return;

        // Central AdSense Display Slot Map (updated via scripts/apply-ad-slots.js)
        const AD_SLOTS = {
            belowToc: '6298794045',
            inContent1: '6248953466',
            inContent2: '3776691034',
            sidebar: '7778669703',
            aboveFooter: '8558081099',
            homeTop: '6298794045',
            homeGrid: '5083211452',
            inFeed: '5083211452'
        };

        // Inject 1 responsive display in-feed ad after the 6th visible card on Homepage / Listing grids
        const grid = document.getElementById('allPostsGrid');
        if (grid && !grid.querySelector('.in-feed-ad')) {
            const cards = Array.from(grid.querySelectorAll('article.recipe-card'));
            if (cards.length >= 6) {
                const inFeed = document.createElement('div');
                inFeed.className = 'ad-section in-feed-ad';
                inFeed.setAttribute('data-ad-placement', 'in-feed');
                inFeed.innerHTML =
                    '<div class="ad-wrapper">' +
                    '<div class="ad-placeholder">Advertisement</div>' +
                    '<ins class="adsbygoogle" style="display:inline-block;width:320px;height:100px;" data-ad-client="ca-pub-5314498336592071" data-ad-slot="' + AD_SLOTS.inFeed + '" data-ad-placement="in-feed" data-lazy-ad="1"></ins>' +
                    '</div>';
                cards[5].insertAdjacentElement('afterend', inFeed);
            }
        }

        const adUnits = Array.from(document.querySelectorAll('ins.adsbygoogle'));
        if (!adUnits.length) return;

        // Ensure every ad wrapper carries a clear AdSense-compliant "Advertisement" label
        adUnits.forEach((ins) => {
            const wrapper = ins.closest('.ad-wrapper') || ins.parentElement;
            if (wrapper && !wrapper.querySelector('.ad-placeholder, .ad-label')) {
                const firstChild = wrapper.firstElementChild;
                if (!firstChild || firstChild === ins || !/advertisement/i.test(firstChild.textContent || '')) {
                    const lbl = document.createElement('div');
                    lbl.className = 'ad-placeholder';
                    lbl.textContent = 'Advertisement';
                    wrapper.insertBefore(lbl, ins);
                }
            }
        });

        function getContainer(ins) {
            return ins.closest('.ad-section, .sidebar-ad') || ins.parentElement;
        }

        function checkSidebarCollapse() {
            document.querySelectorAll('aside.sidebar, aside.post-sidebar, .post-sidebar').forEach((rail) => {
                const visible = Array.from(rail.children).filter((el) => {
                    const st = window.getComputedStyle(el);
                    return st.display !== 'none' && el.offsetHeight > 0;
                });
                if (visible.length === 0) rail.style.display = 'none';
            });
        }

        function updateSlotState(ins) {
            const container = getContainer(ins);
            if (!container) return;
            const status = ins.getAttribute('data-ad-status');
            if (status === 'unfilled') {
                container.classList.add('ad-collapsed');
                container.classList.remove('ad-filled');
                checkSidebarCollapse();
            } else if (status === 'filled') {
                container.classList.remove('ad-collapsed');
                container.classList.add('ad-filled');
            }
        }

        function scheduleFallbackCheck(ins) {
            setTimeout(() => {
                if (ins.getAttribute('data-ad-status') === 'filled') {
                    updateSlotState(ins);
                    return;
                }
                const iframe = ins.querySelector('iframe');
                const hasHeight = ins.offsetHeight > 12 || (iframe && iframe.offsetHeight > 12);
                const container = getContainer(ins);
                if (!hasHeight && container) {
                    container.classList.add('ad-collapsed');
                    container.classList.remove('ad-filled');
                    checkSidebarCollapse();
                } else if (hasHeight && container) {
                    container.classList.add('ad-filled');
                    container.classList.remove('ad-collapsed');
                }
            }, 9000);
        }

        const mo = new MutationObserver((mutations) => {
            for (const m of mutations) {
                if (m.type === 'attributes' && m.attributeName === 'data-ad-status') {
                    updateSlotState(m.target);
                }
            }
        });

        function pushAd(ins) {
            if (ins.dataset.adPushed === '1') return;
            if (ins.getAttribute('data-adsbygoogle-status') === 'done') {
                ins.dataset.adPushed = '1';
                updateSlotState(ins);
                scheduleFallbackCheck(ins);
                return;
            }
            const rect = ins.getBoundingClientRect();
            if (rect.width === 0) {
                const container = getContainer(ins);
                if (container) container.classList.add('ad-collapsed');
                return;
            }
            ins.dataset.adPushed = '1';
            try {
                (window.adsbygoogle = window.adsbygoogle || []).push({});
            } catch (e) {}
            scheduleFallbackCheck(ins);
        }

        const lazyUnits = [];
        adUnits.forEach((ins) => {
            mo.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
            if (ins.getAttribute('data-ad-status')) updateSlotState(ins);
            if (ins.hasAttribute('data-lazy-ad')) {
                lazyUnits.push(ins);
            } else {
                scheduleFallbackCheck(ins);
            }
        });

        if (lazyUnits.length) {
            if ('IntersectionObserver' in window) {
                const io = new IntersectionObserver((entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            io.unobserve(entry.target);
                            pushAd(entry.target);
                        }
                    });
                }, { rootMargin: '450px 0px' });
                lazyUnits.forEach((ins) => io.observe(ins));
            } else {
                lazyUnits.forEach((ins) => pushAd(ins));
            }
        }
    })();

});
