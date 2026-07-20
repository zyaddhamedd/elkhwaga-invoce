document.addEventListener('DOMContentLoaded', () => {
    // ==================== LOGIN SYSTEM ====================
    // بيانات تسجيل الدخول (يمكن تغييرها)
    const VALID_USERNAME = 'jimi';
    const VALID_PASSWORD = '123456';
    
    const loginScreen = document.getElementById('login-screen');
    const screenApp = document.getElementById('screen-app');
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');

    // التحقق من حالة تسجيل الدخول عند تحميل الصفحة
    function checkAuthStatus() {
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        if (isLoggedIn) {
            showApp();
        } else {
            showLogin();
        }
    }

    // عرض شاشة تسجيل الدخول
    function showLogin() {
        loginScreen.style.display = 'flex';
        screenApp.style.display = 'none';
    }

    // عرض التطبيق الرئيسي
    function showApp() {
        loginScreen.style.display = 'none';
        screenApp.style.display = 'block';
    }

    // معالجة تسجيل الدخول
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        if (username === VALID_USERNAME && password === VALID_PASSWORD) {
            // تسجيل الدخول ناجح
            localStorage.setItem('isLoggedIn', 'true');
            usernameInput.value = '';
            passwordInput.value = '';
            loginError.style.display = 'none';
            showApp();
        } else {
            // خطأ في البيانات
            loginError.style.display = 'block';
            passwordInput.value = '';
            passwordInput.focus();
        }
    });

    // معالجة تسجيل الخروج
    logoutBtn.addEventListener('click', () => {
        localStorage.setItem('isLoggedIn', 'false');
        usernameInput.value = '';
        passwordInput.value = '';
        loginError.style.display = 'none';
        showLogin();
    });

    // التحقق من حالة تسجيل الدخول
    checkAuthStatus();

    // ==================== MAIN APP ====================
    // --- Elements ---
    const itemsList = document.getElementById('items-list');
    const addItemBtn = document.getElementById('add-item-btn');
    const itemTemplate = document.getElementById('item-row-template');

    const subtotalDisplay = document.getElementById('subtotal-display');
    const discountInput = document.getElementById('discount-input');
    const btnDiscountPercent = document.getElementById('btn-discount-percent');
    const btnDiscountValue = document.getElementById('btn-discount-value');
    const shippingInput = document.getElementById('shipping-input');
    const netTotalDisplay = document.getElementById('net-total-display');

    const dateDisplay = document.getElementById('invoice-date');
    const numberDisplay = document.getElementById('invoice-number');
    const clientNameInput = document.getElementById('client-name');

    const saveBtn = document.getElementById('save-btn');
    const historyBtn = document.getElementById('history-btn');
    const pdfBtn = document.getElementById('pdf-btn');

    // Print App Elements
    const printApp = document.getElementById('print-app');
    const pdfItemsList = document.getElementById('pdf-items-list');
    const pdfClientName = document.getElementById('pdf-client-name');
    const pdfInvoiceNumber = document.getElementById('pdf-invoice-number');
    const pdfInvoiceDate = document.getElementById('pdf-invoice-date');
    const pdfSubtotal = document.getElementById('pdf-subtotal');
    const pdfDiscountLabel = document.getElementById('pdf-discount-label');
    const pdfDiscountValue = document.getElementById('pdf-discount-value');
    const pdfShippingRow = document.getElementById('pdf-shipping-row');
    const pdfShippingValue = document.getElementById('pdf-shipping-value');
    const pdfNetTotal = document.getElementById('pdf-net-total');

    // --- State ---
    let itemsCount = 0;
    let discountType = 'percent'; // 'percent' or 'value'

    // --- Initialization ---
    function init() {
        // Set Date
        const now = new Date();
        dateDisplay.textContent = now.toLocaleDateString('ar-EG');

        // Initial Item
        addItem();

        // Listeners
        addItemBtn.addEventListener('click', addItem);
        discountInput.addEventListener('input', calculateTotals);
        shippingInput.addEventListener('input', calculateTotals);

        btnDiscountPercent.addEventListener('click', () => {
            discountType = 'percent';
            btnDiscountPercent.classList.add('active');
            btnDiscountValue.classList.remove('active');
            discountInput.placeholder = "0";
            calculateTotals();
        });

        btnDiscountValue.addEventListener('click', () => {
            discountType = 'value';
            btnDiscountValue.classList.add('active');
            btnDiscountPercent.classList.remove('active');
            discountInput.placeholder = "0.00";
            calculateTotals();
        });

        saveBtn.addEventListener('click', saveInvoice);
        historyBtn.addEventListener('click', viewHistory);
        pdfBtn.addEventListener('click', () => {
            syncPrintData();
            window.print();
        });
    }

    // --- Functions ---
    function updateRowNumbers() {
        const rows = itemsList.querySelectorAll('.item-row');
        rows.forEach((row, index) => {
            row.querySelector('.row-no').textContent = index + 1;
        });
    }

    function addItem() {
        const clone = itemTemplate.content.cloneNode(true);
        const row = clone.querySelector('.item-row');

        const qtyInput = row.querySelector('.item-qty-input');
        const priceInput = row.querySelector('.item-price-input');
        const totalDisplay = row.querySelector('.row-total');
        const deleteBtn = row.querySelector('.btn-delete');

        const updateRow = () => {
            const qty = parseFloat(qtyInput.value) || 0;
            const price = parseFloat(priceInput.value) || 0;
            const total = qty * price;
            totalDisplay.textContent = total.toFixed(2);
            calculateTotals();
        };

        qtyInput.addEventListener('input', updateRow);
        priceInput.addEventListener('input', updateRow);

        deleteBtn.addEventListener('click', () => {
            row.remove();
            updateRowNumbers();
            calculateTotals();
        });

        itemsList.appendChild(row);
        updateRowNumbers();

        // Auto-focus name field
        setTimeout(() => {
            row.querySelector('.item-name-input').focus();
        }, 50);
    }

    function calculateTotals() {
        let subtotal = 0;
        const rows = itemsList.querySelectorAll('.item-row');

        rows.forEach(row => {
            const total = parseFloat(row.querySelector('.row-total').textContent) || 0;
            subtotal += total;
        });

        subtotalDisplay.textContent = subtotal.toFixed(2);

        const discountInputVal = parseFloat(discountInput.value) || 0;
        const discountAmount = discountType === 'percent' ? subtotal * (discountInputVal / 100) : discountInputVal;
        const shippingCost = parseFloat(shippingInput.value) || 0;
        const netTotal = Math.max(0, subtotal - discountAmount + shippingCost);
        netTotalDisplay.textContent = netTotal.toFixed(2);
    }

    function saveInvoice() {
        const data = {
            id: numberDisplay.textContent,
            date: dateDisplay.textContent,
            clientName: clientNameInput.value,
            total: netTotalDisplay.textContent,
            timestamp: new Date().toISOString()
        };

        let history = JSON.parse(localStorage.getItem('invoice_history') || '[]');
        history.push(data);
        localStorage.setItem('invoice_history', JSON.stringify(history));

        // Feedback
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fa-solid fa-check"></i> تم الحفظ';
        saveBtn.style.backgroundColor = '#4CAF50';

        setTimeout(() => {
            saveBtn.innerHTML = originalText;
            saveBtn.style.backgroundColor = '';
        }, 2000);
    }

    function viewHistory() {
        const history = JSON.parse(localStorage.getItem('invoice_history') || '[]');
        if (history.length === 0) {
            alert('لا يوجد فواتير محفوظة.');
            return;
        }

        let msg = `لديك ${history.length} فاتورة محفوظة.\n\nآخر الفواتير:\n`;
        history.slice(-3).reverse().forEach(inv => {
            msg += `#${inv.id} - ${inv.total} ج.م - ${inv.date}\n`;
        });

        alert(msg);
    }

    function syncPrintData() {
        // Clear old print items
        pdfItemsList.innerHTML = '';

        // Sync Metadata
        pdfClientName.textContent = clientNameInput.value || 'عامل نقدي';
        pdfInvoiceNumber.textContent = numberDisplay.textContent;
        pdfInvoiceDate.textContent = dateDisplay.textContent;

        // Sync Items
        const rows = itemsList.querySelectorAll('.item-row');
        rows.forEach((row, index) => {
            const name = row.querySelector('.item-name-input').value || '--';
            const qty = row.querySelector('.item-qty-input').value;
            const price = row.querySelector('.item-price-input').value || '0';
            const total = row.querySelector('.row-total').textContent;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td class="pdf-col-name">${name}</td>
                <td>${qty}</td>
                <td>${parseFloat(price).toFixed(2)}</td>
                <td>${total}</td>
            `;
            pdfItemsList.appendChild(tr);
        });

        // Sync Totals
        const subtotal = parseFloat(subtotalDisplay.textContent) || 0;
        const discountInputVal = parseFloat(discountInput.value) || 0;
        const discountValue = discountType === 'percent' ? subtotal * (discountInputVal / 100) : discountInputVal;
        const shippingCost = parseFloat(shippingInput.value) || 0;
        const netTotal = parseFloat(netTotalDisplay.textContent) || 0;

        pdfSubtotal.textContent = subtotal.toFixed(2);
        
        if (discountType === 'percent') {
            pdfDiscountLabel.innerHTML = `الخصم (<span>${discountInputVal}</span>%)`;
        } else {
            pdfDiscountLabel.textContent = 'الخصم (ج.م)';
        }
        
        pdfDiscountValue.textContent = discountValue.toFixed(2);
        
        if (shippingCost > 0) {
            pdfShippingRow.style.display = 'flex';
            pdfShippingValue.textContent = shippingCost.toFixed(2);
        } else {
            pdfShippingRow.style.display = 'none';
        }

        pdfNetTotal.textContent = netTotal.toFixed(2);
    }

    init();
});
