/**
 * Payoneer Payment Portal - Frontend Logic
 * Handles amount detection, validation, and Payoneer redirect
 * 
 * IMPORTANT: No card details are collected on this site.
 * All payments are processed on Payoneer's secure platform.
 */

// DOM Elements
const amountInput = document.getElementById('amount');
const currencySelect = document.getElementById('currency');
const displayAmount = document.getElementById('displayAmount');
const currencySymbol = document.getElementById('currencySymbol');
const displayCurrency = document.getElementById('displayCurrency');
const payButton = document.getElementById('payButton');

// Currency Configuration
const currencyConfig = {
    USD: { symbol: '$', min: 1, max: 10000, decimals: 2 },
    EUR: { symbol: '€', min: 1, max: 9000, decimals: 2 },
    GBP: { symbol: '£', min: 1, max: 8000, decimals: 2 },
    CAD: { symbol: 'C$', min: 1, max: 13000, decimals: 2 },
    AUD: { symbol: 'A$', min: 1, max: 15000, decimals: 2 }
};

// Payment Configuration
const paymentConfig = {
    // REPLACE THIS WITH YOUR ACTUAL PAYONEER PAYMENT REQUEST LINK
    payoneerPaymentLink: "https://link.payoneer.com/Token?t=952772B39F4D471EB70C1C7D0B67CB08&src=mobileLink",
    
    // Test mode for development (set to false for production)
    testMode: false

};

// Initialize the application
function init() {
    console.log('SecurePay Portal initialized');
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize display
    updateAmountDisplay();
    validateAmount();
    
    // Show initialization message
    showStatusMessage('Payment portal ready. Enter amount to proceed.', 'info');
}

// Set up all event listeners
function setupEventListeners() {
    // Amount input events
    amountInput.addEventListener('input', handleAmountInput);
    amountInput.addEventListener('blur', handleAmountBlur);
    amountInput.addEventListener('focus', handleAmountFocus);
    
    // Currency selection events
    currencySelect.addEventListener('change', handleCurrencyChange);
    
    // Payment button event
    payButton.addEventListener('click', handlePayment);
    
    // Form submission prevention
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Enter' && event.target === amountInput) {
            event.preventDefault();
            if (!payButton.disabled) {
                handlePayment();
            }
        }
    });
}

// Handle amount input changes
function handleAmountInput() {
    updateAmountDisplay();
    validateAmount();
}

// Handle amount input blur (when user leaves the field)
function handleAmountBlur() {
    formatAmountInput();
    validateAmount();
}

// Handle amount input focus
function handleAmountFocus() {
    amountInput.select();
}

// Handle currency change
function handleCurrencyChange() {
    const currency = currencySelect.value;
    const config = currencyConfig[currency];
    
    // Update currency symbol and display
    currencySymbol.textContent = config.symbol;
    displayCurrency.textContent = currency;
    
    // Update input constraints
    amountInput.min = config.min;
    amountInput.max = config.max;
    amountInput.step = '0.01';
    
    // Update hint text
    const hintElement = document.querySelector('.input-hint');
    hintElement.textContent = `Minimum: ${config.symbol}${config.min.toFixed(2)} | Maximum: ${config.symbol}${config.max.toFixed(2)}`;
    
    // Re-validate amount
    validateAmount();
    updateAmountDisplay();
}

// Format the amount input with proper decimals
function formatAmountInput() {
    let value = amountInput.value.trim();
    
    if (!value) {
        amountInput.value = '';
        return;
    }
    
    // Remove any non-numeric characters except decimal point
    value = value.replace(/[^\d.]/g, '');
    
    // Ensure only one decimal point
    const parts = value.split('.');
    if (parts.length > 2) {
        value = parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Parse as float
    let numberValue = parseFloat(value);
    
    if (isNaN(numberValue)) {
        amountInput.value = '';
        return;
    }
    
    // Get current currency config
    const currency = currencySelect.value;
    const config = currencyConfig[currency];
    
    // Apply min/max constraints
    if (numberValue < config.min) {
        numberValue = config.min;
    } else if (numberValue > config.max) {
        numberValue = config.max;
    }
    
    // Format with proper decimal places
    amountInput.value = numberValue.toFixed(config.decimals);
}

// Update the amount display
function updateAmountDisplay() {
    let value = amountInput.value.trim();
    
    if (!value || isNaN(parseFloat(value))) {
        displayAmount.textContent = '0.00';
        return;
    }
    
    // Parse value
    let numberValue = parseFloat(value);
    
    // Get current currency config
    const currency = currencySelect.value;
    const config = currencyConfig[currency];
    
    // Format with proper decimal places
    displayAmount.textContent = numberValue.toFixed(config.decimals);
}

// Validate the entered amount
function validateAmount() {
    let value = amountInput.value.trim();
    
    if (!value) {
        setButtonState(false, 'Enter payment amount');
        showInputStatus('empty');
        return;
    }
    
    // Parse value
    let numberValue = parseFloat(value);
    
    if (isNaN(numberValue)) {
        setButtonState(false, 'Enter a valid amount');
        showInputStatus('invalid');
        return;
    }
    
    // Get current currency config
    const currency = currencySelect.value;
    const config = currencyConfig[currency];
    
    // Check min/max constraints
    if (numberValue < config.min) {
        setButtonState(false, `Minimum amount is ${config.symbol}${config.min.toFixed(2)}`);
        showInputStatus('error');
        return;
    }
    
    if (numberValue > config.max) {
        setButtonState(false, `Maximum amount is ${config.symbol}${config.max.toFixed(2)}`);
        showInputStatus('error');
        return;
    }
    
    // Valid amount
    setButtonState(true, `Pay ${config.symbol}${numberValue.toFixed(2)}`);
    showInputStatus('valid');
}

// Set payment button state
function setButtonState(enabled, text = '') {
    payButton.disabled = !enabled;
    
    if (text) {
        const buttonText = payButton.querySelector('.button-text');
        buttonText.innerHTML = `<i class="fas fa-lock"></i> ${text}`;
    }
}

// Show input status visually
function showInputStatus(status) {
    // Remove all status classes
    amountInput.classList.remove('status-empty', 'status-invalid', 'status-error', 'status-valid');
    
    // Add current status class
    if (status) {
        amountInput.classList.add(`status-${status}`);
    }
}

// Handle payment button click
function handlePayment() {
    if (payButton.disabled) {
        showStatusMessage('Please enter a valid amount first.', 'warning');
        amountInput.focus();
        return;
    }
    
    // Get payment details
    const amount = parseFloat(amountInput.value);
    const currency = currencySelect.value;
    const config = currencyConfig[currency];
    
    // Show processing state
    setButtonState(false, 'Processing...');
    showStatusMessage('Preparing secure payment link...', 'info');
    
    // Simulate processing delay (for UX)
    setTimeout(() => {
        redirectToPayoneer(amount, currency);
    }, 800);
}

// Redirect to Payoneer payment page
function redirectToPayoneer(amount, currency) {
    try {
        // Get the appropriate payment link
        const paymentLink = paymentConfig.testMode 
            ? paymentConfig.testPaymentLink 
            : paymentConfig.payoneerPaymentLink;
        
        // In a real implementation, you might want to append parameters:
        // const redirectUrl = `${paymentLink}?amount=${amount}&currency=${currency}&reference=${generateReference()}`;
        
        // For this demo, we'll use the base link
        const redirectUrl = paymentLink;
        
        // Log the redirect (for debugging)
        console.log(`Redirecting to Payoneer: ${redirectUrl}`);
        console.log(`Amount: ${amount} ${currency}`);
        
        // Show final status message
        showStatusMessage('Redirecting to Payoneer secure payment page...', 'success');
        
        // In a real implementation, you might want to:
        // 1. Store the transaction details locally
        // 2. Generate a unique reference ID
        // 3. Append parameters to the Payoneer link
        
        // Redirect to Payoneer
        setTimeout(() => {
            window.location.href = redirectUrl;
        }, 1000);
        
    } catch (error) {
        console.error('Payment redirect error:', error);
        showStatusMessage('Error preparing payment link. Please try again.', 'error');
        setButtonState(true, 'Try Again');
    }
}

// Generate a unique reference ID (for tracking)
function generateReference() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `PAY-${timestamp}-${random}`;
}

// Show status message to user
function showStatusMessage(message, type = 'info') {
    // Remove any existing status message
    const existingMessage = document.querySelector('.status-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create message element
    const messageEl = document.createElement('div');
    messageEl.className = `status-message status-${type}`;
    messageEl.innerHTML = `
        <i class="fas fa-${getStatusIcon(type)}"></i>
        <span>${message}</span>
    `;
    
    // Style the message
    messageEl.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        background: ${getStatusColor(type)};
        color: white;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;
    
    // Add to document
    document.body.appendChild(messageEl);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (messageEl.parentNode) {
            messageEl.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => messageEl.remove(), 300);
        }
    }, 5000);
}

// Get status icon based on type
function getStatusIcon(type) {
    const icons = {
        'info': 'info-circle',
        'success': 'check-circle',
        'warning': 'exclamation-triangle',
        'error': 'times-circle'
    };
    return icons[type] || 'info-circle';
}

// Get status color based on type
function getStatusColor(type) {
    const colors = {
        'info': 'var(--accent-blue)',
        'success': 'var(--success)',
        'warning': 'var(--warning)',
        'error': 'var(--danger)'
    };
    return colors[type] || 'var(--accent-blue)';
}

// Add CSS animations for status messages
function addStatusAnimations() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .status-message {
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            font-weight: 500;
        }
        
        .status-message i {
            font-size: 16px;
        }
    `;
    document.head.appendChild(style);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    addStatusAnimations();
    init();
});

// Add input status styles dynamically
document.addEventListener('DOMContentLoaded', function() {
    const style = document.createElement('style');
    style.textContent = `
        #amount.status-empty {
            border-color: var(--dark-gray);
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%236c757d' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'%3E%3C/circle%3E%3Cline x1='12' y1='8' x2='12' y2='12'%3E%3C/line%3E%3Cline x1='12' y1='16' x2='12.01' y2='16'%3E%3C/line%3E%3C/svg%3E");
            background-repeat: no-repeat;
            background-position: right 1rem center;
            background-size: 1.25rem;
        }
        
        #amount.status-valid {
            border-color: var(--success);
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2328a745' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 11.08V12a10 10 0 1 1-5.93-9.14'%3E%3C/path%3E%3Cpolyline points='22 4 12 14.01 9 11.01'%3E%3C/polyline%3E%3C/svg%3E");
            background-repeat: no-repeat;
            background-position: right 1rem center;
            background-size: 1.25rem;
        }
        
        #amount.status-invalid,
        #amount.status-error {
            border-color: var(--danger);
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23dc3545' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'%3E%3C/circle%3E%3Cline x1='12' y1='8' x2='12' y2='12'%3E%3C/line%3E%3Cline x1='12' y1='16' x2='12.01' y2='16'%3E%3C/line%3E%3C/svg%3E");
            background-repeat: no-repeat;
            background-position: right 1rem center;
            background-size: 1.25rem;
        }
    `;
    document.head.appendChild(style);
});