// Main Application for AI Resume Optimizer
const App = {
    init() {
        console.log('AI Resume Optimizer initializing...');

        // Initialize UI
        UI.init();

        // Check usage and show upgrade prompt if needed
        this.checkUsage();

        // Set up periodic checks
        setInterval(() => this.checkUsage(), 60000);

        console.log('AI Resume Optimizer ready! 🚀');
    },

    checkUsage() {
        const usage = Storage.getUsageCount();
        const FREE_TIER_LIMIT = 5;

        if (usage >= FREE_TIER_LIMIT && !localStorage.getItem('upgrade_shown')) {
            localStorage.setItem('upgrade_shown', 'true');
            setTimeout(() => {
                UI.showNotification('🎁 Free trial analysis limit reached! Upgrade to Pro for unlimited access.');
            }, 5000);
        }
    },

    resetUsage() {
        localStorage.removeItem('upgrade_shown');
        Storage.save(Storage.KEYS.USAGE_COUNT, 0);
        UI.showNotification('Usage reset! 🔄');
    },

    exportData() {
        const data = {
            resume: Storage.loadResume(),
            jobDescription: Storage.loadJobDescription(),
            analysis: Storage.loadAnalysis(),
            usage: Storage.getUsageCount(),
            exportedAt: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `resume-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        UI.showNotification('Data exported! 📥');
    },

    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);

            if (data.resume) {
                Storage.saveResume(data.resume);
                UI.elements.resumeText.value = data.resume;
            }

            if (data.jobDescription) {
                Storage.saveJobDescription(data.jobDescription);
                UI.elements.jobDescription.value = data.jobDescription;
            }

            if (data.analysis) {
                Storage.saveAnalysis(data.analysis);
            }

            UI.showNotification('Data imported successfully! ✅');
        } catch (error) {
            console.error('Import failed:', error);
            UI.showNotification('Failed to import data. ❌');
        }
    }
};

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter: Analyze
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        UI.handleAnalyze();
    }

    // Ctrl/Cmd + S: Save/Export
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        UI.handleExport();
    }

    // Escape: Close modals
    if (e.key === 'Escape') {
        UI.closeUpgradeModal();
    }
});

// Service Worker for PWA (optional - can be added later)
if ('serviceWorker' in navigator) {
    // navigator.serviceWorker.register('/sw.js');
}
