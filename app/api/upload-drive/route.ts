import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { className, filename, base64Image } = body;

    const webhookUrl =
      process.env.NEXT_PUBLIC_GOOGLE_DRIVE_WEBHOOK_URL ||
      "https://script.google.com/macros/s/AKfycbyPjxm77IDjwlQ8o2CMklkyNVXJGixg0wHYTGghf_NR_Iv9RkBmrNqhtAhRkKm_kt7eQQ/exec";

    if (!webhookUrl) {
      return NextResponse.json(
        { success: false, message: "URL Webhook Google Drive belum dikonfigurasi di .env.local" },
        { status: 400 }
      );
    }

    const payload = JSON.stringify({
      className: (className || "Dataset_General").trim().replace(/\s+/g, "_"),
      filename: filename || `IMG_${Date.now()}.jpg`,
      base64Image,
    });

    // Kirim request ke Google Apps Script Web App dengan follow-redirect
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: payload,
      redirect: "follow",
    });

    const resText = await response.text();

    if (response.status === 401) {
      return NextResponse.json(
        {
          success: false,
          code: 401,
          message:
            "Google Apps Script menolak akses (401 Unauthorized). Pastikan pengaturan deployment 'Who has access' diubah ke 'Anyone' (Siapa saja) dan izin OAuth telah di-Allow.",
        },
        { status: 401 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          code: response.status,
          message: `Google Apps Script mengembalikan HTTP ${response.status}`,
          raw: resText.slice(0, 300),
        },
        { status: response.status }
      );
    }

    let parsedResult;
    try {
      parsedResult = JSON.parse(resText);
    } catch {
      parsedResult = { raw: resText };
    }

    return NextResponse.json({ success: true, data: parsedResult });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Gagal menghubungi Google Drive webhook" },
      { status: 500 }
    );
  }
}

