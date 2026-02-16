

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setDocumentAnalysis, setLoading } from "@/app/actions";

const API_URL = import.meta.env.VITE_AI_API_BASE_URL;

export default function DocumentPreview1({
  file,
  previewUrl,
  activeTab,
  documentAnalysis,
  isLoadingTranslation,
}) {
  const dispatch = useDispatch();
  const [translatedText, setTranslatedText] = useState(
    documentAnalysis?.translatedResponse || ""
  );
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateMessage, setTranslateMessage] = useState("");

  useEffect(() => {
    if (activeTab === "translation" && !translatedText && file) {
      // by default translate to English
      // doTranslate("en");
    }
  }, [activeTab, file]);

  // 🔹 Corrected translation logic
  const doTranslate = async (lang = selectedLanguage) => {
    if (!file) {
      setTranslateMessage("No file selected for translation.");
      return;
    }

    setTranslateMessage("");
    setIsTranslating(true);

    try {
      // get text to translate
      const text = (
        documentAnalysis?.plainText ||
        documentAnalysis?.translatedResponse ||
        ""
      ).trim();

      if (!text) {
        setTranslateMessage("No extracted text found to translate.");
        setIsTranslating(false);
        return;
      }

      // 🔹 Build  URL with targetLang param (like in FileUpload)
      const url = `https://apps.istreams-erp.com:7790/api/Translate/translate?targetLang=${encodeURIComponent(
        lang
      )}`;

      // 🔹 Send POST with the text as body
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(text),
      });

      if (!resp.ok) {
        const errText = await resp.text();
        throw new Error(`Translation failed: ${errText}`);
      }

      const translated = await resp.text();

      setTranslatedText(translated);
      dispatch(
        setDocumentAnalysis({
          ...documentAnalysis,
          translatedResponse: translated,
        })
      );
    } catch (err) {
      console.error(err);
      setTranslateMessage("Translation failed");
    } finally {
      setIsTranslating(false);
    }
  };

  console.log("DocumentPreview render", {
    file,
    previewUrl,
    activeTab,
    documentAnalysis,
    translatedText,
  });

  if (!file || !previewUrl) {
    return (
      <div className="p-4 text-center text-gray-700 dark:text-slate-300">
        No file selected for preview. Please upload a file.
      </div>
    );
  }

  const mimeType = file.type;

  if (activeTab === "preview") {
    if (mimeType.startsWith("image/")) {
      return <ImagePreview previewUrl={previewUrl} />;
    }

    if (mimeType === "application/pdf") {
      return (
        <iframe
          src={previewUrl}
          className="w-full h-full min-h-[500px]"
          title="PDF Preview"
          onError={() => console.error("Failed to load PDF")}
        />
      );
    }

    return (
      <div className="p-4 text-center">
        <p className="text-gray-700 dark:text-slate-300 mb-2">
          Preview not supported for this file type ({mimeType}). Supported types:
          Images (JPEG, PNG), PDF.
        </p>
        <a
          href={previewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyan-600 dark:text-cyan-400 hover:underline"
        >
          Download File
        </a>
      </div>
    );
  }

  if (activeTab === "translation") {
    return (
      <div className="p-4 h-full overflow-auto bg-white dark:bg-slate-800">
        <div className="flex gap-2 justify-end items-center mb-4">
          <label className="text-gray-700 dark:text-slate-300">
            Translate to:{" "}
          </label>
          <Select
            value={selectedLanguage}
            onValueChange={(value) => setSelectedLanguage(value)}
          >
            <SelectTrigger className="w-28">
              <SelectValue placeholder="English" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="ta">Tamil</SelectItem>
                <SelectItem value="hi">Hindi</SelectItem>
                <SelectItem value="ar">Arabic</SelectItem>
                <SelectItem value="ml">Malayalam</SelectItem>
                <SelectItem value="de">German</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          <Button
            className="ml-2 px-4 py-2 bg-cyan-600 text-white rounded"
            onClick={() => doTranslate(selectedLanguage)}
            disabled={isTranslating}
          >
            {isTranslating ? (
              <span className="flex items-center gap-1">
                <Loader2 className="w-4 h-4 animate-spin" /> Translating...
              </span>
            ) : (
              "Translate"
            )}
          </Button>
        </div>
        {translateMessage && (
          <div className="flex justify-center text-md text-red-400 dark:text-red-400 p-4">
            {translateMessage}
          </div>
        )}

        {isLoadingTranslation ? (
          <div className="flex justify-center items-center h-32">
            <Loader2 className="w-8 h-8 text-cyan-500 dark:text-cyan-400 animate-spin" />
            <span className="ml-2">Translating document...</span>
          </div>
        ) : translatedText ? (
          <pre className="whitespace-pre-wrap font-sans">{translatedText}</pre>
        ) : (
          <div className="text-gray-500 dark:text-slate-400 italic text-center py-8">
            Translation will appear here when available
          </div>
        )}
      </div>
    );
  }

  return null;
}

const ImagePreview = ({ previewUrl }) => {
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [error, setError] = useState(null);

  const handleZoom = (e) => {
    e.preventDefault();
    const delta = e.deltaY * -0.01;
    setZoom(Math.min(Math.max(0.5, zoom + delta), 3));
  };

  const resetZoom = () => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div className="w-full h-full overflow-hidden relative" onWheel={handleZoom}>
      {error ? (
        <div className="p-4 text-center text-red-500">
          Failed to load image: {error}
        </div>
      ) : (
        <>
          <div className="absolute bottom-4 right-4 z-10 flex gap-2">
            <Button variant="outline" onClick={resetZoom}>
              Reset Zoom
            </Button>
            <div className="bg-white/80 px-3 py-1 rounded-md text-xs">
              Zoom: {Math.round(zoom * 100)}%
            </div>
          </div>
          <img
            src={previewUrl}
            alt="Preview"
            className="w-full h-full object-contain"
            style={{ transform: `scale(${zoom})` }}
            onError={() => setError("Unable to load image")}
          />
        </>
      )}
    </div>
  );
};
