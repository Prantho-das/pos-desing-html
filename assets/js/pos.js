// POS System JavaScript
// Using jQuery for DOM manipulation and Tailwind for styling

// ==================== SIDEBAR & NAVIGATION ====================
class SidebarManager {
    constructor() {
        this.isOpen = false;
        this.init();
    }

    init() {
        this.bindEvents();
        this.handleResponsive();
        $(window).on('resize', () => this.handleResponsive());
    }

    bindEvents() {
        $('#sidebarToggle, #sidebarOverlay, #sidebarClose').on('click', () => this.toggle());
        $('#sidebar a.nav-item').on('click', (e) => this.handleNavClick(e));
    }

    handleResponsive() {
        const isMobile = window.innerWidth < 1024;
        if (!isMobile) {
            this.close();
            $('.sidebar').removeClass('mobile-mode');
        } else {
            $('.sidebar').addClass('mobile-mode');
        }
    }

    toggle() {
        this.isOpen = !this.isOpen;
        $('.sidebar').toggleClass('open', this.isOpen);
        $('#sidebarOverlay').toggleClass('hidden', !this.isOpen);
        $('body').toggleClass('overflow-hidden', this.isOpen);
    }

    close() {
        this.isOpen = false;
        $('.sidebar').removeClass('open');
        $('#sidebarOverlay').addClass('hidden');
        $('body').removeClass('overflow-hidden');
    }

    handleNavClick(e) {
        const $link = $(e.currentTarget);
        const href = $link.attr('href');

        if (href && href !== '#') {
            e.preventDefault();
            this.loadPage(href);
        }

        if (window.innerWidth < 1024) {
            this.close();
        }
    }

    loadPage(page) {
        $('#mainContent').addClass('opacity-50 pointer-events-none');
        $.ajax({
            url: page,
            success: (html) => {
                const content = $(html).find('#mainContent').html();
                $('#mainContent').html(content).removeClass('opacity-50 pointer-events-none');
                this.setActiveNav(page);
                history.pushState({}, '', page);
            },
            error: () => {
                $('#mainContent').removeClass('opacity-50 pointer-events-none');
                showToast('Page not found', 'error');
            }
        });
    }

    setActiveNav(page) {
        $('#sidebar .nav-item').removeClass('active');
        $(`#sidebar a[href="${page}"]`).addClass('active');
    }
}

// ==================== NOTIFICATIONS ====================
class NotificationManager {
    constructor() {
        this.notifications = [];
        this.init();
    }

    init() {
        this.bindEvents();
    }

    bindEvents() {
        $('#notificationBtn').on('click', (e) => {
            e.stopPropagation();
            this.toggleDropdown();
        });
        $(document).on('click', () => this.closeDropdown());
    }

    toggleDropdown() {
        $('#notificationDropdown').toggleClass('hidden');
    }

    closeDropdown() {
        $('#notificationDropdown').addClass('hidden');
    }

    add(notification) {
        this.notifications.unshift({
            id: Date.now(),
            time: 'Just now',
            ...notification
        });
        this.render();
        this.showToast(notification.title, notification.type);
    }

    render() {
        const $list = $('#notificationList');
        $list.html(this.notifications.map(n => `
            <div class="dropdown-item border-b border-gray-50 last:border-0 ${n.read ? '' : 'bg-violet-50/50'}">
                <div class="flex items-start gap-3">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm
                        ${n.type === 'warning' ? 'bg-amber-100 text-amber-600' : ''}
                        ${n.type === 'success' ? 'bg-emerald-100 text-emerald-600' : ''}
                        ${n.type === 'error' ? 'bg-red-100 text-red-600' : ''}
                        ${n.type === 'info' ? 'bg-blue-100 text-blue-600' : ''}
                    ">
                        <i class="fal fa-${this.getIcon(n.type)}"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-gray-800">${n.title}</p>
                        <p class="text-xs text-gray-500 mt-0.5">${n.message}</p>
                        <p class="text-xs text-gray-400 mt-1">${n.time}</p>
                    </div>
                </div>
            </div>
        `).join(''));
    }

    getIcon(type) {
        const icons = { warning: 'exclamation-triangle', success: 'check-circle', error: 'times-circle', info: 'info-circle' };
        return icons[type] || 'bell';
    }

    showToast(title, type = 'info') {
        const icons = { warning: 'exclamation-triangle', success: 'check-circle', error: 'times-circle', info: 'info-circle' };
        const colors = { warning: 'amber', success: 'emerald', error: 'red', info: 'blue' };
        const color = colors[type] || 'blue';

        const $toast = $(`
            <div class="fixed bottom-20 right-5 bg-white rounded-xl shadow-lg border border-gray-100 p-4 flex items-center gap-3 z-50 animate-slide-up">
                <div class="w-8 h-8 rounded-full bg-${color}-100 flex items-center justify-center text-${color}-600">
                    <i class="fal fa-${icons[type]}"></i>
                </div>
                <div>
                    <p class="text-sm font-medium text-gray-800">${title}</p>
                    <p class="text-xs text-gray-500">${new Date().toLocaleTimeString()}</p>
                </div>
                <button class="ml-4 text-gray-400 hover:text-gray-600" onclick="$(this).closest('.animate-slide-up').remove()">
                    <i class="fal fa-times"></i>
                </button>
            </div>
        `);
        $('body').append($toast);
        setTimeout(() => $toast.fadeOut(300, function() { $(this).remove(); }), 3000);
    }
}

// ==================== MODAL MANAGER ====================
class ModalManager {
    constructor() {
        this.modals = {};
    }

    open(id, options = {}) {
        const $modal = $(`#${id}`);
        if (!$modal.length) return;

        this.modals[id] = {
            onOpen: options.onOpen,
            onClose: options.onClose
        };

        $modal.removeClass('hidden').addClass('flex');
        $('body').addClass('overflow-hidden');

        if (options.onOpen) options.onOpen();

        // Focus first input
        setTimeout(() => $modal.find('input, select, textarea').first().focus(), 100);
    }

    close(id) {
        const $modal = $(`#${id}`);
        if (!$modal.length) return;

        $modal.addClass('hidden').removeClass('flex');
        $('body').removeClass('overflow-hidden');

        const modal = this.modals[id];
        if (modal && modal.onClose) modal.onClose();
    }

    confirm(message, callback) {
        const $confirm = $('#confirmModal');
        $confirm.find('#confirmMessage').text(message);
        $confirm.removeClass('hidden').addClass('flex');
        $('body').addClass('overflow-hidden');

        $('#confirmYes').off('click').on('click', () => {
            this.close('confirmModal');
            if (callback) callback();
        });

        $('#confirmNo').off('click').on('click', () => {
            this.close('confirmModal');
        });
    }
}

// ==================== TABLE MANAGER ====================
class TableManager {
    constructor() {
        this.currentPage = 1;
        this.perPage = 10;
        this.totalItems = 0;
    }

    init(tableId, options = {}) {
        this.tableId = tableId;
        this.options = {
            search: true,
            pagination: true,
            perPage: 10,
            ...options
        };

        this.bindEvents();
    }

    bindEvents() {
        const self = this;

        $(document).on('keyup', `#${this.tableId}_search`, function() {
            self.filter($(this).val());
        });

        $(document).on('change', `#${this.tableId}_perPage`, function() {
            self.perPage = parseInt($(this).val());
            self.currentPage = 1;
            self.render();
        });

        $(document).on('click', `.${this.tableId}-paginate`, function() {
            const page = $(this).data('page');
            if (page === 'prev') self.prevPage();
            else if (page === 'next') self.nextPage();
            else {
                self.currentPage = page;
                self.render();
            }
        });
    }

    filter(query) {
        const rows = $(`#${this.tableId} tbody tr`);
        rows.each(function() {
            const text = $(this).text().toLowerCase();
            $(this).toggle(text.includes(query.toLowerCase()));
        });
    }

    prevPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.render();
        }
    }

    nextPage() {
        const totalPages = Math.ceil(this.totalItems / this.perPage);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.render();
        }
    }

    render() {
        // Implement pagination rendering
        const start = (this.currentPage - 1) * this.perPage;
        const end = start + this.perPage;

        $(`#${this.tableId} tbody tr`).each(function(i) {
            $(this).toggle(i >= start && i < end);
        });

        this.renderPagination();
    }

    renderPagination() {
        const totalPages = Math.ceil(this.totalItems / this.perPage);
        const $pagination = $(`#${this.tableId}_pagination`);

        let html = `
            <button class="paginate-btn ${this.tableId}-paginate" data-page="prev"
                ${this.currentPage === 1 ? 'disabled' : ''}>
                <i class="fal fa-chevron-left"></i>
            </button>
        `;

        for (let i = 1; i <= totalPages; i++) {
            html += `
                <button class="paginate-btn ${this.tableId}-paginate ${i === this.currentPage ? 'active' : ''}" data-page="${i}">
                    ${i}
                </button>
            `;
        }

        html += `
            <button class="paginate-btn ${this.tableId}-paginate" data-page="next"
                ${this.currentPage === totalPages ? 'disabled' : ''}>
                <i class="fal fa-chevron-right"></i>
            </button>
        `;

        $pagination.html(html);
    }
}

// ==================== FORM HANDLER ====================
class FormHandler {
    constructor() {
        this.validators = {};
    }

    validate(formId, rules) {
        const $form = $(`#${formId}`);
        let isValid = true;
        let errors = {};

        $.each(rules, (field, rulesObj) => {
            const $field = $form.find(`[name="${field}"]`);
            const value = $field.val();

            if (rulesObj.required && !value) {
                errors[field] = rulesObj.message || 'This field is required';
                isValid = false;
            }

            if (rulesObj.minLength && value.length < rulesObj.minLength) {
                errors[field] = rulesObj.message || `Minimum ${rulesObj.minLength} characters required`;
                isValid = false;
            }

            if (rulesObj.pattern && !rulesObj.pattern.test(value)) {
                errors[field] = rulesObj.message || 'Invalid format';
                isValid = false;
            }

            this.showFieldError($field, errors[field]);
        });

        return { isValid, errors };
    }

    showFieldError($field, message) {
        const $group = $field.closest('.form-group');
        $group.find('.error-message').remove();
        $field.removeClass('input-error');

        if (message) {
            $field.addClass('input-error');
            $group.append(`<p class="error-message text-red-500 text-xs mt-1">${message}</p>`);
        }
    }

    clearErrors(formId) {
        $(`#${formId} .error-message`).remove();
        $(`#${formId} .input-error`).removeClass('input-error');
    }

    serialize(formId) {
        const data = {};
        $(`#${formId}`).serializeArray().forEach(item => {
            data[item.name] = item.value;
        });
        return data;
    }
}

// ==================== POS CART ====================
class POSCart {
    constructor() {
        this.items = [];
        this.customer = null;
        this.discount = 0;
        this.tax = 0;
        this.payments = [];
        this.holdId = null;
    }

    addItem(product) {
        const existing = this.items.find(i => i.id === product.id);
        if (existing) {
            existing.quantity++;
            existing.total = existing.quantity * existing.price;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1,
                total: product.price,
                sku: product.sku,
                tax: product.tax || 0
            });
        }
        this.render();
        this.calculateTotal();
    }

    updateQuantity(itemId, quantity) {
        const item = this.items.find(i => i.id === itemId);
        if (item) {
            if (quantity <= 0) {
                this.removeItem(itemId);
            } else {
                item.quantity = quantity;
                item.total = item.quantity * item.price;
            }
            this.render();
            this.calculateTotal();
        }
    }

    removeItem(itemId) {
        this.items = this.items.filter(i => i.id !== itemId);
        this.render();
        this.calculateTotal();
    }

    setCustomer(customer) {
        this.customer = customer;
        $('#customerName').text(customer ? customer.name : 'Walk-in Customer');
        $('#customerPoints').text(customer ? `${customer.points} pts` : '');
    }

    applyDiscount(amount, type = 'flat') {
        this.discount = type === 'percent' ? this.subtotal * (amount / 100) : amount;
        this.render();
        this.calculateTotal();
    }

    addPayment(payment) {
        this.payments.push(payment);
    }

    clear() {
        this.items = [];
        this.customer = null;
        this.discount = 0;
        this.tax = 0;
        this.payments = [];
        this.render();
        this.calculateTotal();
    }

    hold(orderId) {
        this.holdId = orderId || `hold_${Date.now()}`;
        localStorage.setItem(this.holdId, JSON.stringify(this.items));
    }

    resume(orderId) {
        const data = localStorage.getItem(orderId);
        if (data) {
            this.items = JSON.parse(data);
            this.holdId = orderId;
            this.render();
            this.calculateTotal();
        }
    }

    get subtotal() {
        return this.items.reduce((sum, item) => sum + item.total, 0);
    }

    get taxAmount() {
        return this.items.reduce((sum, item) => sum + (item.total * item.tax / 100), 0);
    }

    get total() {
        return this.subtotal + this.taxAmount - this.discount;
    }

    render() {
        const $cartItems = $('#cartItems');
        $cartItems.html(this.items.map(item => `
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-800 truncate">${item.name}</p>
                    <p class="text-xs text-gray-500">${formatCurrency(item.price)} × ${item.quantity}</p>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="posCart.updateQuantity('${item.id}', ${item.quantity - 1})"
                        class="w-7 h-7 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-600">
                        <i class="fal fa-minus text-xs"></i>
                    </button>
                    <span class="w-8 text-center text-sm font-medium">${item.quantity}</span>
                    <button onclick="posCart.updateQuantity('${item.id}', ${item.quantity + 1})"
                        class="w-7 h-7 rounded-lg bg-violet-600 hover:bg-violet-700 flex items-center justify-center text-white">
                        <i class="fal fa-plus text-xs"></i>
                    </button>
                </div>
                <p class="text-sm font-semibold text-gray-800 w-20 text-right">${formatCurrency(item.total)}</p>
                <button onclick="posCart.removeItem('${item.id}')"
                    class="w-7 h-7 rounded-lg hover:bg-red-100 flex items-center justify-center text-red-500">
                    <i class="fal fa-trash text-xs"></i>
                </button>
            </div>
        `).join(''));

        if (this.items.length === 0) {
            $cartItems.html(`
                <div class="text-center py-8">
                    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <i class="fal fa-shopping-basket text-2xl text-gray-400"></i>
                    </div>
                    <p class="text-gray-500 text-sm">Cart is empty</p>
                    <p class="text-gray-400 text-xs mt-1">Add products to start selling</p>
                </div>
            `);
        }
    }

    calculateTotal() {
        const subtotal = this.subtotal;
        const tax = this.taxAmount;
        const discount = this.discount;
        const total = this.total;

        $('#cartSubtotal').text(formatCurrency(subtotal));
        $('#cartTax').text(formatCurrency(tax));
        $('#cartDiscount').text(formatCurrency(discount));
        $('#cartTotal').text(formatCurrency(total));
        $('#itemCount').text(this.items.length);
    }
}

// ==================== UTILITY FUNCTIONS ====================
function formatCurrency(amount) {
    return '৳' + amount.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-BD', {
        year: 'numeric', month: 'short', day: 'numeric'
    });
}

function formatDateTime(date) {
    return new Date(date).toLocaleString('en-BD', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
}

function showToast(message, type = 'info') {
    const icons = { info: 'info-circle', success: 'check-circle', warning: 'exclamation-triangle', error: 'times-circle' };
    const colors = { info: 'blue', success: 'emerald', warning: 'amber', error: 'red' };
    const color = colors[type] || 'blue';

    const $toast = $(`
        <div class="fixed bottom-20 right-5 bg-white rounded-xl shadow-lg border border-gray-100 p-4 flex items-center gap-3 z-[100] animate-slide-up">
            <div class="w-8 h-8 rounded-full bg-${color}-100 flex items-center justify-center text-${color}-600">
                <i class="fal fa-${icons[type]}"></i>
            </div>
            <p class="text-sm font-medium text-gray-800">${message}</p>
            <button class="ml-2 text-gray-400 hover:text-gray-600" onclick="$(this).closest('.animate-slide-up').remove()">
                <i class="fal fa-times"></i>
            </button>
        </div>
    `);

    $('body').append($toast);
    setTimeout(() => $toast.fadeOut(300, function() { $(this).remove(); }), 3000);
}

function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// ==================== INITIALIZE ====================
let sidebar, notifications, modal, posCart;

$(document).ready(function() {
    // Initialize classes
    sidebar = new SidebarManager();
    notifications = new NotificationManager();
    modal = new ModalManager();
    posCart = new POSCart();

    // Set active nav item
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    sidebar.setActiveNav(currentPage);

    // Keyboard shortcuts
    $(document).on('keydown', function(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'n': e.preventDefault(); modal.open('addProductModal'); break;
                case 'f': e.preventDefault(); $('#globalSearch').focus(); break;
                case 's': e.preventDefault(); showToast('Saved!', 'success'); break;
            }
        }
    });

    // Mobile bottom nav
    initBottomNav();
});

// Mobile Bottom Navigation
function initBottomNav() {
    const $bottomNav = $('.bottom-nav');
    if (window.innerWidth < 1024 && $bottomNav.length) {
        let activeTab = 'pos';
        $bottomNav.on('click', '.nav-tab', function() {
            activeTab = $(this).data('tab');
            $bottomNav.find('.nav-tab').removeClass('active');
            $(this).addClass('active');
        });
    }
}

// Export for global use
window.POSApp = {
    sidebar,
    notifications,
    modal,
    posCart,
    formatCurrency,
    formatDate,
    formatDateTime,
    showToast,
    debounce
};