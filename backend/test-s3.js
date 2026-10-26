const { PutObjectCommand } = require("@aws-sdk/client-s3");
const s3 = require("./config/s3");

async function testS3() {
    try {
        const command = new PutObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: "test/myexpense-test.txt",
            Body: "MyExpense S3 connection test"
        });

        await s3.send(command);

        console.log("S3 UPLOAD SUCCESS! ☁️🎉");
        console.log("Test file uploaded successfully.");
    } catch (error) {
        console.log("S3 TEST RESULT:");
        console.log("Error name:", error.name);
        console.log("Status:", error.$metadata?.httpStatusCode);
        console.log("Message:", error.message);
    }
}

testS3();