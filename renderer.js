// Tab Management
let tabs = [];
let activeTabId = null;
let tabIdCounter = 0;

// DOM Elements
const tabBar = document.getElementById('tab-bar');
const newTabBtn = document.getElementById('new-tab-btn');
const browserContent = document.getElementById('browser-content');
const welcomeScreen = document.getElementById('welcome-screen');
const urlInput = document.getElementById('url-input');
const goBtn = document.getElementById('go-btn');
const backBtn = document.getElementById('back-btn');
const forwardBtn = document.getElementById('forward-btn');
const reloadBtn = document.getElementById('reload-btn');
const statusText = document.getElementById('status-text');
const loadingIndicator = document.getElementById('loading-indicator');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Invisible Browser Initialized');
    
    // Create first tab
    createNewTab('https://google.com', false);
    
    // Event listeners
    newTabBtn.addEventListener('click', () => createNewTab());
    goBtn.addEventListener('click', navigateActiveTab);
    urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            navigateActiveTab();
        }
    });
    
    backBtn.addEventListener('click', () => {
        const activeTab = getActiveTab();
        if (activeTab && activeTab.webview) {
            activeTab.webview.goBack();
        }
    });
    
    forwardBtn.addEventListener('click', () => {
        const activeTab = getActiveTab();
        if (activeTab && activeTab.webview) {
            activeTab.webview.goForward();
        }
    });
    
    reloadBtn.addEventListener('click', () => {
        const activeTab = getActiveTab();
        if (activeTab && activeTab.webview) {
            activeTab.webview.reload();
        }
    });

    // Quick links
    document.querySelectorAll('.quick-link').forEach(link => {
        link.addEventListener('click', () => {
            const url = link.getAttribute('data-url');
            navigateActiveTab(url);
        });
    });

    updateNavigationButtons();
});

function createNewTab(url = '', activate = true) {
    const tabId = ++tabIdCounter;
    
    // Create tab element
    const tabElement = document.createElement('div');
    tabElement.className = 'tab';
    tabElement.dataset.tabId = tabId;
    tabElement.innerHTML = `
        <span class="tab-title">New Tab</span>
        <span class="tab-close">×</span>
    `;
    
    // Create webview
    const webview = document.createElement('webview');
    webview.dataset.tabId = tabId;
    webview.setAttribute('allowpopups', '');
    
    // Set partition for better isolation
    webview.setAttribute('partition', `persist:tab-${tabId}`);
    
    // Insert tab before new tab button
    tabBar.insertBefore(tabElement, newTabBtn);
    browserContent.appendChild(webview);
    
    // Store tab data
    const tab = {
        id: tabId,
        element: tabElement,
        webview: webview,
        url: url || '',
        title: 'New Tab'
    };
    tabs.push(tab);
    
    // Setup webview event listeners
    setupWebviewListeners(tab);
    
    // Setup tab click handlers
    const tabTitle = tabElement.querySelector('.tab-title');
    const tabClose = tabElement.querySelector('.tab-close');
    
    tabTitle.addEventListener('click', () => switchToTab(tabId));
    tabElement.addEventListener('click', (e) => {
        if (e.target !== tabClose) {
            switchToTab(tabId);
        }
    });
    
    tabClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeTab(tabId);
    });
    
    if (activate) {
        switchToTab(tabId);
    }
    
    if (url) {
        loadUrlInTab(tabId, url);
    }
    
    return tab;
}

function setupWebviewListeners(tab) {
    const webview = tab.webview;
    
    // Wait for webview to be ready
    webview.addEventListener('dom-ready', () => {
        console.log(`Webview ${tab.id} is ready`);
    });
    
    // Loading states
    webview.addEventListener('did-start-loading', () => {
        showLoading();
        updateTabTitle(tab.id, 'Loading...');
        statusText.textContent = 'Loading...';
    });
    
    webview.addEventListener('did-stop-loading', () => {
        hideLoading();
        updateNavigationButtons();
    });
    
    // Page title
    webview.addEventListener('page-title-updated', (e) => {
        updateTabTitle(tab.id, e.title);
    });
    
    // URL changes
    webview.addEventListener('did-navigate', (e) => {
        tab.url = e.url;
        if (tab.id === activeTabId) {
            urlInput.value = e.url;
            statusText.textContent = e.url;
        }
        updateNavigationButtons();
        welcomeScreen.classList.add('hidden');
    });
    
    webview.addEventListener('did-navigate-in-page', (e) => {
        tab.url = e.url;
        if (tab.id === activeTabId) {
            urlInput.value = e.url;
            statusText.textContent = e.url;
        }
        updateNavigationButtons();
    });
    
    // Handle new windows
    webview.addEventListener('new-window', (e) => {
        createNewTab(e.url, true);
    });
    
    // Error handling
    webview.addEventListener('did-fail-load', (e) => {
        if (e.errorCode !== -3) { // Ignore aborted loads
            console.error('Failed to load:', e);
            statusText.textContent = `Failed to load: ${e.errorDescription}`;
        }
        hideLoading();
    });
    
    // Console messages (for debugging)
    webview.addEventListener('console-message', (e) => {
        console.log(`[WebView ${tab.id}]:`, e.message);
    });
}

function switchToTab(tabId) {
    // Deactivate all tabs
    tabs.forEach(tab => {
        tab.element.classList.remove('active');
        tab.webview.classList.remove('active');
    });
    
    // Activate selected tab
    const tab = tabs.find(t => t.id === tabId);
    if (tab) {
        tab.element.classList.add('active');
        tab.webview.classList.add('active');
        activeTabId = tabId;
        
        // Update URL input
        urlInput.value = tab.url;
        statusText.textContent = tab.url || 'Ready';
        
        // Hide welcome screen if any tab is active
        welcomeScreen.classList.add('hidden');
        
        updateNavigationButtons();
    }
}

function closeTab(tabId) {
    const tabIndex = tabs.findIndex(t => t.id === tabId);
    if (tabIndex === -1) return;
    
    const tab = tabs[tabIndex];
    
    // Remove DOM elements
    tab.element.remove();
    tab.webview.remove();
    
    // Remove from tabs array
    tabs.splice(tabIndex, 1);
    
    // If this was the active tab, switch to another
    if (activeTabId === tabId) {
        if (tabs.length > 0) {
            // Switch to the previous tab, or the next one if this was the first
            const newActiveIndex = Math.max(0, tabIndex - 1);
            switchToTab(tabs[newActiveIndex].id);
        } else {
            // No tabs left, show welcome screen
            activeTabId = null;
            welcomeScreen.classList.remove('hidden');
            urlInput.value = '';
            statusText.textContent = 'Ready';
        }
    }
}

function updateTabTitle(tabId, title) {
    const tab = tabs.find(t => t.id === tabId);
    if (tab) {
        tab.title = title;
        const tabTitle = tab.element.querySelector('.tab-title');
        tabTitle.textContent = title;
        tabTitle.title = title; // Tooltip for full title
    }
}

function loadUrlInTab(tabId, url) {
    const tab = tabs.find(t => t.id === tabId);
    if (!tab) return;
    
    // Format URL
    let formattedUrl = url.trim();
    
    // If it doesn't look like a URL, treat it as a search query
    if (!formattedUrl.includes('.') && !formattedUrl.startsWith('http')) {
        formattedUrl = `https://www.google.com/search?q=${encodeURIComponent(formattedUrl)}`;
    } else if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
        formattedUrl = 'https://' + formattedUrl;
    }
    
    tab.url = formattedUrl;
    tab.webview.src = formattedUrl;
    welcomeScreen.classList.add('hidden');
}

function navigateActiveTab(url) {
    if (!activeTabId && tabs.length === 0) {
        // Create a new tab if none exists
        const newTab = createNewTab();
        activeTabId = newTab.id;
    }
    
    const targetUrl = typeof url === 'string' ? url : urlInput.value;
    if (targetUrl) {
        loadUrlInTab(activeTabId, targetUrl);
    }
}

function getActiveTab() {
    return tabs.find(t => t.id === activeTabId);
}

function updateNavigationButtons() {
    const activeTab = getActiveTab();
    if (activeTab && activeTab.webview) {
        backBtn.disabled = !activeTab.webview.canGoBack();
        forwardBtn.disabled = !activeTab.webview.canGoForward();
    } else {
        backBtn.disabled = true;
        forwardBtn.disabled = true;
    }
}

function showLoading() {
    loadingIndicator.classList.add('active');
}

function hideLoading() {
    loadingIndicator.classList.remove('active');
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Cmd/Ctrl + T: New tab
    if ((e.metaKey || e.ctrlKey) && e.key === 't') {
        e.preventDefault();
        createNewTab('', true);
    }
    
    // Cmd/Ctrl + W: Close tab
    if ((e.metaKey || e.ctrlKey) && e.key === 'w') {
        e.preventDefault();
        if (activeTabId) {
            closeTab(activeTabId);
        }
    }
    
    // Cmd/Ctrl + L: Focus URL bar
    if ((e.metaKey || e.ctrlKey) && e.key === 'l') {
        e.preventDefault();
        urlInput.focus();
        urlInput.select();
    }
    
    // Cmd/Ctrl + R: Reload
    if ((e.metaKey || e.ctrlKey) && e.key === 'r') {
        e.preventDefault();
        const activeTab = getActiveTab();
        if (activeTab && activeTab.webview) {
            activeTab.webview.reload();
        }
    }
    
    // Cmd/Ctrl + [: Back
    if ((e.metaKey || e.ctrlKey) && e.key === '[') {
        e.preventDefault();
        const activeTab = getActiveTab();
        if (activeTab && activeTab.webview && activeTab.webview.canGoBack()) {
            activeTab.webview.goBack();
        }
    }
    
    // Cmd/Ctrl + ]: Forward
    if ((e.metaKey || e.ctrlKey) && e.key === ']') {
        e.preventDefault();
        const activeTab = getActiveTab();
        if (activeTab && activeTab.webview && activeTab.webview.canGoForward()) {
            activeTab.webview.goForward();
        }
    }
});

console.log('🚀 Renderer initialized');
console.log('🔒 This window is protected from screen sharing');
console.log('⌨️  Keyboard shortcuts:');
console.log('   Cmd/Ctrl + T: New tab');
console.log('   Cmd/Ctrl + W: Close tab');
console.log('   Cmd/Ctrl + L: Focus URL bar');
console.log('   Cmd/Ctrl + R: Reload');
console.log('   Cmd/Ctrl + [: Back');
console.log('   Cmd/Ctrl + ]: Forward');
