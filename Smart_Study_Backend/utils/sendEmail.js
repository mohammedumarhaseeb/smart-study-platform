import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
    // Configured for Gmail SMTP
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_EMAIL || 'your_email@gmail.com',
            pass: process.env.SMTP_PASSWORD || 'your_app_password',
        },
    });

    const message = {
        from: `${process.env.FROM_NAME || 'Smart Study'} <${process.env.SMTP_EMAIL || 'noreply@smart.study'}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
    };

    const info = await transporter.sendMail(message);

    console.log('Message sent: %s', info.messageId);
};

export default sendEmail;
