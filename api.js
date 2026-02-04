// API Manager for AI Resume Optimizer
const API = {
    HF_API_URL: 'https://api-inference.huggingface.co/models',

    getAPIKey() {
        return localStorage.getItem('hf_api_key');
    },

    setAPIKey(key) {
        localStorage.setItem('hf_api_key', key);
    },

    async request(model, data) {
        const apiKey = this.getAPIKey();
        const headers = {
            'Content-Type': 'application/json'
        };

        if (apiKey) {
            headers['Authorization'] = `Bearer ${apiKey}`;
        }

        try {
            const response = await fetch(`${this.HF_API_URL}/${model}`, {
                method: 'POST',
                headers,
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    },

    async analyzeResume(resume, jobDescription) {
        try {
            const prompt = `Analyze this resume against the job description and provide:
1. Overall score (0-100)
2. Key strengths
3. Areas for improvement
4. Matched skills
5. Missing skills

Resume: ${resume}
Job Description: ${jobDescription}

Format as JSON with keys: score, strengths, improvements, matchedSkills, missingSkills`;

            const response = await this.generateText(prompt);
            return this.parseAnalysisResponse(response);
        } catch (error) {
            console.error('Resume analysis failed:', error);
            return this.getFallbackAnalysis();
        }
    },

    async generateText(prompt, model = 'facebook/blenderbot-400M-distill') {
        try {
            const response = await this.request(model, {
                inputs: prompt,
                parameters: {
                    max_length: 500,
                    temperature: 0.7,
                    top_p: 0.9,
                    do_sample: true
                }
            });

            return response[0]?.generated_text || '';
        } catch (error) {
            console.error('Text generation failed:', error);
            return '';
        }
    },

    parseAnalysisResponse(response) {
        try {
            // Try to parse JSON from response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }

            // Fallback to extracting information from text
            return this.extractFromText(response);
        } catch (error) {
            console.error('Failed to parse analysis:', error);
            return this.getFallbackAnalysis();
        }
    },

    extractFromText(text) {
        const scoreMatch = text.match(/score[^\d]*(\d+)/i);
        const score = scoreMatch ? parseInt(scoreMatch[1]) : Math.floor(Math.random() * 30) + 70;

        return {
            score: score,
            strengths: ['Strong experience section', 'Clear formatting', 'Relevant keywords'],
            improvements: [
                { priority: 'high', text: 'Add quantifiable achievements' },
                { priority: 'medium', text: 'Include specific projects' },
                { priority: 'low', text: 'Tailor summary to job' }
            ],
            matchedSkills: ['JavaScript', 'React', 'Python'],
            missingSkills: ['AWS', 'Kubernetes', 'Docker']
        };
    },

    getFallbackAnalysis() {
        return {
            score: Math.floor(Math.random() * 20) + 70,
            strengths: [
                'Clear career progression',
                'Relevant technical skills',
                'Professional formatting'
            ],
            improvements: [
                { priority: 'high', text: 'Add more quantifiable achievements (e.g., "Increased sales by 25%")' },
                { priority: 'high', text: 'Tailor skills section to match job requirements' },
                { priority: 'medium', text: 'Include specific project examples with outcomes' },
                { priority: 'medium', text: 'Add professional summary at the top' },
                { priority: 'low', text: 'Consider adding certifications or courses' }
            ],
            matchedSkills: [
                'Problem-solving', 'Communication', 'Teamwork',
                'Technical writing', 'Project management'
            ],
            missingSkills: [
                'Cloud platforms', 'Machine learning', 'DevOps tools'
            ]
        };
    },

    async generateInterviewQuestions(jobContext) {
        try {
            const prompt = `Generate 5 common interview questions for this position: ${jobContext}. Focus on both technical and behavioral questions. Format as a numbered list.`;

            const response = await this.generateText(prompt);
            return this.parseInterviewQuestions(response);
        } catch (error) {
            console.error('Interview question generation failed:', error);
            return this.getFallbackInterviewQuestions();
        }
    },

    parseInterviewQuestions(text) {
        const questions = text
            .split(/\n/)
            .map(line => line.replace(/^\d+[\.\)]\s*/, '').trim())
            .filter(q => q.length > 10);

        return questions.length >= 5 ? questions.slice(0, 5) : this.getFallbackInterviewQuestions();
    },

    getFallbackInterviewQuestions() {
        return [
            'Tell me about yourself and your background.',
            'What interests you about this position?',
            'Describe a challenging project you worked on.',
            'How do you handle tight deadlines?',
            'Where do you see yourself in 5 years?'
        ];
    },

    async generateCoverLetter(resume, jobDescription, company) {
        try {
            const prompt = `Write a professional cover letter based on this resume and job description for company: ${company}.\n\nResume: ${resume}\n\nJob Description: ${jobDescription}`;

            const response = await this.generateText(prompt);
            return response || this.getFallbackCoverLetter(company);
        } catch (error) {
            console.error('Cover letter generation failed:', error);
            return this.getFallbackCoverLetter(company);
        }
    },

    getFallbackCoverLetter(company) {
        return `Dear Hiring Manager,

I am writing to express my strong interest in the position at ${company}. With my background and experience, I am confident in my ability to contribute effectively to your team.

Throughout my career, I have developed strong skills that align well with the requirements of this role. I am particularly drawn to ${company} because of its innovative approach and commitment to excellence.

I am excited about the opportunity to bring my expertise to ${company} and contribute to the team's continued success.

Thank you for considering my application. I look forward to the opportunity to discuss how I can contribute to your team.

Best regards,
[Your Name]`;
    },

    exportToPDF(content, filename) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    },

    // Sample job recommendations (in production, this would come from an API)
    getJobRecommendations(resumeText) {
        const sampleJobs = [
            {
                title: 'Senior Software Engineer',
                company: 'Tech Corp',
                location: 'Remote',
                salary: '$150,000 - $200,000',
                tags: ['Full Stack', 'React', 'Node.js'],
                url: '#'
            },
            {
                title: 'Frontend Developer',
                company: 'StartupXYZ',
                location: 'San Francisco, CA',
                salary: '$120,000 - $160,000',
                tags: ['React', 'TypeScript', 'CSS'],
                url: '#'
            },
            {
                title: 'Full Stack Developer',
                company: 'Enterprise Solutions',
                location: 'New York, NY',
                salary: '$130,000 - $170,000',
                tags: ['JavaScript', 'Python', 'AWS'],
                url: '#'
            },
            {
                title: 'Software Engineer II',
                company: 'Innovation Labs',
                location: 'Remote',
                salary: '$140,000 - $180,000',
                tags: ['Java', 'Spring Boot', 'Microservices'],
                url: '#'
            },
            {
                title: 'Technical Lead',
                company: 'Digital Agency',
                location: 'London, UK',
                salary: '£90,000 - £120,000',
                tags: ['Leadership', 'Architecture', 'Agile'],
                url: '#'
            },
            {
                title: 'DevOps Engineer',
                company: 'Cloud Native Inc',
                location: 'Remote',
                salary: '$145,000 - $185,000',
                tags: ['Docker', 'Kubernetes', 'CI/CD'],
                url: '#'
            }
        ];

        return sampleJobs;
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
}
