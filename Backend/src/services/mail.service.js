import nodemailer from "nodemailer";



const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // Start unencrypted, upgrade via STARTTLS
    auth: {
        user: process.env.GOOGLE_USER,
        pass: process.env.GOOGLE_PASSWORD,
    },
});

transporter.verify()
    .then(() => {
        console.log("Email transporter is ready to send emails")
    })
    .catch((err) => {
        console.error("Email transporter verification failed", err);
    })

export async function sendEmail({ to, subject, html, text }) {

    const mailOptions = {
        from: process.env.GOOGLE_USER,
        to,
        subject,
        html,
        text
    }

    try {
        const details = await transporter.sendMail(mailOptions);
        console.log("Email successfully transmitted:", details.messageId);
        return true;
    } catch (error) {
        console.error("CRITICAL: Email Transmission Failed");
        console.error("Reason:", error.message);

        if (error.message.includes("invalid_grant")) {
            console.error("HINT: Your Google Refresh Token has expired. Please update your .env file or use an App Password.");
        }

        return false;
    }
}
