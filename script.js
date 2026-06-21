// ===== PROFESSIONAL CALCULATOR =====
class ProfessionalCalculator {
    constructor() {
        // State
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.shouldResetScreen = false;
        this.memory = 0;
        this.hasMemory = false;
        this.history = this.loadHistory();
        this.isDarkMode = this.getSystemTheme();
        this.isHistoryOpen = false;
        this.lastResult = null;
        
        this.init();
    }

    // ===== INIT =====
    init() {
        this.cacheDom();
        this.bindEvents();
        this.applyTheme();
        this.updateDisplay();
        this.renderHistory();
        this.loadState();
    }

    cacheDom() {
        this.dom = {
            result: document.getElementById('result'),
            expression: document.getElementById('expression'),
            memoryIndicator: document.getElementById('memoryIndicator'),
            
            historyPanel: document.getElementById('historyPanel'),
            historyList: document.getElementById('historyList'),
            historyToggle: document.getElementById('historyToggle'),
            clearHistory: document.getElementById('clearHistory'),
            closeHistory: document.getElementById('closeHistory'),
            overlay: document.getElementById('overlay'),
            
            themeToggle: document.getElementById('themeToggle'),
            
            buttons: document.querySelectorAll('.btn'),
            numberBtns: document.querySelectorAll('.btn-number'),
            operatorBtns: document.querySelectorAll('.btn-operator'),
            functionBtns: document.querySelectorAll('.btn-function'),
            memoryBtns: document.querySelectorAll('.btn-memory'),
            equalsBtn: document.querySelector('.btn-equals'),
        };
    }

    // ===== EVENTS =====
    bindEvents() {
        // Button clicks
        this.dom.buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const value = btn.dataset.value;
                const action = btn.dataset.action;
                
                if (value) {
                    this.handleInput(value, e);
                } else if (action) {
                    this.handleMemory(action);
                }
                
                this.createRipple(e, btn);
            });
        });

        // History
        this.dom.historyToggle.addEventListener('click', () => this.toggleHistory());
        this.dom.closeHistory.addEventListener('click', () => this.closeHistory());
        this.dom.clearHistory.addEventListener('click', () => this.clearAllHistory());
        this.dom.overlay.addEventListener('click', () => this.closeHistory());

        // Theme
        this.dom.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Escape key closes history
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isHistoryOpen) {
                this.closeHistory();
            }
        });
    }

    // ===== INPUT HANDLER =====
    handleInput(value, event) {
        if (!isNaN(value) || value === '.') {
            this.inputNumber(value);
        } else if (value === 'AC') {
            this.clear();
        } else if (value === '+/-') {
            this.toggleSign();
        } else if (value === '%') {
            this.percentage();
        } else if (['+', '−', '×', '÷'].includes(value)) {
            this.inputOperator(value);
        } else if (value === '=') {
            this.calculate();
        }
        
        this.updateDisplay();
        this.saveState();
    }

    // ===== NUMBER INPUT =====
    inputNumber(num) {
        if (this.shouldResetScreen) {
            this.currentInput = '0';
            this.shouldResetScreen = false;
        }
        
        if (num === '.' && this.currentInput.includes('.')) return;
        
        if (this.currentInput === '0' && num !== '.') {
            this.currentInput = num;
        } else {
            // Limit input length for performance
            const clean = this.currentInput.replace('-', '').replace('.', '');
            if (clean.length >= 15) {
                this.showNotification('Maximum 15 digits', 'warning');
                return;
            }
            this.currentInput += num;
        }
    }

    // ===== OPERATOR INPUT =====
    inputOperator(op) {
        const current = parseFloat(this.currentInput);
        
        if (this.operation && !this.shouldResetScreen) {
            this.calculate();
        }
        
        this.previousInput = this.currentInput;
        this.operation = op;
        this.shouldResetScreen = true;
        
        // Highlight active operator
        this.dom.operatorBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.value === op);
        });
        
        // Show expression
        this.dom.expression.textContent = `${this.formatNumber(this.previousInput)} ${op}`;
    }

    // ===== CALCULATE =====
    calculate() {
        if (!this.operation || this.shouldResetScreen) return;
        
        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        let result;
        const op = this.operation;
        
        switch(op) {
            case '+':
                result = prev + current;
                break;
            case '−':
                result = prev - current;
                break;
            case '×':
                result = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.showNotification('Cannot divide by zero', 'error');
                    this.clear();
                    this.updateDisplay();
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
        }
        
        // Handle precision
        result = parseFloat(result.toPrecision(12));
        
        // Store for history
        const expressionStr = `${this.formatNumber(prev)} ${op} ${this.formatNumber(current)}`;
        this.lastResult = result;
        
        // Add to history
        this.addHistory(expressionStr, result);
        
        this.currentInput = String(result);
        this.operation = null;
        this.shouldResetScreen = true;
        
        // Clear operator highlights
        this.dom.operatorBtns.forEach(btn => btn.classList.remove('active'));
        
        // Show expression with result
        this.dom.expression.textContent = `${expressionStr} =`;
    }

    // ===== CLEAR =====
    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.shouldResetScreen = false;
        this.dom.expression.textContent = '';
        this.dom.operatorBtns.forEach(btn => btn.classList.remove('active'));
        this.dom.result.classList.remove('error');
        this.lastResult = null;
    }

    // ===== TOGGLE SIGN =====
    toggleSign() {
        if (this.currentInput === '0') return;
        if (this.currentInput.startsWith('-')) {
            this.currentInput = this.currentInput.slice(1);
        } else {
            this.currentInput = '-' + this.currentInput;
        }
    }

    // ===== PERCENTAGE =====
    percentage() {
        const num = parseFloat(this.currentInput);
        if (isNaN(num)) return;
        this.currentInput = String(num / 100);
    }

    // ===== MEMORY FUNCTIONS =====
    handleMemory(action) {
        const current = parseFloat(this.currentInput);
        if (isNaN(current)) return;
        
        switch(action) {
            case 'mc':
                this.memory = 0;
                this.hasMemory = false;
                this.showNotification('Memory cleared', 'info');
                break;
            case 'mr':
                if (this.hasMemory) {
                    this.currentInput = String(this.memory);
                    this.shouldResetScreen = true;
                    this.showNotification('Memory recalled', 'info');
                } else {
                    this.showNotification('Memory is empty', 'warning');
                }
                break;
            case 'mplus':
                this.memory += current;
                this.hasMemory = true;
                this.showNotification(`Added to memory: ${this.formatNumber(this.memory)}`, 'info');
                this.shouldResetScreen = true;
                break;
            case 'mminus':
                this.memory -= current;
                this.hasMemory = true;
                this.showNotification(`Subtracted from memory: ${this.formatNumber(this.memory)}`, 'info');
                this.shouldResetScreen = true;
                break;
        }
        
        this.updateDisplay();
        this.saveState();
    }

    // ===== HISTORY =====
    loadHistory() {
        try {
            const data = localStorage.getItem('calcHistory');
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    saveHistory() {
        try {
            localStorage.setItem('calcHistory', JSON.stringify(this.history));
        } catch {}
    }

    addHistory(expression, result) {
        this.history.unshift({
            expression,
            result: this.formatNumber(result),
            timestamp: new Date().toISOString()
        });
        
        // Limit to 100 entries
        if (this.history.length > 100) {
            this.history = this.history.slice(0, 100);
        }
        
        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        const list = this.dom.historyList;
        
        if (!this.history.length) {
            list.innerHTML = '<div class="history-empty">No calculations yet</div>';
            return;
        }
        
        list.innerHTML = this.history.map((item, index) => `
            <div class="history-item" data-index="${index}">
                <span class="h-expr">${item.expression}</span>
                <span class="h-result">= ${item.result}</span>
                <span class="h-time">${this.formatTime(item.timestamp)}</span>
            </div>
        `).join('');
        
        // Click to reuse result
        list.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                const entry = this.history[index];
                if (entry) {
                    this.currentInput = String(entry.result);
                    this.shouldResetScreen = true;
                    this.updateDisplay();
                    this.closeHistory();
                    this.showNotification('Result copied', 'info');
                }
            });
        });
    }

    clearAllHistory() {
        if (this.history.length === 0) return;
        
        if (confirm('Clear all calculation history?')) {
            this.history = [];
            this.saveHistory();
            this.renderHistory();
            this.showNotification('History cleared', 'info');
        }
    }

    toggleHistory() {
        this.isHistoryOpen = !this.isHistoryOpen;
        this.dom.historyPanel.classList.toggle('open', this.isHistoryOpen);
        this.dom.overlay.classList.toggle('active', this.isHistoryOpen);
        document.body.style.overflow = this.isHistoryOpen ? 'hidden' : '';
    }

    closeHistory() {
        this.isHistoryOpen = false;
        this.dom.historyPanel.classList.remove('open');
        this.dom.overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    // ===== THEME =====
    getSystemTheme() {
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        this.applyTheme();
        localStorage.setItem('calcTheme', this.isDarkMode ? 'dark' : 'light');
        this.showNotification(
            this.isDarkMode ? 'Dark mode enabled' : 'Light mode enabled',
            'info'
        );
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.isDarkMode ? 'dark' : 'light');
        
        const icon = this.dom.themeToggle.querySelector('svg');
        if (this.isDarkMode) {
            icon.innerHTML = `<path fill="currentColor" d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>`;
        } else {
            icon.innerHTML = `<path fill="currentColor" d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>`;
        }
    }

    // ===== KEYBOARD =====
    handleKeyboard(e) {
        const key = e.key;
        
        // Prevent default for calculator keys
        const calcKeys = ['0','1','2','3','4','5','6','7','8','9','.','+','-','*','/','%','Enter','Backspace','Escape','h','H','t','T'];
        if (calcKeys.includes(key)) {
            e.preventDefault();
        }
        
        // History toggle
        if (key === 'h' || key === 'H') {
            this.toggleHistory();
            return;
        }
        
        // Theme toggle
        if (key === 't' || key === 'T') {
            this.toggleTheme();
            return;
        }
        
        // Number input
        if (!isNaN(key) || key === '.') {
            this.inputNumber(key);
        } 
        // Enter / Equals
        else if (key === 'Enter') {
            this.calculate();
        } 
        // Backspace
        else if (key === 'Backspace') {
            this.backspace();
        } 
        // Escape
        else if (key === 'Escape') {
            this.clear();
        } 
        // Percentage
        else if (key === '%') {
            this.percentage();
        } 
        // Operators
        else if (['+', '-', '*', '/'].includes(key)) {
            const opMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
            this.inputOperator(opMap[key]);
        }
        
        this.updateDisplay();
        this.saveState();
    }

    backspace() {
        if (this.shouldResetScreen) {
            this.clear();
            return;
        }
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
    }

    // ===== DISPLAY =====
    updateDisplay() {
        const result = this.dom.result;
        const displayValue = this.formatDisplay(this.currentInput);
        
        result.textContent = displayValue;
        
        // Shrink if too long
        if (displayValue.length > 12) {
            result.classList.add('shrink');
        } else {
            result.classList.remove('shrink');
        }
        
        // Memory indicator
        this.dom.memoryIndicator.classList.toggle('active', this.hasMemory);
        
        // Remove error state
        result.classList.remove('error');
        
        // Update expression if operation is pending
        if (this.operation && !this.shouldResetScreen) {
            this.dom.expression.textContent = `${this.formatNumber(this.previousInput)} ${this.operation}`;
        } else if (!this.operation && !this.dom.expression.textContent.includes('=') && this.dom.expression.textContent) {
            // Keep existing expression
        }
    }

    formatDisplay(value) {
        if (value === 'Infinity' || value === '-Infinity' || value === 'NaN') {
            this.dom.result.classList.add('error');
            return 'Error';
        }
        
        // Format with commas
        const parts = value.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    }

    formatNumber(value) {
        if (typeof value === 'string') value = parseFloat(value);
        if (isNaN(value)) return '0';
        return String(parseFloat(value.toPrecision(12)));
    }

    // ===== NOTIFICATIONS =====
    showNotification(message, type = 'info') {
        // Create toast if it doesn't exist
        let toast = document.querySelector('.toast-notification');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast-notification';
            document.body.appendChild(toast);
            
            // Add styles dynamically
            const style = document.createElement('style');
            style.textContent = `
                .toast-notification {
                    position: fixed;
                    bottom: 30px;
                    left: 50%;
                    transform: translateX(-50%) translateY(100px);
                    background: var(--text-primary);
                    color: var(--text-white);
                    padding: 12px 24px;
                    border-radius: 10px;
                    font-family: var(--font-family);
                    font-size: 14px;
                    font-weight: 500;
                    opacity: 0;
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    z-index: 9999;
                    pointer-events: none;
                    max-width: 90%;
                    text-align: center;
                    box-shadow: var(--shadow-lg);
                }
                .toast-notification.show {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
                .toast-notification.warning {
                    background: #F59E0B;
                }
                .toast-notification.error {
                    background: #EF4444;
                }
                .toast-notification.info {
                    background: var(--primary);
                }
            `;
            document.head.appendChild(style);
        }
        
        toast.textContent = message;
        toast.className = `toast-notification ${type}`;
        
        // Force reflow for animation
        void toast.offsetWidth;
        toast.classList.add('show');
        
        clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }

    // ===== RIPPLE EFFECT =====
    createRipple(e, btn) {
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const x = clientX - rect.left - size / 2;
        const y = clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }

    // ===== UTILITY =====
    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
        
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
        });
    }

    // ===== STATE MANAGEMENT =====
    saveState() {
        try {
            const state = {
                currentInput: this.currentInput,
                previousInput: this.previousInput,
                operation: this.operation,
                shouldResetScreen: this.shouldResetScreen,
                memory: this.memory,
                hasMemory: this.hasMemory,
                lastResult: this.lastResult
            };
            localStorage.setItem('calcState', JSON.stringify(state));
        } catch {}
    }

    loadState() {
        try {
            const data = localStorage.getItem('calcState');
            if (data) {
                const state = JSON.parse(data);
                this.currentInput = state.currentInput || '0';
                this.previousInput = state.previousInput || '';
                this.operation = state.operation || null;
                this.shouldResetScreen = state.shouldResetScreen || false;
                this.memory = state.memory || 0;
                this.hasMemory = state.hasMemory || false;
                this.lastResult = state.lastResult || null;
            }
        } catch {}
        
        // Load theme
        const savedTheme = localStorage.getItem('calcTheme');
        if (savedTheme) {
            this.isDarkMode = savedTheme === 'dark';
        }
        this.applyTheme();
    }
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new ProfessionalCalculator();
    window.calc = calculator;
});
