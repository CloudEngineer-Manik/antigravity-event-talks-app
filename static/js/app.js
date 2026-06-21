document.addEventListener('DOMContentLoaded', () => {
    // State Variables
    let allUpdates = [];
    let selectedUpdate = null;

    // DOM Elements
    const btnRefresh = document.getElementById('btn-refresh');
    const refreshSpinner = document.getElementById('refresh-spinner');
    const refreshNormal = document.getElementById('refresh-normal');
    const btnRefreshText = document.getElementById('btn-refresh-text');
    
    const statsTotal = document.getElementById('stat-total-count');
    const statsFeatures = document.getElementById('stat-features-count');
    const statsAnnouncements = document.getElementById('stat-announcements-count');
    const statsFixes = document.getElementById('stat-fixes-count');
    const statsDeprecations = document.getElementById('stat-deprecations-count');
    
    const searchInput = document.getElementById('search-input');
    const typeFilter = document.getElementById('type-filter');
    const sortOrder = document.getElementById('sort-order');
    
    const loadingView = document.getElementById('loading-view');
    const emptyView = document.getElementById('empty-view');
    const feedListContainer = document.getElementById('feed-list-container');
    
    // Modal Elements
    const tweetModal = document.getElementById('tweet-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const tweetTextArea = document.getElementById('tweet-text-area');
    const tweetCharCount = document.getElementById('tweet-char-count');
    const btnTweetPost = document.getElementById('btn-tweet-post');
    
    // Toast Elements
    const toastNotif = document.getElementById('toast-notif');
    const toastMessage = document.getElementById('toast-message');

    // Fetch API Data
    async function fetchReleaseNotes() {
        setLoadingState(true);
        try {
            const response = await fetch('/api/release-notes');
            const data = await response.json();
            
            if (data.status === 'success') {
                allUpdates = data.updates;
                updateStats(allUpdates);
                applyFilters();
                showToast('Release notes loaded successfully!');
            } else {
                showToast('Failed to parse release notes: ' + data.message, true);
            }
        } catch (error) {
            console.error('Error fetching release notes:', error);
            showToast('Network error fetching release notes.', true);
        } finally {
            setLoadingState(false);
        }
    }

    // Set Loading View Toggle
    function setLoadingState(isLoading) {
        if (isLoading) {
            refreshSpinner.style.display = 'inline-block';
            refreshNormal.style.display = 'none';
            btnRefreshText.textContent = 'Refreshing...';
            btnRefresh.disabled = true;
            
            loadingView.style.display = 'flex';
            feedListContainer.style.display = 'none';
            emptyView.style.display = 'none';
        } else {
            refreshSpinner.style.display = 'none';
            refreshNormal.style.display = 'inline-block';
            btnRefreshText.textContent = 'Refresh';
            btnRefresh.disabled = false;
            
            loadingView.style.display = 'none';
        }
    }

    // Update Statistics Panel
    function updateStats(updates) {
        const counts = {
            total: updates.length,
            Feature: 0,
            Announcement: 0,
            Fix: 0,
            Deprecation: 0
        };

        updates.forEach(up => {
            if (counts[up.type] !== undefined) {
                counts[up.type]++;
            }
        });

        // Dynamic Counters
        animateValue(statsTotal, parseInt(statsTotal.textContent), counts.total, 800);
        animateValue(statsFeatures, parseInt(statsFeatures.textContent), counts.Feature, 800);
        animateValue(statsAnnouncements, parseInt(statsAnnouncements.textContent), counts.Announcement, 800);
        animateValue(statsFixes, parseInt(statsFixes.textContent), counts.Fix, 800);
        animateValue(statsDeprecations, parseInt(statsDeprecations.textContent), counts.Deprecation, 800);
    }

    // Number Counting Animation
    function animateValue(obj, start, end, duration) {
        if (start === end) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.innerHTML = end;
            }
        };
        window.requestAnimationFrame(step);
    }

    // Filter and Sort Data
    function applyFilters() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        const selectedType = typeFilter.value;
        const sort = sortOrder.value;

        let filtered = allUpdates.filter(up => {
            // Text Search filter (checks summary, type, date, HTML code keywords)
            const textMatch = !searchTerm || 
                up.text_summary.toLowerCase().includes(searchTerm) || 
                up.type.toLowerCase().includes(searchTerm) || 
                up.date.toLowerCase().includes(searchTerm) ||
                up.body_html.toLowerCase().includes(searchTerm);

            // Type filter
            let typeMatch = false;
            if (selectedType === 'all') {
                typeMatch = true;
            } else if (selectedType === 'other') {
                // Match standard custom types not in dropdown
                typeMatch = !['Feature', 'Announcement', 'Fix', 'Deprecation'].includes(up.type);
            } else {
                typeMatch = up.type === selectedType;
            }

            return textMatch && typeMatch;
        });

        // Sorting Logic
        filtered.sort((a, b) => {
            const dateA = new Date(a.timestamp || a.date);
            const dateB = new Date(b.timestamp || b.date);
            return sort === 'newest' ? dateB - dateA : dateA - dateB;
        });

        renderFeed(filtered);
    }

    // Render HTML Cards into container
    function renderFeed(updates) {
        feedListContainer.innerHTML = '';
        
        if (updates.length === 0) {
            feedListContainer.style.display = 'none';
            emptyView.style.display = 'block';
            return;
        }

        emptyView.style.display = 'none';
        feedListContainer.style.display = 'flex';

        updates.forEach(update => {
            const card = document.createElement('article');
            // Class list depends on the type (standard lowercase styling class)
            const typeClass = update.type.toLowerCase().replace(/[^a-z0-9]/g, '-');
            card.className = `feed-card ${typeClass}`;
            card.id = update.id;

            card.innerHTML = `
                <div class="card-header">
                    <div class="card-meta">
                        <span class="type-tag">${update.type}</span>
                        <div class="card-date">
                            <svg viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>
                            ${update.date}
                        </div>
                    </div>
                </div>
                <div class="card-body">
                    ${update.body_html}
                </div>
                <div class="card-actions">
                    <button class="btn btn-tweet" data-id="${update.id}">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="vertical-align: middle;">
                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                        </svg>
                        Tweet Update
                    </button>
                </div>
            `;
            
            feedListContainer.appendChild(card);
        });

        // Add event listeners to newly generated tweet buttons
        document.querySelectorAll('.btn-tweet').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const updateId = btn.getAttribute('data-id');
                const updateObj = allUpdates.find(u => u.id === updateId);
                if (updateObj) {
                    openTweetComposer(updateObj);
                }
            });
        });
    }

    // Tweet Modal Logic
    function openTweetComposer(update) {
        selectedUpdate = update;
        
        // Generate neat default tweet contents with truncated summary
        const prefix = `🚀 BigQuery ${update.type} (${update.date}): `;
        const suffix = `\n\nRelease notes: https://cloud.google.com/bigquery/docs/release-notes #GCP #BigQuery`;
        
        const maxSnippetLength = 280 - prefix.length - suffix.length - 4; // safety margin
        let snippet = update.text_summary;
        
        if (snippet.length > maxSnippetLength) {
            snippet = snippet.slice(0, maxSnippetLength - 3) + '...';
        }
        
        const defaultTweet = `${prefix}${snippet}${suffix}`;
        
        tweetTextArea.value = defaultTweet;
        updateCharCounter();
        
        // Show overlay with animations
        tweetModal.classList.add('active');
        tweetTextArea.focus();
    }

    function closeTweetComposer() {
        tweetModal.classList.remove('active');
        selectedUpdate = null;
    }

    function updateCharCounter() {
        const text = tweetTextArea.value;
        const count = text.length;
        tweetCharCount.textContent = `${count} / 280`;
        
        // Color classes based on count
        tweetCharCount.className = 'char-counter';
        if (count > 280) {
            tweetCharCount.classList.add('danger');
            btnTweetPost.disabled = true;
        } else if (count > 250) {
            tweetCharCount.classList.add('warning');
            btnTweetPost.disabled = false;
        } else {
            btnTweetPost.disabled = count === 0;
        }
    }

    function postTweet() {
        if (!tweetTextArea.value.trim() || tweetTextArea.value.length > 280) return;
        
        const tweetTextEncoded = encodeURIComponent(tweetTextArea.value);
        const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${tweetTextEncoded}`;
        
        // Open Twitter Composer in a new tab
        window.open(twitterIntentUrl, '_blank', 'noopener,noreferrer');
        
        closeTweetComposer();
        showToast('Opened Twitter sharing intent!');
    }

    // Toast Alert notification helper
    function showToast(message, isError = false) {
        toastMessage.textContent = message;
        
        // Change toast badge icon color or state
        const successIcon = document.getElementById('toast-success-icon');
        if (isError) {
            successIcon.style.color = '#ef4444';
            successIcon.innerHTML = `
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
            `;
        } else {
            successIcon.style.color = 'var(--color-feature)';
            successIcon.innerHTML = `
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            `;
        }
        
        toastNotif.classList.add('active');
        
        setTimeout(() => {
            toastNotif.classList.remove('active');
        }, 3500);
    }

    // Debounce function for smooth search keyup queries
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Event Listeners
    btnRefresh.addEventListener('click', fetchReleaseNotes);
    
    searchInput.addEventListener('input', debounce(applyFilters, 250));
    typeFilter.addEventListener('change', applyFilters);
    sortOrder.addEventListener('change', applyFilters);
    
    // Modal Listeners
    modalCloseBtn.addEventListener('click', closeTweetComposer);
    
    // Close modal on click outside content
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) {
            closeTweetComposer();
        }
    });

    tweetTextArea.addEventListener('input', updateCharCounter);
    btnTweetPost.addEventListener('click', postTweet);
    
    // Support ESC key to close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && tweetModal.classList.contains('active')) {
            closeTweetComposer();
        }
    });

    // Initial load
    fetchReleaseNotes();
});
