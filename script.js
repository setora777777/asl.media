// Oddiy JavaScript funksiyasi - qidiruv tizimi
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.querySelector('.search-box input');
    
    searchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            const searchTerm = this.value.trim();
            if (searchTerm) {
                alert(`"${searchTerm}" so'zi bo'yicha qidiruv amalga oshirildi!`);
                this.value = '';
            }
        }
    });
    
    // Karta hover effektlari
    const movieCards = document.querySelectorAll('.movie-card');
    movieCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.boxShadow = '0 10px 20px rgba(229, 9, 20, 0.3)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.boxShadow = 'none';
        });
    });
});
// ====== IMPROVED SEARCH FUNCTIONALITY ======

document.addEventListener('DOMContentLoaded', function() {
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    const mobileSearchToggle = document.getElementById('mobileSearchToggle');
    let searchTimeout;
    
    // Mock search data (real projectda API dan keladi)
    const mockMovies = [
        { id: 1, title: "Eshref va Ruya", type: "serial", year: 2025, poster: "esrefruya.webp" },
        { id: 2, title: "G'alati narsalar", type: "serial", year: 2025, poster: "galatinarsalar.webp" },
        { id: 3, title: "Kuchli qiz - Do Bong Son", type: "serial", year: 2025, poster: "kuchliqizdobong.webp" },
        { id: 4, title: "Kelajak afsonalari", type: "serial", year: 2025, poster: "kelajakafsonalari.webp" },
        { id: 5, title: "Hayvonlar shahri 2", type: "multfilm", year: 2025, poster: "hayvonlarshahri2.webp" },
        { id: 6, title: "Yangi politsiyachi", type: "serial", year: 2025, poster: "yangipolitsiyachi.webp" },
        { id: 7, title: "Yirtqich 6", type: "kino", year: 2025, poster: "yirtqichyomonyerlar.webp" },
        { id: 8, title: "Xatarli ta'til 2025", type: "kino", year: 2025, poster: "xatarlitatil.webp" }
    ];
    
    // Search history array
    let searchHistory = JSON.parse(localStorage.getItem('searchHistory')) || [];
    
    // Mobile search toggle
    if (mobileSearchToggle) {
        mobileSearchToggle.addEventListener('click', function() {
            searchForm.classList.toggle('active');
            if (searchForm.classList.contains('active')) {
                searchInput.focus();
            }
        });
        
        // Close search when clicking outside on mobile
        document.addEventListener('click', function(e) {
            if (!searchForm.contains(e.target) && !mobileSearchToggle.contains(e.target)) {
                searchForm.classList.remove('active');
            }
        });
    }
    
    // Input event for autocomplete
    searchInput.addEventListener('input', function(e) {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            searchResults.classList.remove('active');
            return;
        }
        
        // Show loading
        const loading = document.querySelector('.search-loading');
        if (loading) loading.classList.add('active');
        
        searchTimeout = setTimeout(() => {
            performSearch(query);
            if (loading) loading.classList.remove('active');
        }, 300);
    });
    
    // Focus event
    searchInput.addEventListener('focus', function() {
        if (this.value.length >= 2 || searchHistory.length > 0) {
            showSearchResults();
        }
    });
    
    // Form submission
    searchForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const query = searchInput.value.trim();
        
        if (query) {
            // Save to history
            saveToHistory(query);
            
            // Perform actual search
            console.log(`Searching for: ${query}`);
            
            // Here you would redirect to search results page or fetch results
            window.location.href = `/search?q=${encodeURIComponent(query)}`;
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl + K or / to focus search
        if ((e.ctrlKey && e.key === 'k') || e.key === '/') {
            e.preventDefault();
            searchInput.focus();
        }
        
        // Escape to close results
        if (e.key === 'Escape') {
            searchResults.classList.remove('active');
            searchInput.blur();
        }
    });
    
    // Perform search function
    function performSearch(query) {
        const selectedFilters = Array.from(
            document.querySelectorAll('input[name="category[]"]:checked')
        ).map(input => input.value);
        
        // Filter movies based on query and selected categories
        const results = mockMovies.filter(movie => {
            const matchesQuery = movie.title.toLowerCase().includes(query.toLowerCase());
            const matchesCategory = selectedFilters.length === 0 || 
                                   selectedFilters.includes(movie.type);
            return matchesQuery && matchesCategory;
        });
        
        displayResults(results);
    }
    
    // Display results
    function displayResults(results) {
        searchResults.innerHTML = '';
        
        if (results.length === 0) {
            searchResults.innerHTML = `
                <div class="no-results">
                    <p>Hech narsa topilmadi</p>
                    <small>Boshqa so'z bilan qidiring yoki filtrlarni o'zgartiring</small>
                </div>
            `;
        } else {
            results.forEach(movie => {
                const item = document.createElement('div');
                item.className = 'search-result-item';
                item.innerHTML = `
                    <img src="${movie.poster}" alt="${movie.title}" class="result-poster">
                    <div class="result-info">
                        <h4>${movie.title}</h4>
                        <div class="result-meta">
                            <span class="result-type">${getTypeLabel(movie.type)}</span>
                            <span>${movie.year}</span>
                        </div>
                    </div>
                `;
                
                item.addEventListener('click', function() {
                    window.location.href = `/${movie.type}/${movie.id}`;
                });
                
                searchResults.appendChild(item);
            });
            
            // Add search history section if exists
            if (searchHistory.length > 0 && searchInput.value === '') {
                addHistorySection();
            }
        }
        
        showSearchResults();
    }
    
    // Show search results dropdown
    function showSearchResults() {
        searchResults.classList.add('active');
    }
    
    // Save query to history
    function saveToHistory(query) {
        const timestamp = new Date().toISOString();
        const historyItem = { query, timestamp };
        
        // Remove if already exists
        searchHistory = searchHistory.filter(item => item.query !== query);
        
        // Add to beginning
        searchHistory.unshift(historyItem);
        
        // Keep only last 10 items
        searchHistory = searchHistory.slice(0, 10);
        
        // Save to localStorage
        localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    }
    
    // Add history section to results
    function addHistorySection() {
        const historySection = document.createElement('div');
        historySection.className = 'search-history';
        historySection.innerHTML = `
            <h4>Oldingi qidiruvlar</h4>
            ${searchHistory.map(item => `
                <div class="history-item">
                    <span class="history-query">${item.query}</span>
                    <span class="history-time">${formatTime(item.timestamp)}</span>
                </div>
            `).join('')}
            <button class="clear-history" id="clearHistory">Tozalash</button>
        `;
        
        searchResults.appendChild(historySection);
        
        // Clear history button
        document.getElementById('clearHistory').addEventListener('click', function() {
            searchHistory = [];
            localStorage.removeItem('searchHistory');
            searchResults.classList.remove('active');
        });
        
        // History item click
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', function() {
                const query = this.querySelector('.history-query').textContent;
                searchInput.value = query;
                performSearch(query);
            });
        });
    }
    
    // Helper functions
    function getTypeLabel(type) {
        const labels = {
            'kino': 'Kino',
            'serial': 'Serial',
            'multfilm': 'Multfilm'
        };
        return labels[type] || type;
    }
    
    function formatTime(isoString) {
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 60) return `${diffMins} min oldin`;
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)} soat oldin`;
        return `${Math.floor(diffMins / 1440)} kun oldin`;
    }
    
    // Close results when clicking outside
    document.addEventListener('click', function(e) {
        if (!searchForm.contains(e.target)) {
            searchResults.classList.remove('active');
        }
    });
});
// ====== MODAL MENU FUNCTIONALITY ======

document.addEventListener('DOMContentLoaded', function() {
    const burgerBtn = document.getElementById('burgerMenuBtn');
    const modalOverlay = document.getElementById('modalMenuOverlay');
    const modalSidebar = document.getElementById('modalMenuSidebar');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    
    // Open modal menu
    if (burgerBtn) {
        burgerBtn.addEventListener('click', function() {
            openModalMenu();
        });
    }
    
    // Close modal menu
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModalMenu);
    }
    
    if (modalOverlay) {
        modalOverlay.addEventListener('click', closeModalMenu);
    }
    
    // Close on Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modalSidebar.classList.contains('active')) {
            closeModalMenu();
        }
    });
    
    // Prevent body scroll when menu is open
    function preventBodyScroll(prevent) {
        if (prevent) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }
    
    // Open modal menu function
    function openModalMenu() {
        burgerBtn.classList.add('active');
        modalOverlay.classList.add('active');
        modalSidebar.classList.add('active');
        preventBodyScroll(true);
        
        // Add animation classes to menu items
        const menuItems = document.querySelectorAll('.modal-nav-list li');
        menuItems.forEach((item, index) => {
            item.style.animationDelay = `${(index * 0.05) + 0.1}s`;
        });
    }
    
    // Close modal menu function
    function closeModalMenu() {
        burgerBtn.classList.remove('active');
        modalOverlay.classList.remove('active');
        modalSidebar.classList.remove('active');
        preventBodyScroll(false);
    }
    
    // Handle menu link clicks
    const menuLinks = document.querySelectorAll('.modal-nav-link');
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Remove active class from all links
            menuLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            this.classList.add('active');
            
            // Close menu on mobile after click (optional)
            if (window.innerWidth <= 992) {
                setTimeout(closeModalMenu, 300);
            }
        });
    });
    
    // Handle user section click
    const userSection = document.querySelector('.modal-user-section');
    if (userSection) {
        userSection.addEventListener('click', function() {
            window.location.href = '/login';
        });
    }
    
    // Handle toggle switches
    const darkModeToggle = document.getElementById('darkModeToggle');
    const notificationsToggle = document.getElementById('notificationsToggle');
    const autoplayToggle = document.getElementById('autoplayToggle');
    
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', function() {
            document.body.classList.toggle('dark-mode', this.checked);
            localStorage.setItem('darkMode', this.checked);
        });
        
        // Load saved preference
        const savedDarkMode = localStorage.getItem('darkMode') === 'true';
        darkModeToggle.checked = savedDarkMode;
        document.body.classList.toggle('dark-mode', savedDarkMode);
    }
    
    if (notificationsToggle) {
        notificationsToggle.addEventListener('change', function() {
            localStorage.setItem('notifications', this.checked);
        });
        
        // Load saved preference
        notificationsToggle.checked = localStorage.getItem('notifications') !== 'false';
    }
    
    if (autoplayToggle) {
        autoplayToggle.addEventListener('change', function() {
            localStorage.setItem('autoplay', this.checked);
        });
        
        // Load saved preference
        autoplayToggle.checked = localStorage.getItem('autoplay') === 'true';
    }
    
    // Handle category chip clicks
    const categoryChips = document.querySelectorAll('.category-chip');
    categoryChips.forEach(chip => {
        chip.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all chips
            categoryChips.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked chip
            this.classList.add('active');
            
            // Navigate to category page (with delay for animation)
            setTimeout(() => {
                window.location.href = this.getAttribute('href');
            }, 300);
        });
    });
});
// ====== BURGER MENYU + SEARCH FORM FUNCTIONALITY ======

document.addEventListener('DOMContentLoaded', function() {
    // Burger menyu elementlari
    const burgerBtn = document.getElementById('burgerMenuBtn');
    const overlay = document.getElementById('modalMenuOverlay');
    const sidebar = document.getElementById('modalMenuSidebar');
    const closeBtn = document.getElementById('modalCloseBtn');
    
    // Search form elementlari
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const mobileSearchToggle = document.getElementById('mobileSearchToggle');
    const mobileSearchModal = document.getElementById('mobileSearchModal');
    const mobileSearchClose = document.getElementById('mobileSearchClose');
    
    // Burger menyuni ochish
    if (burgerBtn) {
        burgerBtn.addEventListener('click', function() {
            openModalMenu();
        });
    }
    
    // Burger menyuni yopish
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModalMenu);
    }
    
    if (overlay) {
        overlay.addEventListener('click', closeModalMenu);
    }
    
    // Escape tugmasi bilan yopish
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModalMenu();
            closeMobileSearch();
        }
    });
    
    // Modal menyuni ochish funksiyasi
    function openModalMenu() {
        if (overlay) overlay.classList.add('active');
        if (sidebar) sidebar.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    // Modal menyuni yopish funksiyasi
    function closeModalMenu() {
        if (overlay) overlay.classList.remove('active');
        if (sidebar) sidebar.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    // Search form submit
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const query = searchInput.value.trim();
            if (query) {
                performSearch(query);
            }
        });
    }
    
    // Mobile search toggle
    if (mobileSearchToggle) {
        mobileSearchToggle.addEventListener('click', function() {
            openMobileSearch();
        });
    }
    
    // Mobile search close
    if (mobileSearchClose) {
        mobileSearchClose.addEventListener('click', closeMobileSearch);
    }
    
    // Mobile search ochish
    function openMobileSearch() {
        if (mobileSearchModal) {
            mobileSearchModal.classList.add('active');
            const input = mobileSearchModal.querySelector('input');
            if (input) input.focus();
            document.body.style.overflow = 'hidden';
        }
    }
    
    // Mobile search yopish
    function closeMobileSearch() {
        if (mobileSearchModal) {
            mobileSearchModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
    
    // Search funksiyasi
    function performSearch(query) {
        console.log('Qidirilayotgan so\'z:', query);
        
        // Bu yerda real search logikasi bo'lishi kerak
        // Misol: window.location.href = `/search?q=${encodeURIComponent(query)}`;
        
        // Mobile search yopish
        closeMobileSearch();
        
        // Search inputni tozalash
        if (searchInput) searchInput.value = '';
        
        // Alert o'rniga chiroyli notification chiqarish mumkin
        alert(`"${query}" so'zi bo'yicha qidiruv amalga oshirildi!`);
    }
    
    // Mobile search form submit
    const mobileSearchForm = document.querySelector('.mobile-search-form');
    if (mobileSearchForm) {
        mobileSearchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const input = this.querySelector('input');
            const query = input.value.trim();
            if (query) {
                performSearch(query);
            }
        });
    }
    
    // Window resize handler
    window.addEventListener('resize', function() {
        // Agar ekran katta bo'lsa, mobile search modalni yopish
        if (window.innerWidth > 992 && mobileSearchModal) {
            mobileSearchModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Menyu linklariga bosilganda
    const menuLinks = document.querySelectorAll('.modal-nav-link');
    menuLinks.forEach(link => {
        link.addEventListener('click', function() {
            // Mobile ekranda menyu yopilsin
            if (window.innerWidth <= 992) {
                setTimeout(closeModalMenu, 300);
            }
        });
    });
});

    
    const burger = document.getElementById("burgerBtn");
    const nav = document.getElementById("navLinks");

    burger.addEventListener("click", () => {
        burger.classList.toggle("active");
        nav.classList.toggle("show");
    });
