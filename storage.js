// Storage Manager for AI Resume Optimizer
const Storage = {
    KEYS: {
        RESUME: 'airopt_resume',
        JOB_DESC: 'airopt_job',
        ANALYSIS: 'airopt_analysis',
        SAVED_RESUMES: 'airopt_saved',
        SETTINGS: 'airopt_settings',
        USAGE_COUNT: 'airopt_usage'
    },

    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Failed to save data:', error);
            return false;
        }
    },

    load(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to load data:', error);
            return null;
        }
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    clear() {
        localStorage.clear();
    },

    saveResume(text) {
        this.save(this.KEYS.RESUME, text);
    },

    loadResume() {
        return this.load(this.KEYS.RESUME) || '';
    },

    saveJobDescription(text) {
        this.save(this.KEYS.JOB_DESC, text);
    },

    loadJobDescription() {
        return this.load(this.KEYS.JOB_DESC) || '';
    },

    saveAnalysis(analysis) {
        this.save(this.KEYS.ANALYSIS, analysis);
    },

    loadAnalysis() {
        return this.load(this.KEYS.ANALYSIS);
    },

    saveResume(name, data) {
        const saved = this.load(this.KEYS.SAVED_RESUMES) || [];
        saved.push({
            id: Date.now().toString(),
            name: name,
            data: data,
            createdAt: new Date().toISOString()
        });
        this.save(this.KEYS.SAVED_RESUMES, saved);
    },

    getSavedResumes() {
        return this.load(this.KEYS.SAVED_RESUMES) || [];
    },

    deleteSavedResume(id) {
        const saved = this.load(this.KEYS.SAVED_RESUMES) || [];
        const filtered = saved.filter(r => r.id !== id);
        this.save(this.KEYS.SAVED_RESUMES, filtered);
    },

    incrementUsage() {
        const count = this.load(this.KEYS.USAGE_COUNT) || 0;
        this.save(this.KEYS.USAGE_COUNT, count + 1);
        return count + 1;
    },

    getUsageCount() {
        return this.load(this.KEYS.USAGE_COUNT) || 0;
    },

    saveSettings(settings) {
        const current = this.getSettings();
        this.save(this.KEYS.SETTINGS, { ...current, ...settings });
    },

    getSettings() {
        return this.load(this.KEYS.SETTINGS) || {
            theme: 'dark',
            language: 'en',
            notifications: true
        };
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
}
