// Main JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupDropdowns();
    setupMobileMenu();
    setupSearchForm();
    setupFavoriteButtons();
    setupImageLoading();
    setupSmoothScrolling();
    setupHeaderScroll();
}

// Language and User Dropdowns
function toggleLangMenu(event) {
    event.stopPropagation();
    const menu = document.getElementById('langMenu');
    const userMenu = document.getElementById('userMenu');
    
    // Close user menu if open
    if (userMenu) {
        userMenu.classList.remove('show');
    }
    
    menu.classList.toggle('show');
}

function toggleUserMenu(event) {
    event.stopPropagation();
    const menu = document.getElementById('userMenu');
    const langMenu = document.getElementById('langMenu');
    
    // Close language menu if open
    if (langMenu) {
        langMenu.classList.remove('show');
    }
    
    menu.classList.toggle('show');
}

function setupDropdowns() {
    // Find and attach click listeners
    const langBtn = document.getElementById('langBtn');
    if (langBtn) {
        langBtn.addEventListener('click', toggleLangMenu);
    }

    const userBtn = document.getElementById('userBtn');
    if (userBtn) {
        userBtn.addEventListener('click', toggleUserMenu);
    }

    // Close dropdowns when clicking outside
    document.addEventListener('click', function(event) {
        const langMenu = document.getElementById('langMenu');
        const userMenu = document.getElementById('userMenu');

        if (langMenu && !event.target.closest('.lang-dropdown')) {
            langMenu.classList.remove('show');
        }

        if (userMenu && !event.target.closest('.user-dropdown')) {
            userMenu.classList.remove('show');
        }
    });
}

// Mobile menu functionality
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    mobileMenu.classList.toggle('show');
}

function setupMobileMenu() {
    // Find and attach click listener
    const mobileBtn = document.getElementById('mobileMenuBtn');
    if (mobileBtn) {
        mobileBtn.addEventListener('click', toggleMobileMenu);
    }

    // Close mobile menu when clicking a link
    const mobileMenuItems = document.querySelectorAll('.mobile-menu-item');
    mobileMenuItems.forEach(item => {
        item.addEventListener('click', function() {
            const mobileMenu = document.getElementById('mobileMenu');
            mobileMenu.classList.remove('show');
        });
    });
}

// Search form enhancement
function setupSearchForm() {
    const searchForm = document.querySelector('.search-grid');
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            const submitBtn = this.querySelector('.btn-search');
            const originalHTML = submitBtn.innerHTML;
            
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching...';
            submitBtn.disabled = true;
            
            // Re-enable after 2 seconds if still processing
            setTimeout(() => {
                submitBtn.innerHTML = originalHTML;
                submitBtn.disabled = false;
            }, 2000);
        });
    }
    
    // Search tabs functionality
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// Favorite buttons functionality
function toggleFavorite(event, propertyId) {
    event.preventDefault();
    event.stopPropagation();
    
    const button = event.currentTarget;
    const icon = button.querySelector('i');
    
    // Check if user is logged in
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    
    if (!csrfToken) {
        showNotification('Please login to save favorites', 'warning');
        setTimeout(() => {
            window.location.href = '/auth/login';
        }, 1500);
        return;
    }
    
    // Toggle visual state immediately for better UX
    const isFavorited = icon.classList.contains('fas');
    
    if (isFavorited) {
        icon.classList.replace('fas', 'far');
        icon.style.color = '';
    } else {
        icon.classList.replace('far', 'fas');
        icon.style.color = '#ef4444';
    }
    
    // Send API request
    fetch('/api/favorites', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({
            propertyId: propertyId,
            action: isFavorited ? 'remove' : 'add'
        })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to update favorite');
        }
        return response.json();
    })
    .then(data => {
        showNotification(
            isFavorited ? 'Removed from favorites' : 'Added to favorites', 
            'success'
        );
    })
    .catch(error => {
        console.error('Favorite error:', error);
        
        // Revert visual state if request failed
        if (isFavorited) {
            icon.classList.replace('far', 'fas');
            icon.style.color = '#ef4444';
        } else {
            icon.classList.replace('fas', 'far');
            icon.style.color = '';
        }
        
        showNotification('Failed to update favorite', 'error');
    });
}

function setupFavoriteButtons() {
    // Already handled with inline onclick
}

// Image loading optimization
function setupImageLoading() {
    const images = document.querySelectorAll('img[loading="lazy"]');
    
    images.forEach(img => {
        // Add fade-in effect when image loads
        img.addEventListener('load', function() {
            this.style.opacity = '1';
        });
        
        // Set initial state
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.3s ease';
    });
}

// Smooth scrolling for anchor links
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Header scroll effect
function setupHeaderScroll() {
    let lastScroll = 0;
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            header.style.boxShadow = 'var(--shadow-md)';
        } else {
            header.style.boxShadow = 'none';
        }
        
        lastScroll = currentScroll;
    });
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 
                 type === 'warning' ? 'exclamation-triangle' : 'info-circle';
    
    notification.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
        <button class="notification-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 90px;
                right: 20px;
                padding: 16px 20px;
                border-radius: var(--radius-md);
                color: white;
                z-index: 10000;
                display: flex;
                align-items: center;
                gap: 12px;
                box-shadow: var(--shadow-lg);
                transform: translateX(400px);
                transition: transform 0.3s ease;
                min-width: 300px;
                max-width: 400px;
            }
            .notification.show {
                transform: translateX(0);
            }
            .notification-success { 
                background: linear-gradient(135deg, #10b981, #059669);
            }
            .notification-error { 
                background: linear-gradient(135deg, #ef4444, #dc2626);
            }
            .notification-warning { 
                background: linear-gradient(135deg, #f59e0b, #d97706);
            }
            .notification-info { 
                background: linear-gradient(135deg, #3b82f6, #2563eb);
            }
            .notification i {
                font-size: 20px;
            }
            .notification span {
                flex: 1;
                font-weight: 500;
            }
            .notification-close {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0.8;
                transition: opacity 0.2s;
            }
            .notification-close:hover {
                opacity: 1;
            }
            @media (max-width: 768px) {
                .notification {
                    top: 80px;
                    right: 16px;
                    left: 16px;
                    min-width: auto;
                }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            hideNotification(notification);
        }
    }, 5000);
}

function hideNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 300);
}

// Form validation helper
function validateForm(formElement) {
    const inputs = formElement.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            input.classList.add('error');
            input.addEventListener('input', function() {
                this.classList.remove('error');
            }, { once: true });
        }
    });
    
    return isValid;
}

// Utility functions
const utils = {
    // Format currency
    formatCurrency: (amount, currency = 'RWF') => {
        return new Intl.NumberFormat('en-RW', {
            style: 'currency',
            currency: currency
        }).format(amount);
    },
    
    // Debounce function
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Get CSRF token
    getCSRFToken: () => {
        return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    },
    
    // Format date
    formatDate: (date) => {
        return new Intl.DateTimeFormat('en-RW', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(new Date(date));
    },
    
    // Truncate text
    truncate: (str, length) => {
        return str.length > length ? str.substring(0, length) + '...' : str;
    }
};

// Make functions globally available
window.toggleLangMenu = toggleLangMenu;
window.toggleUserMenu = toggleUserMenu;
window.toggleMobileMenu = toggleMobileMenu;
window.toggleFavorite = toggleFavorite;
window.showNotification = showNotification;
window.utils = utils;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { utils, showNotification };
}