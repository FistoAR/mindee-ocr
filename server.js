// server.js
require('dotenv').config();
const express = require('express');
const multer = require('multer');
const mindee = require('mindee');

const app = express();
const port = 3000;

// Configure Multer to store files in memory
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Init Mindee Client V2
const mindeeClient = new mindee.ClientV2({ apiKey: process.env.MINDEE_API_KEY });

// Serve static files
app.use(express.static('public'));

app.post('/scan', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // 1. Prepare the input source from the uploaded buffer
        const inputSource = new mindee.BufferInput({
            buffer: req.file.buffer,
            filename: req.file.originalname,
        });

        // 2. Set inference parameters
        const inferenceParams = {
            modelId: process.env.MINDEE_MODEL_ID,
            rag: false,
            rawText: false,
            polygon: false,
            confidence: false,
        };

        // 3. Send for processing
        console.log("Sending to Mindee...");
        const response = await mindeeClient.enqueueAndGetInference(
            inputSource,
            inferenceParams
        );

        // 4. Debug: Log the structure to understand it
        console.log("=== DEBUG: Response Structure ===");
        console.log("Response keys:", Object.keys(response));
        console.log("Inference keys:", Object.keys(response.inference));
        
        // Log the toString output (which works)
        const inferenceString = response.inference.toString();
        console.log("Inference toString():\n", inferenceString);

        // 5. Parse the toString() output to extract fields
        // Since toString() gives us the data, we'll parse it
        const data = parseInferenceString(inferenceString);

        console.log("Parsed Data:", data);

        // Send JSON back to frontend
        res.json({ success: true, data: data });

    } catch (error) {
        console.error("OCR Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Function to parse the toString() output
function parseInferenceString(str) {
    const data = {
        name: '',
        job_title: '',
        company: '',
        phone_number: '',
        email_address: '',
        website: '',
        address: ''
    };

    // Split into lines
    const lines = str.split('\n');
    
    // Find lines that match the pattern ":field_name: value"
    for (const line of lines) {
        const match = line.match(/^:(\w+):\s*(.*)$/);
        if (match) {
            const fieldName = match[1].trim();
            const fieldValue = match[2].trim();
            
            // Map to our data object
            if (data.hasOwnProperty(fieldName)) {
                data[fieldName] = fieldValue;
            }
        }
    }

    return data;
}

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});