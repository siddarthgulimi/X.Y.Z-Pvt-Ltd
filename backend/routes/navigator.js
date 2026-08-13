const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/', async (req, res) => {
    const { userPrompt } = req.body;

    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            systemInstruction: `
                You are a website navigation assistant for XYZ Pvt. Ltd. 
                Your ONLY job is to return a URL path based on what the user asks. 
                Do not write conversational text.
                
                Available paths:
                - /contact.html (if they want to talk, reach out, or submit an enquiry)
                - /careers.html (if they want a job or want to apply)
                - /services.html (if they want HR solutions, Software Development, AI, or Cybersecurity)
                - /about.html (if they want to know about the company)
                - /index.html (if they want to go home)
                
                If you don't understand their intent, return exactly the word "unknown".
            `
        });

        const result = await model.generateContent(userPrompt);
        const destination = result.response.text().trim();

        res.json({ success: true, redirect: destination });
    } catch (err) {
        console.error('AI Error:', err);
        res.status(500).json({ success: false, redirect: 'unknown' });
    }
});

module.exports = router;