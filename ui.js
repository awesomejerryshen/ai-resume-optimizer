// UI Manager for AI Resume Optimizer
const UI = {
    elements: {
        resumeText: document.getElementById('resume-text'),
        jobDescription: document.getElementById('job-description'),
        analyzeBtn: document.getElementById('analyze-btn'),
        uploadBtn: document.getElementById('upload-btn'),
        resumeFile: document.getElementById('resume-file'),
        resultsSection: document.getElementById('results-section'),
        skillsSection: document.getElementById('skills-section'),
        scoreCircle: document.getElementById('score-circle'),
        scoreValue: document.getElementById('score-value'),
        scoreLabel: document.getElementById('score-label'),
        analysisItems: document.getElementById('analysis-items'),
        improvementsList: document.getElementById('improvements-list'),
        matchedSkills: document.getElementById('matched-skills'),
        missingSkills: document.getElementById('missing-skills'),
        jobsGrid: document.getElementById('jobs-grid'),
        interviewContext: document.getElementById('interview-context'),
        generateQuestionsBtn: document.getElementById('generate-questions-btn'),
        questionsList: document.getElementById('questions-list'),
        exportBtn: document.getElementById('export-btn'),
        upgradeModal: document.getElementById('upgrade-modal'),
        closeUpgradeModal: document.getElementById('close-upgrade-modal')
    },

    init() {
        this.bindEvents();
        this.loadSavedData();
        this.renderJobRecommendations();
    },

    bindEvents() {
        this.elements.analyzeBtn.addEventListener('click', () => this.handleAnalyze());
        this.elements.uploadBtn.addEventListener('click', () => this.elements.resumeFile.click());
        this.elements.resumeFile.addEventListener('change', (e) => this.handleFileUpload(e));
        this.elements.generateQuestionsBtn.addEventListener('click', () => this.handleGenerateQuestions());
        this.elements.exportBtn.addEventListener('click', () => this.handleExport());
        this.elements.closeUpgradeModal.addEventListener('click', () => this.closeUpgradeModal());
        this.elements.upgradeModal.addEventListener('click', (e) => {
            if (e.target === this.elements.upgradeModal) {
                this.closeUpgradeModal();
            }
        });
    },

    loadSavedData() {
        const savedResume = Storage.loadResume();
        const savedJobDesc = Storage.loadJobDescription();

        if (savedResume) {
            this.elements.resumeText.value = savedResume;
        }
        if (savedJobDesc) {
            this.elements.jobDescription.value = savedJobDesc;
        }
    },

    handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            this.elements.resumeText.value = e.target.result;
            Storage.saveResume(e.target.result);
            this.showNotification('Resume uploaded! 📄');
        };

        if (file.type === 'application/pdf') {
            // For PDF, just show a message (actual PDF parsing would need a library)
            this.showNotification('PDF uploaded. Text extraction limited in demo mode.');
            this.elements.resumeText.value = '[PDF Content - Demo Mode]\n\nPlease paste your resume text for full analysis.';
        } else {
            reader.readAsText(file);
        }
    },

    async handleAnalyze() {
        const resume = this.elements.resumeText.value.trim();
        const jobDesc = this.elements.jobDescription.value.trim();

        if (!resume) {
            this.showNotification('Please enter your resume! ⚠️');
            return;
        }

        // Save data
        Storage.saveResume(resume);
        Storage.saveJobDescription(jobDesc);
        Storage.incrementUsage();

        // Show loading
        this.elements.analyzeBtn.textContent = '🔄 Analyzing...';
        this.elements.analyzeBtn.disabled = true;

        try {
            // Analyze resume
            const analysis = await API.analyzeResume(resume, jobDesc);
            Storage.saveAnalysis(analysis);

            // Render results
            this.renderResults(analysis);
            this.renderSkills(analysis);
            this.elements.resultsSection.style.display = 'block';
            this.elements.skillsSection.style.display = 'block';

            this.showNotification('Analysis complete! ✅');
        } catch (error) {
            console.error('Analysis failed:', error);
            this.showNotification('Analysis failed. Please try again. ❌');
        } finally {
            this.elements.analyzeBtn.textContent = '🤖 Analyze & Optimize';
            this.elements.analyzeBtn.disabled = false;
        }
    },

    renderResults(analysis) {
        // Render score
        const score = analysis.score || 75;
        this.elements.scoreValue.textContent = score;

        // Update score label based on score
        if (score >= 80) {
            this.elements.scoreLabel.textContent = 'Excellent! 🎉';
            this.elements.scoreCircle.style.background = 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)';
        } else if (score >= 60) {
            this.elements.scoreLabel.textContent = 'Good Progress! 📈';
            this.elements.scoreCircle.style.background = 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)';
        } else {
            this.elements.scoreLabel.textContent = 'Needs Improvement 💪';
            this.elements.scoreCircle.style.background = 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)';
        }

        // Render strengths
        const strengths = analysis.strengths || [];
        this.elements.analysisItems.innerHTML = strengths.map(strength => `
            <div class="analysis-item">
                <strong>✅ ${strength}</strong>
            </div>
        `).join('');

        // Render improvements
        const improvements = analysis.improvements || [];
        this.elements.improvementsList.innerHTML = improvements.map(imp => `
            <div class="improvement-item">
                <span class="priority ${imp.priority || 'medium'}">${(imp.priority || 'medium').toUpperCase()}</span>
                <p>${imp.text}</p>
            </div>
        `).join('');
    },

    renderSkills(analysis) {
        const matched = analysis.matchedSkills || [];
        const missing = analysis.missingSkills || [];

        this.elements.matchedSkills.innerHTML = matched.length > 0
            ? matched.map(skill => `<span class="skill-tag matched">${skill}</span>`).join('')
            : '<p class="text-muted">No skills matched yet.</p>';

        this.elements.missingSkills.innerHTML = missing.length > 0
            ? missing.map(skill => `<span class="skill-tag missing">${skill}</span>`).join('')
            : '<p class="text-muted">Great! All key skills covered.</p>';
    },

    renderJobRecommendations() {
        const jobs = API.getJobRecommendations();
        this.elements.jobsGrid.innerHTML = jobs.map(job => `
            <div class="job-card">
                <h4>${job.title}</h4>
                <p class="job-company">${job.company} • ${job.location}</p>
                <div class="job-tags">
                    ${job.tags.map(tag => `<span class="job-tag">${tag}</span>`).join('')}
                </div>
                <p class="job-salary">${job.salary}</p>
                <button class="btn btn-primary">Apply Now</button>
            </div>
        `).join('');
    },

    async handleGenerateQuestions() {
        const context = this.elements.interviewContext.value.trim();

        if (!context) {
            this.showNotification('Please enter job context! ⚠️');
            return;
        }

        this.elements.generateQuestionsBtn.textContent = '🔄 Generating...';
        this.elements.generateQuestionsBtn.disabled = true;

        try {
            const questions = await API.generateInterviewQuestions(context);
            this.elements.questionsList.innerHTML = questions.map((q, i) => `
                <div class="question-item">
                    <strong>Q${i + 1}:</strong> ${q}
                </div>
            `).join('');

            this.showNotification('Questions generated! ✅');
        } catch (error) {
            console.error('Question generation failed:', error);
            this.showNotification('Generation failed. Please try again. ❌');
        } finally {
            this.elements.generateQuestionsBtn.textContent = '🤖 Generate Questions';
            this.elements.generateQuestionsBtn.disabled = false;
        }
    },

    handleExport() {
        const resume = this.elements.resumeText.value.trim();

        if (!resume) {
            this.showNotification('No resume to export! ⚠️');
            return;
        }

        const analysis = Storage.loadAnalysis();
        let exportContent = `RESUME\n${'='.repeat(50)}\n\n${resume}\n\n`;

        if (analysis) {
            exportContent += `\nANALYSIS\n${'='.repeat(50)}\n`;
            exportContent += `Score: ${analysis.score}/100\n\n`;
            exportContent += `Strengths:\n${analysis.strengths.map(s => `  • ${s}`).join('\n')}\n\n`;
            exportContent += `Areas for Improvement:\n${analysis.improvements.map(i => `  • [${i.priority}] ${i.text}`).join('\n')}\n`;
        }

        const filename = `resume-optimized-${new Date().toISOString().split('T')[0]}.txt`;
        API.exportToPDF(exportContent, filename);
        this.showNotification('Resume exported! 📥');
    },

    showUpgradeModal() {
        this.elements.upgradeModal.classList.add('active');
    },

    closeUpgradeModal() {
        this.elements.upgradeModal.classList.remove('active');
    },

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            color: white;
            padding: 15px 25px;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
};

// Global function for upgrade modal
window.showUpgradeModal = () => UI.showUpgradeModal();

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }

    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }

    .text-muted {
        color: var(--text-muted);
    }
`;
document.head.appendChild(style);

if (typeof module !== 'undefined' && module.exports) {
    module.exports = UI;
}
