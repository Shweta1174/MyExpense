const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const multer = require("multer");
const s3 = require("./config/s3");
const { PutObjectCommand } = require("@aws-sdk/client-s3");

const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const app = express();
const PORT = 5000;
const authMiddleware = require("./middleware/authMiddleware");
const {
    TextractClient,
    AnalyzeExpenseCommand
} = require("@aws-sdk/client-textract");
const textract = new TextractClient({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});

// Multer configuration
const upload = multer({
    storage: multer.memoryStorage()
});

// CORS
app.use(cors({
    origin: "http://127.0.0.1:5500"
}));

// JSON
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Cloud Expense Tracker API is running! 🚀");
});

// Database test
app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS result");

        res.json({
            message: "MySQL connection successful! 🎉",
            database: rows
        });

    } catch (error) {
        console.error("Database connection error:", error.message);

        res.status(500).json({
            message: "MySQL connection failed",
            error: error.message
        });
    }
});

// Receipt upload to AWS S3
app.post(
    "/api/upload-receipt",
    upload.single("receipt"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "No receipt file uploaded"
                });
            }

            const fileName =
                `receipts/${Date.now()}-${req.file.originalname}`;

            const command = new PutObjectCommand({
                Bucket: process.env.AWS_S3_BUCKET_NAME,
                Key: fileName,
                Body: req.file.buffer,
                ContentType: req.file.mimetype
            });

            await s3.send(command);

            res.json({
                message: "Receipt uploaded successfully! ☁️🎉",
                fileName: fileName
            });

        } catch (error) {
            console.error("Receipt upload error:", error);

            res.status(500).json({
                message: "Receipt upload failed",
                error: error.message
            });
        }
    }
);

// Securely generate a temporary receipt viewing URL
app.get("/api/receipts/view", async (req, res) => {
    try {
        const { fileName } = req.query;

        if (!fileName || !fileName.startsWith("receipts/")) {
            return res.status(400).json({
                message: "Invalid receipt file name"
            });
        }

        const command = new GetObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: fileName
        });

        const signedUrl = await getSignedUrl(s3, command, {
            expiresIn: 300
        });

        res.json({ url: signedUrl });

    } catch (error) {
        console.error("Receipt viewing error:", error.message);
        res.status(500).json({
            message: "Unable to generate receipt viewing link"
        });
    }
});

// Analyze a receipt using AWS Textract
app.post(
    "/api/receipts/analyze/:expenseId",
    authMiddleware,
    async (req, res) => {
        try {
            const expenseId = req.params.expenseId;
            const userId = req.user.user_id;

            // Verify the expense belongs to the logged-in user
            const [rows] = await db.query(
                `SELECT receipt_url
                 FROM expenses
                 WHERE expense_id = ? AND user_id = ?`,
                [expenseId, userId]
            );

            if (rows.length === 0 || !rows[0].receipt_url) {
                return res.status(404).json({
                    message: "Receipt not found"
                });
            }

            const receiptKey = rows[0].receipt_url;

            if (!receiptKey.startsWith("receipts/")) {
                return res.status(400).json({
                    message: "Invalid receipt file"
                });
            }

            // Ask AWS Textract to analyze the receipt in S3
            const command = new AnalyzeExpenseCommand({
                Document: {
                    S3Object: {
                        Bucket: process.env.AWS_S3_BUCKET_NAME,
                        Name: receiptKey
                    }
                }
            });

            const result = await textract.send(command);

            const summaryFields =
                result.ExpenseDocuments?.[0]?.SummaryFields || [];

            const getField = (type) => {
                const field = summaryFields.find(
                    item => item.Type?.Text === type
                );

                return field?.ValueDetection?.Text || null;
            };

            res.json({
                message: "Receipt analyzed successfully",
                merchant: getField("VENDOR_NAME"),
                date: getField("INVOICE_RECEIPT_DATE"),
                total: getField("TOTAL"),
                currency: getField("CURRENCY"),
                rawFields: summaryFields.map(field => ({
                    type: field.Type?.Text || null,
                    value: field.ValueDetection?.Text || null
                }))
            });

        } catch (error) {
            console.error("Receipt analysis error:", error);

            res.status(500).json({
                message: "Unable to analyze receipt",
                error: error.message
            });
        }
    }
);

//const authMiddleware = require("./middleware/authMiddleware");

// Securely view a receipt belonging to the logged-in user
app.get("/api/receipts/view/:expenseId", authMiddleware, async (req, res) => {
    try {
        const expenseId = req.params.expenseId;
        const userId = req.user.user_id;

        // Confirm this expense belongs to the logged-in user
        const [rows] = await db.query(
            `SELECT receipt_url
             FROM expenses
             WHERE expense_id = ? AND user_id = ?`,
            [expenseId, userId]
        );

        if (rows.length === 0 || !rows[0].receipt_url) {
            return res.status(404).json({
                message: "Receipt not found"
            });
        }

        const fileName = rows[0].receipt_url;

        if (!fileName.startsWith("receipts/")) {
            return res.status(400).json({
                message: "Invalid receipt file name"
            });
        }

        const command = new GetObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: fileName
        });

        const signedUrl = await getSignedUrl(s3, command, {
            expiresIn: 300
        });

        res.json({ url: signedUrl });

    } catch (error) {
        console.error("Receipt viewing error:", error.message);

        res.status(500).json({
            message: "Unable to generate receipt viewing link"
        });
    }
});

// Start server
// app.listen(PORT, () => {
//     console.log(`Server running at http://localhost:${PORT}`);
// });

// Start server
//const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});