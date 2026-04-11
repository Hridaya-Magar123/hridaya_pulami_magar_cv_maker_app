const { HfInference } = require("@huggingface/inference");
const pdfParse = require("pdf-parse");

const hf = new HfInference(process.env.HF_API_KEY);
const MODEL_NAME = "meta-llama/Meta-Llama-3-8B-Instruct";

async function askHuggingFace(prompt, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await hf.chatCompletion({
                model: MODEL_NAME,
                messages: [{ role: "user", content: prompt }],
                max_tokens: 500,
                temperature: 0.7,
            });

            if (response.choices && response.choices[0]?.message?.content) {
                return response.choices[0].message.content.trim();
            }
            throw new Error("Unexpected response format from Hugging Face");
        } catch (err) {
            if (attempt === maxRetries) throw err;
            const isRateLimitOrLoading = err.message?.includes("503") || err.message?.includes("loading") || err.message?.includes("429");
            const delay = isRateLimitOrLoading ? 10000 : Math.pow(2, attempt) * 1000;
            console.log(`HF API error, retrying in ${delay / 1000}s (attempt ${attempt}/${maxRetries})...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

// Helper to send error response
function handleAiError(err, res) {
    console.error("AI Error:", err.message);
    if (err.message?.includes("503") || err.message?.includes("loading")) {
        return res.status(503).json({ error: "AI model is warming up. Please try again in 10-20 seconds." });
    }
    if (err.message?.includes("429") || err.message?.includes("rate limit")) {
        return res.status(429).json({ error: "AI is temporarily busy. Please wait a moment and try again." });
    }
    return res.status(500).json({ error: "Failed to generate suggestion. Please try again." });
}

// POST /api/ai/suggest-summary
exports.suggestSummary = async (req, res) => {
    try {
        const { jobTitle, currentSummary, experiences } = req.body;

        if (!jobTitle) {
            return res.status(400).json({ error: "Job title is required to generate a summary." });
        }

        const experienceContext = experiences?.length
            ? `\nRelevant work experience:\n${experiences.map(e => `- ${e.title} at ${e.subtitle || "N/A"}: ${e.description || "N/A"}`).join("\n")}`
            : "";

        const prompt = `You are a professional CV/resume writer. Write a compelling professional summary (3-4 sentences, max 300 characters) for a CV.

Job Title: ${jobTitle}
${currentSummary ? `Current Summary (improve this): ${currentSummary}` : ""}${experienceContext}

Rules:
- Write in first person without using "I" at the start
- Be specific and action-oriented
- Highlight key strengths and value proposition
- Keep it concise and impactful
- Do NOT include any markdown formatting, quotation marks, or labels — just the plain summary text
- Output ONLY the summary, nothing else`;

        const suggestion = await askHuggingFace(prompt);
        res.json({ suggestion: suggestion.trim() });
    } catch (err) {
        handleAiError(err, res);
    }
};

// POST /api/ai/suggest-description
exports.suggestDescription = async (req, res) => {
    try {
        const { sectionType, title, subtitle, currentDescription, context } = req.body;

        if (!title) {
            return res.status(400).json({ error: "A title is required to generate a description." });
        }

        const typeLabel = sectionType === "experience" ? "work experience" : "project";

        const prompt = `You are a professional CV/resume writer. Write a compelling ${typeLabel} description for a CV entry.

${typeLabel === "work experience" ? "Job Title" : "Project Title"}: ${title}
${subtitle ? `${typeLabel === "work experience" ? "Company" : "Technologies"}: ${subtitle}` : ""}
${currentDescription ? `Current Description (improve this): ${currentDescription}` : ""}
${context ? `Additional context: ${context}` : ""}

Rules:
- Write 2-4 bullet points using action verbs
- Quantify achievements where possible (use realistic placeholder numbers if needed)
- Be specific about technologies, methods, or outcomes
- Each bullet should start with a strong action verb
- Format as plain bullet points with "• " prefix
- Do NOT include any markdown formatting, quotation marks, or labels
- Output ONLY the bullet points, nothing else`;

        const suggestion = await askHuggingFace(prompt);
        res.json({ suggestion: suggestion.trim() });
    } catch (err) {
        handleAiError(err, res);
    }
};

// POST /api/ai/suggest-skills
exports.suggestSkills = async (req, res) => {
    try {
        const { jobTitle, experiences, currentSkills } = req.body;

        if (!jobTitle) {
            return res.status(400).json({ error: "Job title is required to suggest skills." });
        }

        const currentSkillsList = currentSkills?.length
            ? `\nAlready listed skills (suggest different ones): ${currentSkills.join(", ")}`
            : "";

        const experienceContext = experiences?.length
            ? `\nWork experience:\n${experiences.map(e => `- ${e.title}: ${e.description || "N/A"}`).join("\n")}`
            : "";

        const prompt = `You are a professional CV/resume writer. Suggest 8-12 relevant professional skills for a CV.

Job Title: ${jobTitle}${experienceContext}${currentSkillsList}

Rules:
- Include a mix of technical and soft skills relevant to the role
- Each skill should be 1-3 words (e.g., "React.js", "Project Management", "Data Analysis")
- Return ONLY a JSON array of strings, nothing else
- Example format: ["Skill 1", "Skill 2", "Skill 3"]
- Do NOT duplicate any already listed skills
- Output ONLY the JSON array, no explanation`;

        const suggestion = await askHuggingFace(prompt);

        // Parse the JSON array from the response
        let skills;
        try {
            const jsonMatch = suggestion.match(/\[[\s\S]*\]/);
            skills = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
        } catch {
            skills = suggestion.split(",").map(s => s.replace(/["\[\]]/g, "").trim()).filter(Boolean);
        }

        res.json({ suggestions: skills });
    } catch (err) {
        handleAiError(err, res);
    }
};

// POST /api/ai/improve-section
exports.improveSection = async (req, res) => {
    try {
        const { sectionType, content, context } = req.body;

        if (!content) {
            return res.status(400).json({ error: "Content is required to improve." });
        }

        const prompt = `You are a professional CV/resume writer. Improve the following ${sectionType || "CV"} content to be more professional, impactful, and ATS-friendly.

Original content:
${content}

${context ? `Context: ${context}` : ""}

Rules:
- Make it more professional and impactful
- Use strong action verbs
- Keep a similar length but improve quality
- Do NOT include any markdown formatting, quotation marks, or labels — just the improved text
- Output ONLY the improved text, nothing else`;

        const suggestion = await askHuggingFace(prompt);
        res.json({ suggestion: suggestion.trim() });
    } catch (err) {
        handleAiError(err, res);
    }
};

// POST /api/ai/score-cv
exports.scoreCV = async (req, res) => {
    try {
        const { cvData } = req.body;

        if (!cvData) {
            return res.status(400).json({ error: "CV data is required for scoring." });
        }

        const cvSummary = [
            `Name: ${cvData.personalInfo?.fullName || "N/A"}`,
            `Job Title: ${cvData.personalInfo?.jobTitle || "N/A"}`,
            `Summary: ${cvData.personalInfo?.summary || "None"}`,
            `Email: ${cvData.personalInfo?.email || "N/A"}`,
            `Sections: ${(cvData.sections || []).filter(s => s.isVisible && s.items?.length > 0).map(s => `${s.title} (${s.items.length} items)`).join(", ") || "None"}`,
        ].join("\n");

        const prompt = `You are an expert HR recruiter and ATS specialist. Evaluate this CV thoroughly across 6 categories.

CV Overview:
${cvSummary}

Full CV Data:
${JSON.stringify(cvData, null, 2).substring(0, 3000)}

Evaluate each category on a scale of 0-100:
1. Content Quality - clarity, impact, and professionalism of written content
2. Structure & Format - logical organization, section ordering, consistency
3. Experience Depth - detail level, quantified achievements, relevance
4. Skills Alignment - relevance to job title, breadth, specificity
5. ATS Compatibility - keyword optimization, standard formatting, parsability
6. Overall Impact - first impression, uniqueness, persuasiveness

Return ONLY this exact JSON structure (no markdown, no explanation):
{"score":75,"categories":[{"name":"Content Quality","score":80},{"name":"Structure & Format","score":70},{"name":"Experience Depth","score":75},{"name":"Skills Alignment","score":70},{"name":"ATS Compatibility","score":80},{"name":"Overall Impact","score":75}],"strengths":["strength 1","strength 2","strength 3"],"improvements":["improvement 1","improvement 2","improvement 3"],"feedback":"Overall summary feedback here."}`;

        const responseText = await askHuggingFace(prompt);

        let result;
        try {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            result = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(responseText);
        } catch (e) {
            console.error("Failed to parse HF response:", responseText);
            const scoreMatch = responseText.match(/"score"\s*:\s*(\d+)/);
            const score = scoreMatch ? parseInt(scoreMatch[1]) : 50;
            result = {
                score,
                categories: [
                    { name: "Content Quality", score: score },
                    { name: "Structure & Format", score: score },
                    { name: "Experience Depth", score: score },
                    { name: "Skills Alignment", score: score },
                    { name: "ATS Compatibility", score: score },
                    { name: "Overall Impact", score: score },
                ],
                strengths: ["CV submitted for review"],
                improvements: ["Add more detail for a better evaluation"],
                feedback: "Received a score but couldn't parse detailed feedback."
            };
        }

        const finalScore = Math.max(0, Math.min(100, isNaN(result.score) ? 50 : result.score));

        // Ensure categories exist
        const defaultCategories = [
            "Content Quality", "Structure & Format", "Experience Depth",
            "Skills Alignment", "ATS Compatibility", "Overall Impact"
        ];
        const categories = Array.isArray(result.categories) && result.categories.length > 0
            ? result.categories.map(c => ({
                name: c.name || "Category",
                score: Math.max(0, Math.min(100, parseInt(c.score) || finalScore))
            }))
            : defaultCategories.map(name => ({ name, score: finalScore }));

        res.json({
            score: finalScore,
            categories,
            strengths: Array.isArray(result.strengths) ? result.strengths.slice(0, 5) : [],
            improvements: Array.isArray(result.improvements) ? result.improvements.slice(0, 5) : [],
            feedback: result.feedback || "Good effort. Keep refining your CV."
        });
    } catch (err) {
        handleAiError(err, res);
    }
};

// POST /api/ai/score-pdf
exports.scorePDF = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No PDF file uploaded." });
        }

        // Parse PDF
        const pdfData = await pdfParse(req.file.buffer);
        const cvText = pdfData.text;

        if (!cvText || cvText.trim().length === 0) {
            return res.status(400).json({ error: "Could not extract text from the PDF." });
        }

        const prompt = `You are an expert HR recruiter and ATS specialist. Evaluate this CV text extracted from a PDF thoroughly across 6 categories.

CV Text:
${cvText.substring(0, 3000)}

Evaluate each category on a scale of 0-100:
1. Content Quality - clarity, impact, and professionalism of written content
2. Structure & Format - logical organization, section ordering, consistency
3. Experience Depth - detail level, quantified achievements, relevance
4. Skills Alignment - relevance, breadth, and specificity of listed skills
5. ATS Compatibility - keyword optimization, standard formatting, parsability
6. Overall Impact - first impression, uniqueness, persuasiveness

Return ONLY this exact JSON structure (no markdown, no explanation):
{"score":75,"categories":[{"name":"Content Quality","score":80},{"name":"Structure & Format","score":70},{"name":"Experience Depth","score":75},{"name":"Skills Alignment","score":70},{"name":"ATS Compatibility","score":80},{"name":"Overall Impact","score":75}],"strengths":["strength 1","strength 2","strength 3"],"improvements":["improvement 1","improvement 2","improvement 3"],"feedback":"Overall summary feedback here."}`;

        const responseText = await askHuggingFace(prompt);

        let result;
        try {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            result = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(responseText);
        } catch (e) {
            console.error("Failed to parse HF response:", responseText);
            const scoreMatch = responseText.match(/"score"\s*:\s*(\d+)/);
            const score = scoreMatch ? parseInt(scoreMatch[1]) : 50;
            result = {
                score,
                categories: [
                    { name: "Content Quality", score: score },
                    { name: "Structure & Format", score: score },
                    { name: "Experience Depth", score: score },
                    { name: "Skills Alignment", score: score },
                    { name: "ATS Compatibility", score: score },
                    { name: "Overall Impact", score: score },
                ],
                strengths: ["CV submitted for review"],
                improvements: ["Add more detail for a better evaluation"],
                feedback: "Received a score but couldn't parse detailed feedback."
            };
        }

        const finalScore = Math.max(0, Math.min(100, isNaN(result.score) ? 50 : result.score));

        const defaultCategories = [
            "Content Quality", "Structure & Format", "Experience Depth",
            "Skills Alignment", "ATS Compatibility", "Overall Impact"
        ];
        const categories = Array.isArray(result.categories) && result.categories.length > 0
            ? result.categories.map(c => ({
                name: c.name || "Category",
                score: Math.max(0, Math.min(100, parseInt(c.score) || finalScore))
            }))
            : defaultCategories.map(name => ({ name, score: finalScore }));

        res.json({
            score: finalScore,
            categories,
            strengths: Array.isArray(result.strengths) ? result.strengths.slice(0, 5) : [],
            improvements: Array.isArray(result.improvements) ? result.improvements.slice(0, 5) : [],
            feedback: result.feedback || "Good effort. Keep refining your CV."
        });
    } catch (err) {
        console.error("PDF Parsing or AI Error:", err);
        handleAiError(err, res);
    }
};
