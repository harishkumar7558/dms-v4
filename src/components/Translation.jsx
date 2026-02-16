import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "./ui/button"; // same button you’re using
import { Select,SelectContent, SelectGroup, SelectItem, SelectTrigger,SelectValue,} from "@/components/ui/select";

export default function Translation() {
  const [inputText, setInputText] = useState("");
  const [targetLang, setTargetLang] = useState("ar");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState("");

  const handleTranslate = async () => {
    setError("");
    setTranslatedText("");

    if (!inputText.trim()) {
      setError("Please enter some text!");
      return;
    }

    if (!targetLang.trim()) {
      setError("Please choose a target language!");
      return;
    }

    setIsTranslating(true);

    try {
      const url = `https://apps.istreams-erp.com:7790/api/Translate/translate?text=${encodeURIComponent(
        inputText
      )}&targetLang=${targetLang}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      // API returns plain text
      const translated = await response.text();
      setTranslatedText(translated);
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="p-4 max-w-xl mx-auto space-y-4">
      <h2 className="text-xl font-semibold">Translate Text</h2>

      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
        Text to Translate:
      </label>
      <textarea
        className="w-full p-2 border rounded text-sm dark:bg-slate-800 dark:text-slate-100"
        rows={3}
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />

      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
        Target Language:
      </label>
      <div className="flex gap-2 items-center">
        <Select value={targetLang} onValueChange={(v) => setTargetLang(v)}>
          <SelectTrigger className="w-28">
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="ar">Arabic</SelectItem>
              <SelectItem value="hi">Hindi</SelectItem>
              <SelectItem value="ta">Tamil</SelectItem>
              <SelectItem value="ml">Malayalam</SelectItem>
              <SelectItem value="fr">French</SelectItem>
              <SelectItem value="es">Spanish</SelectItem>
              <SelectItem value="de">German</SelectItem>
              <SelectItem value="en">English</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <Button
          className="ml-2 px-4 py-2 bg-cyan-600 text-white rounded"
          onClick={handleTranslate}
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

      {error && (
        <div className="text-red-500 text-sm mt-2">{error}</div>
      )}

      <div className="mt-4 p-3 border rounded bg-gray-50 dark:bg-slate-700 dark:text-slate-100 whitespace-pre-wrap min-h-[80px]">
        {isTranslating
          ? "Translating..."
          : translatedText
          ? translatedText
          : "Translation will appear here."}
      </div>
    </div>
  );
}
