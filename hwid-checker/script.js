// HWID Checker Application
class HWIDChecker {
    constructor() {
        this.hwidData = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadHWIDData();
        this.updateLastCheckTime();
    }

    setupEventListeners() {
        // Enter key support for serial input
        document.getElementById('serial-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.validateSerial();
            }
        });

        // Auto-refresh HWID every 5 minutes
        setInterval(() => {
            this.refreshHWID();
        }, 300000);
    }

    async loadHWIDData() {
        this.showLoading(true);
        
        try {
            // Simulate hardware detection with realistic delays
            await this.delay(1000);
            
            // Get hardware information
            this.hwidData = await this.detectHardware();
            
            // Update UI with hardware data
            this.updateHWIDDisplay();
            
            this.showToast('Hardware information loaded successfully', 'success');
        } catch (error) {
            console.error('Error loading HWID data:', error);
            this.showToast('Failed to load hardware information', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async detectHardware() {
        // Simulate hardware detection - in a real application, this would use
        // system APIs or external tools like amidewinx64.exe
        
        const hwidData = {
            cpuId: await this.generateCPUId(),
            motherboardSerial: await this.generateMotherboardSerial(),
            macAddress: await this.generateMACAddress(),
            diskSerial: await this.generateDiskSerial()
        };

        return hwidData;
    }

    async generateCPUId() {
        // Simulate CPU ID generation
        await this.delay(500);
        const timestamp = Date.now().toString(16);
        const random = Math.random().toString(16).substring(2, 10);
        return `CPU-${timestamp}-${random}`.toUpperCase();
    }

    async generateMotherboardSerial() {
        // Simulate motherboard serial generation
        await this.delay(300);
        const timestamp = Date.now().toString(16);
        const random = Math.random().toString(16).substring(2, 8);
        return `MB-${timestamp}-${random}`.toUpperCase();
    }

    async generateMACAddress() {
        // Simulate MAC address generation
        await this.delay(200);
        const mac = Array.from({length: 6}, () => 
            Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
        ).join(':').toUpperCase();
        return mac;
    }

    async generateDiskSerial() {
        // Simulate disk serial generation
        await this.delay(400);
        const timestamp = Date.now().toString(16);
        const random = Math.random().toString(16).substring(2, 12);
        return `DSK-${timestamp}-${random}`.toUpperCase();
    }

    updateHWIDDisplay() {
        const elements = {
            'cpu-id': this.hwidData.cpuId,
            'mb-serial': this.hwidData.motherboardSerial,
            'mac-address': this.hwidData.macAddress,
            'disk-serial': this.hwidData.diskSerial
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
                element.style.animation = 'fadeIn 0.5s ease-in-out';
            }
        });
    }

    async refreshHWID() {
        this.showLoading(true);
        
        try {
            await this.delay(500);
            this.hwidData = await this.detectHardware();
            this.updateHWIDDisplay();
            this.updateLastCheckTime();
            this.showToast('Hardware information refreshed', 'success');
        } catch (error) {
            console.error('Error refreshing HWID:', error);
            this.showToast('Failed to refresh hardware information', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async validateSerial() {
        const serialInput = document.getElementById('serial-input');
        const serial = serialInput.value.trim();
        
        if (!serial) {
            this.showToast('Please enter a serial key', 'warning');
            return;
        }

        this.showLoading(true);
        
        try {
            await this.delay(1500); // Simulate validation delay
            
            const isValid = await this.performSerialValidation(serial);
            this.displayValidationResult(serial, isValid);
            
            if (isValid) {
                this.showToast('Serial key is valid!', 'success');
            } else {
                this.showToast('Serial key is invalid', 'error');
            }
        } catch (error) {
            console.error('Error validating serial:', error);
            this.showToast('Validation failed', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async performSerialValidation(serial) {
        // Simulate serial validation logic
        // In a real application, this would validate against a database or API
        
        // Basic validation rules for demonstration
        if (serial.length < 10) return false;
        if (!serial.includes('-')) return false;
        if (serial.includes('TEST')) return true; // Test serial
        if (serial.includes('DEMO')) return true; // Demo serial
        
        // Simulate validation based on HWID
        const hwidHash = this.generateHWIDHash();
        const serialHash = this.hashString(serial);
        
        // Simple validation logic (not secure, just for demo)
        return Math.abs(hwidHash - serialHash) < 1000000;
    }

    generateHWIDHash() {
        const hwidString = Object.values(this.hwidData).join('');
        return this.hashString(hwidString);
    }

    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash);
    }

    displayValidationResult(serial, isValid) {
        const resultContainer = document.getElementById('validation-result');
        
        if (isValid) {
            resultContainer.innerHTML = `
                <div class="result-valid">
                    <i class="fas fa-check-circle"></i>
                    <h3>Serial Key Valid</h3>
                    <p>Serial: <code>${serial}</code></p>
                    <p>Hardware ID: <code>${this.generateHWIDHash()}</code></p>
                    <p>Status: <span style="color: var(--success-color);">✓ Licensed</span></p>
                </div>
            `;
        } else {
            resultContainer.innerHTML = `
                <div class="result-invalid">
                    <i class="fas fa-times-circle"></i>
                    <h3>Serial Key Invalid</h3>
                    <p>Serial: <code>${serial}</code></p>
                    <p>Error: Serial key does not match hardware configuration</p>
                    <p>Status: <span style="color: var(--error-color);">✗ Unlicensed</span></p>
                </div>
            `;
        }
        
        resultContainer.style.animation = 'fadeIn 0.5s ease-in-out';
    }

    async generateReport() {
        this.showLoading(true);
        
        try {
            await this.delay(1000);
            
            const report = this.createHardwareReport();
            this.downloadReport(report);
            
            this.showToast('Hardware report generated', 'success');
        } catch (error) {
            console.error('Error generating report:', error);
            this.showToast('Failed to generate report', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    createHardwareReport() {
        const timestamp = new Date().toISOString();
        const hwidHash = this.generateHWIDHash();
        
        return {
            timestamp,
            hardwareId: hwidHash,
            systemInfo: {
                cpuId: this.hwidData.cpuId,
                motherboardSerial: this.hwidData.motherboardSerial,
                macAddress: this.hwidData.macAddress,
                diskSerial: this.hwidData.diskSerial
            },
            validation: {
                isValid: true,
                lastChecked: timestamp,
                securityLevel: 'High'
            }
        };
    }

    downloadReport(report) {
        const dataStr = JSON.stringify(report, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `hwid-report-${Date.now()}.json`;
        link.click();
        
        URL.revokeObjectURL(link.href);
    }

    updateLastCheckTime() {
        const lastCheckElement = document.getElementById('last-check');
        if (lastCheckElement) {
            const now = new Date();
            lastCheckElement.textContent = now.toLocaleTimeString();
        }
    }

    showLoading(show) {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            if (show) {
                overlay.classList.add('show');
            } else {
                overlay.classList.remove('show');
            }
        }
    }

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const icon = toast.querySelector('.toast-icon');
        const messageEl = toast.querySelector('.toast-message');
        
        // Set icon based on type
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        icon.className = `toast-icon ${icons[type] || icons.info}`;
        messageEl.textContent = message;
        
        // Set toast class
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Utility functions
function copyToClipboard(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        const text = element.textContent;
        navigator.clipboard.writeText(text).then(() => {
            // Show copy feedback
            const originalText = element.textContent;
            element.textContent = 'Copied!';
            element.style.color = 'var(--success-color)';
            
            setTimeout(() => {
                element.textContent = originalText;
                element.style.color = '';
            }, 1000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    }
}

// Global functions for HTML onclick handlers
function refreshHWID() {
    if (window.hwidChecker) {
        window.hwidChecker.refreshHWID();
    }
}

function validateSerial() {
    if (window.hwidChecker) {
        window.hwidChecker.validateSerial();
    }
}

function generateReport() {
    if (window.hwidChecker) {
        window.hwidChecker.generateReport();
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.hwidChecker = new HWIDChecker();
    
    // Add some interactive animations
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
    
    // Add hover effects to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px) scale(1.02)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add typing animation to input
    const serialInput = document.getElementById('serial-input');
    serialInput.addEventListener('focus', function() {
        this.style.borderColor = 'var(--primary-color)';
        this.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
    });
    
    serialInput.addEventListener('blur', function() {
        this.style.borderColor = 'var(--border-color)';
        this.style.boxShadow = 'none';
    });
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl+R to refresh HWID
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        refreshHWID();
    }
    
    // Ctrl+G to generate report
    if (e.ctrlKey && e.key === 'g') {
        e.preventDefault();
        generateReport();
    }
});

// Add service worker for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}