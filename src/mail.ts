import * as nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.USER_EMAIL,
    pass: process.env.USER_EMAIL_PASSWORD
  }
});

const sendMail = (content:string, toEmail:string) => {
  const mailOptions = {
    from: "jiweodcn@gmail.com",
    to: toEmail,
    subject: "Change password",
    text: content
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error("Error sending email: ", error);
    } else {
      console.log("Email sent", info.response);
    }
  });
};

export default sendMail;
