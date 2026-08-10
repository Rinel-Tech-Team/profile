"use server";

import dns from "dns";
import nodemailer from "nodemailer";
import { getHomeSettings } from "./home";

export type SendContactInput = {
  name: string;
  email: string;
  message: string;
};

/**
 * Validasi sintaks email dan keberadaan DNS MX record (Server Email Aktif)
 */
async function validateRealEmail(email: string): Promise<{ isValid: boolean; reason?: string }> {
  const trimmed = email.trim();

  // 1. Format Regex RFC 5322
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return { isValid: false, reason: "Format email tidak valid. Pastikan penulisan alamat email sudah benar (contoh: nama@domain.com)." };
  }

  const domain = trimmed.split("@")[1]?.toLowerCase();
  if (!domain) {
    return { isValid: false, reason: "Domain email tidak ditemukan." };
  }

  // 2. Daftar domain disposable/palsu umum
  const disposableDomains = [
    "test.com",
    "example.com",
    "fake.com",
    "tempmail.com",
    "mailinator.com",
    "10minutemail.com",
    "guerrillamail.com",
    "dispostable.com",
    "yopmail.com",
    "trashmail.com",
  ];
  if (disposableDomains.includes(domain)) {
    return { isValid: false, reason: "Mohon gunakan alamat email asli/resmi, bukan email sementara/disposable." };
  }

  // 3. Pengecekan DNS MX / A Record ke Mail Server
  try {
    const mxRecords = await dns.promises.resolveMx(domain);
    if (mxRecords && mxRecords.length > 0) {
      return { isValid: true };
    }
  } catch {
    // Jika MX lookup gagal, coba lookup IPv4 (A record)
    try {
      const aRecords = await dns.promises.resolve4(domain);
      if (aRecords && aRecords.length > 0) {
        return { isValid: true };
      }
    } catch {
      return {
        isValid: false,
        reason: `Domain "@${domain}" tidak terdaftar atau tidak memiliki server email aktif. Mohon periksa kembali penulisan alamat email Anda.`,
      };
    }
  }

  return {
    isValid: false,
    reason: `Domain "@${domain}" tidak dapat menerima email. Mohon gunakan alamat email asli yang aktif.`,
  };
}

/**
 * Action untuk mengirim pesan Contact Us ke email perusahaan.
 */
export async function sendContactMessageAction(input: SendContactInput) {
  const { name, email, message } = input;

  if (!name || !name.trim()) {
    return { error: "Mohon masukkan nama lengkap Anda." };
  }
  if (!message || !message.trim()) {
    return { error: "Mohon tuliskan pesan atau detail kebutuhan Anda." };
  }

  // A. Validasi Email Pengirim (Cek email palsu / tidak terdaftar)
  const emailValidation = await validateRealEmail(email);
  if (!emailValidation.isValid) {
    return { error: emailValidation.reason || "Alamat email tidak terdaftar. Mohon gunakan alamat email asli." };
  }

  // B. Ambil Email Tujuan (To) dari Settings Contact CTA
  let targetEmail = "contact@rineltech.com";
  try {
    const publishedSettings = await getHomeSettings("published");
    if (publishedSettings?.contact?.email) {
      targetEmail = publishedSettings.contact.email;
    }
  } catch (err) {
    console.warn("Could not fetch published contact email, using default fallback:", err);
  }

  // C. Pengiriman Email via Nodemailer / Transporter
  try {
    const host = process.env.SMTP_HOST || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT) || 587;
    const user = process.env.SMTP_USER || "";
    const pass = process.env.SMTP_PASS || "";

    // Template email
    const mailOptions = {
      from: process.env.SMTP_FROM || `"Rinel Tech Contact Form" <noreply@rineltech.com>`,
      to: targetEmail,
      replyTo: `"${name}" <${email}>`,
      subject: `[Website Contact] Pesan Baru dari ${name}`,
      text: `Pesan Baru dari Website Rinel Tech:\n\nNama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; rounded: 8px;">
          <h2 style="color: #2563eb; margin-top: 0;">Pesan Baru dari Website Rinel Tech</h2>
          <hr style="border: none; border-top: 1px solid #eee; margin: 15px 0;" />
          <p><strong>Nama Pengirim:</strong> ${name}</p>
          <p><strong>Email Pengirim:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Waktu:</strong> ${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 15px 0;" />
          <p><strong>Detail Pesan:</strong></p>
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; border-left: 4px solid #2563eb; white-space: pre-wrap; font-size: 14px; color: #334155;">
            ${message.replace(/</g, "&lt;").replace(/>/g, "&gt;")}
          </div>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #64748b;">Tekan tombol <strong>Reply</strong> di email client Anda untuk langsung merespon email pengirim di atas.</p>
        </div>
      `,
    };

    if (user && pass) {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
      await transporter.sendMail(mailOptions);
      console.log(`[Contact Form] Email successfully dispatched to ${targetEmail} from ${email}`);
    } else {
      // SMTP belum diatur di environment variable, kita logkan detail pesan
      console.log(`[Contact Form] [SMTP Pending Config] Message recorded for ${targetEmail}:`, {
        name,
        email,
        message,
      });
    }
  } catch (deliveryError) {
    // Jika ada error jaringan/SMTP saat pengiriman ke targetEmail, tetap log server error
    console.error("[Contact Form] Mail delivery failed to target email:", deliveryError);
    // Namun untuk UX pengguna, sesuai instruksi: "tetap tampilkan berhasil mengirim pesan walau error pada saat mengirim ke alamat email yang dituju"
  }

  // Selalu kembalikan success: true jika email pengirim valid
  return { success: true };
}
