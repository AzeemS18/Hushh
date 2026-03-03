// ===================== RESUME ANALYSIS & CREATOR =====================
const PREDEFINED_JDS = {
    sde1: "Software Engineer 1 (SDE-1): Strong knowledge of Data Structures and Algorithms (DSA). Proficiency in at least one programming language like Java, C++, or Python. Basic understanding of System Design, Databases (SQL), and Operating Systems. Ability to write clean, efficient, and well-documented code. Strong problem-solving skills.",
    frontend: "Frontend Developer: Proficiency in HTML5, CSS3, and JavaScript (ES6+). Strong experience with React.js or Vue.js. Understanding of responsive design, web performance optimization, and browser compatibility. Experience with modern frontend tools like Vite, Webpack, and CSS frameworks (Tailwind/Sass).",
    backend: "Backend Developer: Expertise in server-side languages like Node.js, Python (Django/FastAPI), or Java (Spring Boot). Strong understanding of RESTful API design, Database management (SQL & NoSQL), and caching (Redis). Experience with microservices, authentication (JWT/OAuth), and cloud services (AWS/GCP).",
    data: "Data Scientist / Analyst: Strong proficiency in Python and libraries like Pandas, NumPy, Scikit-Learn. Experience with SQL and Data Visualization tools (Tableau/PowerBI). Deep understanding of Statistics, Machine Learning algorithms, and data cleaning techniques.",
    fullstack: "Full Stack Developer: Competency in both Frontend (React/Vue) and Backend (Node/Python/Java) technologies. Experience with database design, API integration, and deploying applications. Understanding of the entire web development lifecycle."
};

function handleFileSelect(input) {
    const fileName = input.files[0] ? input.files[0].name : "Click or drag to upload resume PDF";
    const nameEl = document.getElementById('ra-file-name');
    if (nameEl) nameEl.textContent = fileName;
}

function handleJobSelect(select) {
    const customJdContainer = document.getElementById('ra-custom-jd-container');
    if (customJdContainer) customJdContainer.style.display = select.value === 'custom' ? 'block' : 'none';
}

async function extractTextFromPdf(file) {
    if (typeof pdfjsLib === 'undefined') {
        throw new Error('PDF.js library not loaded');
    }
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(" ");
        fullText += pageText + "\n";
    }
    return fullText;
}

async function analyzeResume() {
    const pdfInput = document.getElementById('ra-pdf-input');
    const jobSelect = document.getElementById('ra-job-select');
    const customJd = document.getElementById('ra-jd')?.value.trim();
    const results = document.getElementById('ra-results');
    const resultsCard = document.getElementById('ra-results-card');
    const placeholder = document.getElementById('ra-placeholder');

    if (!pdfInput || !pdfInput.files[0]) {
        alert('Please upload a resume PDF first.');
        return;
    }

    let selectedJdText = "";
    if (jobSelect.value === 'custom') {
        selectedJdText = customJd;
    } else if (jobSelect.value && PREDEFINED_JDS[jobSelect.value]) {
        selectedJdText = PREDEFINED_JDS[jobSelect.value];
    }

    if (!selectedJdText) {
        alert('Please select a target job or provide a custom description.');
        return;
    }

    if (placeholder) placeholder.style.display = 'none';
    if (resultsCard) resultsCard.style.display = 'block';
    if (results) {
        results.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-muted)">
        <div class="typing" style="justify-content:center"><span></span><span></span><span></span></div>
        <div id="ra-loading-status" style="margin-top:12px;font-size:0.875rem">Extracting text from PDF...</div></div>`;
    }

    try {
        const status = document.getElementById('ra-loading-status');
        const resumeText = await extractTextFromPdf(pdfInput.files[0]);

        if (status) status.textContent = "Analyzing resume compatibility with Ollama...";

        const prompt = `You are an expert HR and Technical Recruiter.
Analyze this resume (extracted from PDF) against the provided Job Description.

Resume Text:
${resumeText}

Job Description:
${selectedJdText}

Provide a detailed report:
1. Compatibility Score (0-100)
2. Matching Skills
3. Missing Skills / Gaps
4. 3-5 specific tips to improve the resume for this role
5. Final Verdict (Strong Match / Potential / Weak Match)

Be professional and constructive.`;

        await callOllama(prompt, (chunk, full) => {
            if (results) results.textContent = full;
        }, false, 0);

        ivAddMcpLog('analyze_resume', 'SUCCESS (PDF)');
    } catch (e) {
        console.error(e);
        if (results) {
            results.innerHTML = `<div style="color:var(--danger);padding:20px;text-align:center">
                <strong>⚠️ Error:</strong> ${e.message}<br>
                <small style="opacity:0.7">Make sure the PDF is readable and Ollama is running.</small>
            </div>`;
        }
    }
}

async function createResume() {
    const name = document.getElementById('rc-name').value.trim();
    const role = document.getElementById('rc-role').value.trim();
    const exp = document.getElementById('rc-experience').value.trim();
    const skills = document.getElementById('rc-skills').value.trim();
    const preview = document.getElementById('rc-preview');

    if (!name || !role) {
        alert('Name and Target Role are required.');
        return;
    }

    if (preview) {
        preview.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-muted)">
        <div class="typing" style="justify-content:center"><span></span><span></span><span></span></div>
        <div style="margin-top:12px;font-size:0.875rem;font-family:sans-serif">Generating resume content...</div></div>`;
    }

    const prompt = `Generate professional resume content for:
Name: ${name}
Target Role: ${role}
Experience/Projects: ${exp}
Skills: ${skills}

Structure the output as a professional resume with sections for Summary, Experience, Projects (if provided), and Skills.
Use a formal tone suitable for a top-tier tech company.
Ensure the content is impactful and uses action verbs.`;

    try {
        await callOllama(prompt, (chunk, full) => {
            if (preview) preview.textContent = full;
        });
        ivAddMcpLog('generate_resume', 'SUCCESS');
    } catch (e) {
        if (preview) preview.innerHTML = `<span style="color:var(--danger)">Error: ${e.message}</span>`;
    }
}

function copyResume() {
    const preview = document.getElementById('rc-preview');
    if (!preview) return;
    const content = preview.textContent;
    navigator.clipboard.writeText(content).then(() => {
        alert('Resume content copied to clipboard!');
    });
}
