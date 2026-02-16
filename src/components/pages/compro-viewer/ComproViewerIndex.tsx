"use client";

import { useState } from "react";

export default function ComproViewerIndex({ translations }: any) {
  const [lang, setLang] = useState<"id" | "en">("id");
  const pdfFile = lang === "id" ? "/docs/doc_id.pdf" : "/docs/doc_en.pdf";

  return (
    <div className="w-full max-w-5xl mx-auto mt-6 px-4">
      {/* Tombol Language */}
      <div className="flex flex-wrap gap-3 mb-4 justify-center">
        <button
          onClick={() => setLang("id")}
          className={`px-4 py-2 rounded text-sm transition ${
            lang === "id"
              ? "bg-black text-white"
              : "bg-gray-300 text-gray-700 hover:bg-gray-400"
          }`}
        >
          {translations.indonesia}
        </button>
        <button
          onClick={() => setLang("en")}
          className={`px-4 py-2 rounded text-sm transition ${
            lang === "en"
              ? "bg-black text-white"
              : "bg-gray-300 text-gray-700 hover:bg-gray-400"
          }`}
        >
          {translations.english}
        </button>
      </div>

      {/* PDF Viewer */}
      <div className="shadow-lg border rounded-lg overflow-hidden">
        <iframe
          src={pdfFile}
          className="w-full h-[80vh]"
          title="Company Profile"
          style={{ border: "none" }}
        />
      </div>
    </div>
  );
}
