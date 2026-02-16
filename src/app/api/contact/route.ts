import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Gmail transport configuration
const createGmailTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER, // your gmail address
      pass: process.env.GMAIL_APP_PASSWORD, // your gmail app password
    },
  });
};

// Send contact email function
async function sendContactEmail(formData: any) {
  const transporter = createGmailTransporter();

  const mailOptions: any = {
    from: {
      name: "Atria Contact Form",
      address: process.env.GMAIL_USER,
    },
    to: process.env.COMPANY_EMAIL || process.env.GMAIL_USER,
    subject: `Pesan Baru dari Contact Form - ${formData.name}`,
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8f9fa;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 300;">Pesan Baru dari Website</h1>
        </div>
        
        <div style="padding: 30px; background-color: white; margin: 0;">
          <div style="background-color: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 25px; border-left: 4px solid #667eea;">
            <h2 style="color: #333; margin: 0 0 20px 0; font-size: 20px;">Detail Kontak</h2>
            <div style="margin-bottom: 15px;">
              <strong style="color: #555; display: inline-block; width: 140px;">Nama:</strong>
              <span style="color: #333;">${formData.name}</span>
            </div>
            <div style="margin-bottom: 15px;">
              <strong style="color: #555; display: inline-block; width: 140px;">Email:</strong>
              <span style="color: #333;">${formData.email}</span>
            </div>
            <div style="margin-bottom: 15px;">
              <strong style="color: #555; display: inline-block; width: 140px;">Nomor Telepon:</strong>
              <span style="color: #333;">${
                formData.phone || "Tidak disediakan"
              }</span>
            </div>
          </div>
          
          <div style="background-color: #fff; padding: 25px; border-radius: 8px; border: 1px solid #e9ecef;">
            <h3 style="color: #333; margin: 0 0 15px 0; font-size: 18px;">Pesan:</h3>
            <div style="line-height: 1.6; color: #555; background-color: #f8f9fa; padding: 20px; border-radius: 6px; font-size: 15px;">
              ${formData.message.replace(/\n/g, "<br>")}
            </div>
          </div>
        </div>
        
        <div style="background-color: #6c757d; padding: 20px; text-align: center;">
          <p style="margin: 0; color: #fff; font-size: 12px;">
            📅 Dikirim pada: ${new Date().toLocaleString("id-ID", {
              timeZone: "Asia/Jakarta",
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })} WIB
          </p>
          <p style="margin: 5px 0 0 0; color: #adb5bd; font-size: 11px;">
            Pesan ini dikirim otomatis dari contact form website
          </p>
        </div>
      </div>
    `,
    text: `
      PESAN BARU DARI CONTACT FORM WEBSITE
      
      Detail Kontak:
      Nama: ${formData.name}
      Email: ${formData.email}
      Nomor Telepon: ${formData.phone || "Tidak disediakan"}
      
      Pesan:
      ${formData.message}
      
      ---
      Dikirim pada: ${new Date().toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
      })} WIB
      Pesan ini dikirim otomatis dari contact form website.
    `,
    // Set reply-to as the sender's email
    replyTo: {
      name: formData.name,
      address: formData.email,
    },
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, error: error };
  }
}

// POST handler for contact form
export async function POST(request: Request) {
  try {
    // Check if required environment variables are set
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      console.error("Missing Gmail configuration in environment variables");
      return NextResponse.json(
        {
          success: false,
          error: "Konfigurasi email server tidak lengkap.",
        },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { name, email, phone, message } = body;

    // Basic validation
    if (!name || !email || !message) {
      return NextResponse.json(
        {
          success: false,
          error: "Nama, email, dan pesan harus diisi.",
        },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: "Format email tidak valid.",
        },
        { status: 400 }
      );
    }

    // Name validation (minimum 2 characters)
    if (name.trim().length < 2) {
      return NextResponse.json(
        {
          success: false,
          error: "Nama harus memiliki minimal 2 karakter.",
        },
        { status: 400 }
      );
    }

    // Message validation (minimum 10 characters)
    if (message.trim().length < 10) {
      return NextResponse.json(
        {
          success: false,
          error: "Pesan harus memiliki minimal 10 karakter.",
        },
        { status: 400 }
      );
    }

    // Sanitize and prepare data
    const contactData = {
      name: name.toString().trim(),
      email: email.toString().trim().toLowerCase(),
      phone: phone ? phone.toString().trim() : "",
      message: message.toString().trim(),
    };

    // Send email
    const result = await sendContactEmail(contactData);

    if (result.success) {
      return NextResponse.json({
        success: true,
        message:
          "Pesan Anda telah berhasil dikirim! Kami akan segera menghubungi Anda dalam 1x24 jam.",
      });
    } else {
      // Log the actual error for debugging but don't expose it to the client
      console.error("Email sending failed:", result.error);
      return NextResponse.json(
        {
          success: false,
          error:
            "Gagal mengirim pesan. Silakan periksa koneksi internet Anda dan coba lagi.",
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          "Terjadi kesalahan pada server. Silakan coba lagi dalam beberapa saat.",
      },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    {
      success: false,
      error: "Method not allowed. Please use POST method.",
    },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    {
      success: false,
      error: "Method not allowed. Please use POST method.",
    },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    {
      success: false,
      error: "Method not allowed. Please use POST method.",
    },
    { status: 405 }
  );
}
