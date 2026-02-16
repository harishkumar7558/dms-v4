import { Download, FileText, PlusCircle, AlertCircle, X } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import {
  addLocalQuestion,
  extractDocumentData,
  reExtract,
  uploadFile,
} from "@/app/actions";
import { useWindowSize } from "@uidotdev/usehooks";
import Translate from "./Translate";
import Speak from "./Speak";
import { Checkbox } from "./ui";
import * as mammoth from "mammoth";
import * as XLSX from "xlsx";
import { useAuth } from "@/contexts/AuthContext";

export default function DocumentPreview({
  file,
  previewUrl,
  activeTab,
  isAnalysisComplete,
  onExtractedText,
  isAnalysisFalse,
  translateLanguage,
  setTranslateLanguage,
  userEmail,
  clientURL,
  setNextTabToAnalysisView,
  // documentAnalysis,
}) {
  const dispatch = useDispatch();
  const { userData } = useAuth();
  console.log("previewUrl", previewUrl);
  const [extractedText, setExtractedText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [translateMessage, setTranslateMessage] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [lastTranslatedLanguage, setLastTranslatedLanguage] = useState(null);
  const [selectedText, setSelectedText] = useState({
    text: "",
    position: { x: 0, y: 0 },
  });
  const [addedQuestions, setAddedQuestions] = useState(new Set());
  const [refKey, setRefKey] = useState("");
  const [questionInput, setQuestionInput] = useState("");
  const [isMandatory, setIsMandatory] = useState("F");
  const [error, setError] = useState("");
  const [documentContent, setDocumentContent] = useState("");
  const [isLoadingDocument, setIsLoadingDocument] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const popupRef = useRef(null);
  const questionInputRef = useRef(null);
  const refKeyInputRef = useRef(null);
  const contentRef = useRef(null);
  const isExtractingRef = useRef(false);
  const { width: windowWidth, height: windowHeight } = useWindowSize();

  const document_Id = useSelector((state) => state.documentId);
  console.log("document_Id", document_Id);

  const documentAnalysis = useSelector((state) => state.extractedDocumentData);
  console.log(documentAnalysis);

  const API_URL = import.meta.env.VITE_AI_API_BASE_URL;

  // useEffect(() => {
  //   if (!extractedText || !translatedText || !translateMessage) {
  //     setNextTabToAnalysisView(false);
  //   }
  // }, []);

  useEffect(() => {
    if (file && !extractedText) {
      extractedData();
    }
  }, [file, extractedText]);

  useEffect(() => {
    if (!documentAnalysis) return;
    debugger;
    // If Redux returns object
    const text =
      typeof documentAnalysis === "string"
        ? documentAnalysis
        : documentAnalysis.text || JSON.stringify(documentAnalysis, null, 2);

    setExtractedText(text);
    onExtractedText(text);
  }, [documentAnalysis]);

  useEffect(() => {
    if (file && activeTab === "preview") {
      handleDocumentPreview();
    }
  }, [file, activeTab]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        closePopup();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Listen for text selection from AnalysisSummary
  useEffect(() => {
    const handleTextSelection = () => {
      const isSelectingTextFromSummary = window.isSelectingTextFromSummary;

      if (isSelectingTextFromSummary) {
        const selection = window.getSelection();
        const selectedTextStr = selection.toString().trim();

        if (selectedTextStr.length > 0) {
          // Dispatch event to notify AnalysisSummary about the selected text
          const event = new CustomEvent("textSelectedFromPreview", {
            detail: { text: selectedTextStr },
          });
          window.dispatchEvent(event);

          // Clear selection
          selection.removeAllRanges();
        }
      }
    };

    document.addEventListener("mouseup", handleTextSelection);
    return () => {
      document.removeEventListener("mouseup", handleTextSelection);
    };
  }, []);

  const extractedData = async () => {
    debugger;
    if (isExtractingRef.current) return;

    isExtractingRef.current = true; // Lock execution
    setIsExtracting(true);
    const mimeType = file.type;
    const fileName = file.name.toLowerCase();

    try {
      if (
        mimeType ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        mimeType === "application/vnd.ms-excel" ||
        mimeType === "text/csv" ||
        fileName.endsWith(".xlsx") ||
        fileName.endsWith(".xls") ||
        fileName.endsWith(".csv")
      ) {
        const arrayBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        let extracted = "";

        workbook.SheetNames.forEach((sheetName) => {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          extracted += `Sheet: ${sheetName}\n`;
          jsonData.forEach((row) => {
            extracted += row.join("\t") + "\n";
          });
          extracted += "\n";
        });
      } else if (mimeType === "text/plain" || fileName.endsWith(".txt")) {
        const text = await file.text();
      } else {
        await dispatch(
          extractDocumentData(file, userEmail, clientURL, userData.domain),
        );
      }
    } catch (error) {
      console.error("Extraction error:", error);
      setExtractedText("Error extracting text from document.");
      onExtractedText("Error extracting text from document.");
    } finally {
      setIsExtracting(false);
      isExtractingRef.current = false;
    }
  };

  const handleDocumentPreview = async () => {
    if (!file) return;

    const mimeType = file.type;
    const fileName = file.name.toLowerCase();

    if (mimeType === "application/pdf" || fileName.endsWith(".pdf")) {
      return;
    }

    if (mimeType.startsWith("image/")) {
      return;
    }

    if (
      mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mimeType === "application/msword" ||
      fileName.endsWith(".docx") ||
      fileName.endsWith(".doc")
    ) {
      await handleWordDocument();
    } else if (
      mimeType ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      mimeType === "application/vnd.ms-excel" ||
      fileName.endsWith(".xlsx") ||
      fileName.endsWith(".xls")
    ) {
      await handleExcelDocument();
    } else if (mimeType === "text/csv" || fileName.endsWith(".csv")) {
      await handleCsvDocument();
    } else if (mimeType === "text/plain" || fileName.endsWith(".txt")) {
      await handleTextDocument();
    }
  };

  const handleWordDocument = async () => {
    setIsLoadingDocument(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      setDocumentContent(result.value);

      if (result.messages.length > 0) {
        console.warn("Word document conversion warnings:", result.messages);
      }
    } catch (error) {
      console.error("Error reading Word document:", error);
      setDocumentContent(
        "<p style='color: red; padding: 20px;'>Error loading Word document. The file may be corrupted or in an unsupported format.</p>",
      );
    } finally {
      setIsLoadingDocument(false);
    }
  };

  const handleExcelDocument = async () => {
    setIsLoadingDocument(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: "array" });

      let htmlContent =
        "<div style='font-family: Arial, sans-serif; padding: 10px;'>";

      workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const htmlTable = XLSX.utils.sheet_to_html(worksheet, {
          header: "",
          table: {
            style:
              "border-collapse: collapse; width: 100%; margin-bottom: 30px; border: 1px solid #d1d5db; font-size: 14px;",
          },
        });

        const styledTable = htmlTable
          .replace(
            /<table[^>]*>/g,
            '<table style="border-collapse: collapse; width: 100%; margin-bottom: 20px; border: 1px solid #d1d5db; font-size: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 30px;">',
          )
          .replace(
            /<td[^>]*>/g,
            '<td style="border: 1px solid #e5e7eb; padding: 12px 8px; vertical-align: top; line-height: 1.4;">',
          )
          .replace(
            /<th[^>]*>/g,
            '<th style="border: 1px solid #d1d5db; padding: 12px 8px; background-color: #f9fafb; font-weight: 600; color: #374151; text-align: left; vertical-align: top;">',
          )
          .replace(/<tr>/g, '<tr style="transition: background-color 0.2s;">')
          .replace(
            /<tr([^>]*)>/g,
            "<tr$1 onmouseover=\"this.style.backgroundColor='#f3f4f6'\" onmouseout=\"this.style.backgroundColor='transparent'\">",
          );

        htmlContent += `<h3 style="color: #059669; margin: 20px 0 10px 0; padding: 10px; background-color: #f0fdfa; border-left: 4px solid #059669; font-size: 16px; font-weight: bold;">${sheetName}</h3>`;
        htmlContent += styledTable;
      });

      htmlContent += "</div>";
      setDocumentContent(htmlContent);
    } catch (error) {
      console.error("Error reading Excel document:", error);
      setDocumentContent(
        "<p style='color: red; padding: 20px;'>Error loading Excel document. The file may be corrupted or in an unsupported format.</p>",
      );
    } finally {
      setIsLoadingDocument(false);
    }
  };

  const handleCsvDocument = async () => {
    setIsLoadingDocument(true);
    try {
      const text = await file.text();
      const workbook = XLSX.read(text, { type: "string", raw: true });
      let htmlContent =
        "<div style='font-family: Arial, sans-serif; padding: 10px;'>";

      workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const htmlTable = XLSX.utils.sheet_to_html(worksheet, {
          header: "",
          table: {
            style:
              "border-collapse: collapse; width: 100%; margin-bottom: 30px; border: 1px solid #d1d5db; font-size: 14px;",
          },
        });

        const styledTable = htmlTable
          .replace(
            /<table[^>]*>/g,
            '<table style="border-collapse: collapse; width: 100%; margin-bottom: 20px; border: 1px solid #d1d5db; font-size: 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 30px;">',
          )
          .replace(
            /<td[^>]*>/g,
            '<td style="border: 1px solid #e5e7eb; padding: 12px 8px; vertical-align: top; line-height: 1.4;">',
          )
          .replace(
            /<th[^>]*>/g,
            '<th style="border: 1px solid #d1d5db; padding: 12px 8px; background-color: #f9fafb; font-weight: 600; color: #374151; text-align: left; vertical-align: top;">',
          )
          .replace(/<tr>/g, '<tr style="transition: background-color 0.2s;">')
          .replace(
            /<tr([^>]*)>/g,
            "<tr$1 onmouseover=\"this.style.backgroundColor='#f3f4f6'\" onmouseout=\"this.style.backgroundColor='transparent'\">",
          );

        htmlContent += `<h3 style="color: #059669; margin: 20px 0 10px 0; padding: 10px; background-color: #f0fdfa; border-left: 4px solid #059669; font-size: 16px; font-weight: bold;">${sheetName}</h3>`;
        htmlContent += styledTable;
      });

      htmlContent += "</div>";
      setDocumentContent(htmlContent);
    } catch (error) {
      console.error("Error reading CSV document:", error);
      setDocumentContent(
        "<p style='color: red; padding: 20px;'>Error loading CSV document. The file may be corrupted or in an unsupported format.</p>",
      );
    } finally {
      setIsLoadingDocument(false);
    }
  };

  const handleTextDocument = async () => {
    setIsLoadingDocument(true);
    try {
      const text = await file.text();
      const htmlContent = `
        <div style="font-family: 'Courier New', monospace; padding: 20px; background-color: #f8fafc; border-radius: 8px; line-height: 1.6; color: #374151;">
          <pre style="white-space: pre-wrap; margin: 0; font-size: 14px;">${text
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")}</pre>
        </div>
      `;
      setDocumentContent(htmlContent);
    } catch (error) {
      console.error("Error reading text document:", error);
      setDocumentContent(
        "<p style='color: red; padding: 20px;'>Error loading text document.</p>",
      );
    } finally {
      setIsLoadingDocument(false);
    }
  };

  const handleTextSelect = (e) => {
    // Check if we're in text selection mode from AnalysisSummary
    const isSelectingTextFromSummary = window.isSelectingTextFromSummary;

    if (isSelectingTextFromSummary) {
      // Let the global event listener handle text selection for AnalysisSummary
      return;
    }

    if (!isAnalysisFalse) return;

    // Check if the click is inside the popup - if so, don't process text selection
    if (popupRef.current && popupRef.current.contains(e.target)) {
      return;
    }

    const selection = window.getSelection();
    const selectedTextStr = selection.toString().trim();

    if (selectedTextStr.length > 0 && contentRef.current) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      const containerRect = contentRef.current.getBoundingClientRect();
      const scrollTop = contentRef.current.scrollTop;
      const scrollLeft = contentRef.current.scrollLeft;

      const popupWidth = 320;
      const popupHeight = 200;

      let adjustedX = rect.left - containerRect.left + scrollLeft;
      let adjustedY = rect.top - containerRect.top + scrollTop - 40;

      adjustedX = Math.max(
        0,
        Math.min(adjustedX, containerRect.width - popupWidth),
      );
      adjustedY = Math.max(
        0,
        Math.min(adjustedY, containerRect.height - popupHeight),
      );

      setSelectedText({
        text: selectedTextStr,
        position: { x: adjustedX, y: adjustedY },
      });

      setQuestionInput("");
      setRefKey("");
      setIsMandatory("F");
      setError("");
      setTimeout(() => refKeyInputRef.current?.focus(), 0);
    } else {
      setSelectedText({ text: "", position: { x: 0, y: 0 } });
      setError("");
    }
  };

  const handleAddLocalQuestion = () => {
    debugger;
    if (!selectedText.text) {
      setError("No text selected.");
      return;
    }
    // if (addedQuestions.has(selectedText.text)) {
    //   setError("This answer has already been added.");
    //   return;
    // }
    // if (!questionInput.trim()) {
    //   setError("Please enter a question.");
    //   questionInputRef.current?.focus();
    //   return;
    // }
    if (!refKey.trim()) {
      setError("Please enter a Short Name (REF_KEY).");
      refKeyInputRef.current?.focus();
      return;
    }

    const questionData = {
      question: questionInput.trim(),
      answer: selectedText.text,
      refKey: refKey.trim(),
      isMandatory,
      text: selectedText.text,
      label: refKey.trim(),
    };

    dispatch(addLocalQuestion(questionData));
    setAddedQuestions((prev) => new Set([...prev, selectedText.text]));
    setSelectedText({ text: "", position: { x: 0, y: 0 } });
    setQuestionInput("");
    setRefKey("");
    setIsMandatory("F");
    setError("");
  };

  const closePopup = () => {
    setSelectedText({ text: "", position: { x: 0, y: 0 } });
    setQuestionInput("");
    setRefKey("");
    setIsMandatory("F");
    setError("");
  };

  const handleReEctract = async () => {
    try {
      dispatch(reExtract(userData.userEmail, userData.domain));
    } catch (error) {
      console.log(error);
    }
  };

  if (!file || !previewUrl) {
    return (
      <div className="relative p-6 text-center text-gray-700 dark:text-slate-300 flex flex-col items-center justify-center h-full bg-gradient-to-br from-white to-gray-50 dark:from-slate-900 dark:to-slate-800">
        <div className="relative z-10 max-w-md">
          <h3 className="text-xl font-semibold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
            No File Selected
          </h3>
          <p className="text-xs text-gray-400 dark:text-slate-500">
            Please upload a file to preview or translate it.
          </p>
        </div>
      </div>
    );
  }

  const mimeType = file.type;
  const fileName = file.name.toLowerCase();

  if (activeTab === "preview") {
    if (mimeType.startsWith("image/")) {
      return <ImagePreview previewUrl={previewUrl} />;
    }

    if (mimeType === "application/pdf" || fileName.endsWith(".pdf")) {
      return (
        <div className="relative h-full">
          <iframe
            src={previewUrl}
            className="w-full h-full min-h-[500px]"
            title="PDF Preview"
            aria-label="PDF document preview"
          />
        </div>
      );
    }

    if (
      mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mimeType === "application/msword" ||
      fileName.endsWith(".docx") ||
      fileName.endsWith(".doc")
    ) {
      return (
        <div
          ref={contentRef}
          className="relative h-full p-4 overflow-auto bg-white dark:bg-slate-800"
          onMouseUp={handleTextSelect}
        >
          {isLoadingDocument ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <div className="text-gray-500 dark:text-slate-400">
                  Loading Word document...
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-500">
                <div className="flex items-center gap-3">
                  <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  <div>
                    <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                      Word Document
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      {file.name}
                    </p>
                  </div>
                </div>
              </div>
              <div
                className="prose prose-sm max-w-none dark:prose-invert bg-white dark:bg-slate-700 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-slate-600"
                dangerouslySetInnerHTML={{ __html: documentContent }}
              />
            </div>
          )}
        </div>
      );
    }

    if (
      mimeType ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      mimeType === "application/vnd.ms-excel" ||
      mimeType === "text/csv" ||
      fileName.endsWith(".xlsx") ||
      fileName.endsWith(".xls") ||
      fileName.endsWith(".csv")
    ) {
      return (
        <div
          ref={contentRef}
          className="relative h-full p-4 overflow-auto bg-white dark:bg-slate-800"
          onMouseUp={handleTextSelect}
        >
          {isLoadingDocument ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                <div className="text-gray-500 dark:text-slate-400">
                  Loading spreadsheet...
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full">
              <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-500">
                <div className="flex items-center gap-3">
                  <FileText className="w-6 h-6 text-green-600 dark:text-green-400" />
                  <div>
                    <h4 className="text-sm font-semibold text-green-800 dark:text-green-200">
                      Spreadsheet Document
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      {file.name}
                    </p>
                  </div>
                </div>
              </div>
              <div
                className="overflow-x-auto bg-white dark:bg-slate-700 rounded-lg shadow-sm border border-gray-200 dark:border-slate-600"
                dangerouslySetInnerHTML={{ __html: documentContent }}
              />
            </div>
          )}
        </div>
      );
    }

    if (mimeType === "text/plain" || fileName.endsWith(".txt")) {
      return (
        <div
          ref={contentRef}
          className="relative h-full p-4 overflow-auto bg-white dark:bg-slate-800"
          onMouseUp={handleTextSelect}
        >
          {isLoadingDocument ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
                <div className="text-gray-500 dark:text-slate-400">
                  Loading text document...
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900/20 rounded-lg border-l-4 border-gray-500">
                <div className="flex items-center gap-3">
                  <FileText className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      Text Document
                    </h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {file.name}
                    </p>
                  </div>
                </div>
              </div>
              <div
                className="bg-white dark:bg-slate-700 rounded-lg shadow-sm border border-gray-200 dark:border-slate-600"
                dangerouslySetInnerHTML={{ __html: documentContent }}
              />
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="p-4 text-center flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
          <Download className="w-8 h-8 text-gray-400 dark:text-slate-500" />
        </div>
        <p className="text-gray-700 dark:text-slate-300 mb-2">
          Preview not supported for this file type ({mimeType})
        </p>
        <p className="text-gray-500 dark:text-slate-400 mb-4">
          Supported types: Images (JPEG, PNG), PDF, Word Documents (DOC, DOCX),
          Excel Files (XLS, XLSX, CSV), Text Files (TXT)
        </p>
        <Button
          asChild
          variant="link"
          className="text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-2"
        >
          <a href={previewUrl} target="_blank" rel="noopener noreferrer">
            <Download className="w-4 h-4" />
            Download File
          </a>
        </Button>
      </div>
    );
  }

  if (activeTab === "translation") {
    return (
      <div
        ref={contentRef}
        className="p-4 h-full overflow-auto bg-white dark:bg-slate-800 relative"
        onMouseUp={handleTextSelect}
      >
        {selectedText.text && !addedQuestions.has(selectedText.text) && (
          <motion.div
            ref={popupRef}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            style={{
              position: "absolute",
              left: selectedText.position.x,
              top: selectedText.position.y,
              zIndex: 100,
              width: "320px",
            }}
            className="bg-white dark:bg-slate-800 shadow-xl rounded-lg p-4 border border-gray-200 dark:border-slate-700"
            onKeyDown={(e) =>
              e.key === "Enter" && !e.shiftKey && handleAddLocalQuestion()
            }
            role="dialog"
            aria-labelledby="popup-title"
          >
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span
                  id="popup-title"
                  className="text-sm font-semibold text-gray-800 dark:text-slate-200"
                >
                  Add to Local Questions
                </span>
                <button
                  onClick={closePopup}
                  className="text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200"
                  aria-label="Close popup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="text-sm text-gray-600 dark:text-slate-400 p-2 bg-gray-50 dark:bg-slate-700 rounded-md">
                Value:{" "}
                <span className="italic font-bold text-green-700">
                  "{selectedText.text}"
                </span>
              </div>
              {error && (
                <div className="flex items-center gap-1 text-red-500 text-sm p-2 bg-red-50 dark:bg-red-900/20 rounded-md">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}
              <div>
                <label
                  htmlFor="ref-key-input"
                  className="text-sm font-medium text-gray-700 dark:text-slate-300"
                >
                  Tag This Value As <span className="text-red-500">*</span>
                </label>
                <Input
                  id="ref-key-input"
                  ref={refKeyInputRef}
                  value={refKey}
                  onChange={(e) => setRefKey(e.target.value)}
                  className="w-full mt-1 border-red-300 dark:border-slate-600"
                  aria-required="true"
                  placeholder="Enter tag name"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              <div className="mt-2">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                  <Checkbox
                    className="mr-2"
                    checked={isChecked}
                    onCheckedChange={(checked) => setIsChecked(checked)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  Show This Question To Generate
                </label>
              </div>
              <div className="mt-2">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                  <Checkbox
                    className="mr-2"
                    checked={isMandatory === "T"}
                    onCheckedChange={(checked) =>
                      setIsMandatory(checked ? "T" : "F")
                    }
                    onClick={(e) => e.stopPropagation()}
                  />
                  Include This Question in Library
                </label>
              </div>
              {isChecked === true && (
                <>
                  <div>
                    <label
                      htmlFor="question-input"
                      className="text-sm font-medium text-gray-700 dark:text-slate-300"
                    >
                      Question <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="question-input"
                      ref={questionInputRef}
                      placeholder="Enter question"
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      className="w-full mt-1 border-gray-300 dark:border-slate-600"
                      aria-required="true"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </>
              )}
              <Button
                variant="default"
                size="sm"
                onClick={handleAddLocalQuestion}
                // disabled={!questionInput.trim() || !refKey.trim()}
                className="mt-2 bg-cyan-600 hover:bg-cyan-700"
              >
                <PlusCircle className="w-4 h-4 mr-1" />
                Add to Analysis Summary
              </Button>
            </div>
          </motion.div>
        )}

        <div className="flex w-full flex-col md:flex-row gap-4 justify-between items-start md:items-center p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm mb-6">
          <div className="flex justify-between w-full flex-col md:flex-row gap-3 items-start sm:items-center">
            <div className="md:w-fit w-full">
              <Translate
                extractedText={extractedText}
                setTranslatedText={setTranslatedText}
                translateMessage={translateMessage}
                setTranslateMessage={setTranslateMessage}
                isTranslating={isTranslating}
                setIsTranslating={setIsTranslating}
                lastTranslatedLanguage={lastTranslatedLanguage}
                setLastTranslatedLanguage={setLastTranslatedLanguage}
                disabled={!extractedText}
                setTranslateLanguage={setTranslateLanguage}
                translateLanguage={translateLanguage}
              />
            </div>
            <div className="md:w-fit w-full">
              <Speak
                textToSpeak={translatedText || extractedText}
                disabled={!translatedText && !extractedText}
                translatedText={translatedText}
              />
            </div>
          </div>
        </div>

        {translateMessage ? (
          <div className="text-red-500 dark:text-red-400 text-center py-8">
            {translateMessage}
          </div>
        ) : isExtracting ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            {/* Animated Spinner */}
            <div className="w-10 h-10 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mb-4"></div>

            {/* Animated Text */}
            <p className="text-gray-600 dark:text-slate-300 italic text-sm animate-pulse">
              AI is extracting text from your document. This may take a few
              seconds…
            </p>
          </div>
        ) : isTranslating ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            {/* Spinner */}
            <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mb-4"></div>

            {/* Message */}
            <p className="text-gray-600 dark:text-slate-300 italic text-sm animate-pulse">
              AI is translating your document. This may take a few seconds…
            </p>
          </div>
        ) : translatedText ? (
          <div className="whitespace-pre-wrap font-sans bg-gray-50 dark:bg-slate-900 p-4 rounded-lg relative">
            <div className="flex absolute right-2 top-2 items-end justify-end">
              <div className="flex md:w-fit w-full items-center gap-2 p-2 bg-blue-100 dark:bg-blue-900 rounded-md">
                <FileText className="w-4 h-4 text-blue-500" />
                <div>
                  <span className="text-sm bg-blue-100 dark:bg-blue-900 text-slate-600 dark:text-slate-400 font-mono max-w-[180px] truncate">
                    {file.name}
                  </span>
                </div>
              </div>
            </div>
            <h3 className="font-semibold mb-2 text-blue-600 dark:text-blue-400">
              Translated Text:
            </h3>
            {translatedText}
          </div>
        ) : extractedText ? (
          <div className="whitespace-pre-wrap w-full font-sans bg-gray-50 dark:bg-slate-900 p-4 rounded-lg relative">
            <div className="flex absolute right-2 top-2 items-end justify-end">
              <div className="absolute -top-3 right-4">
                <div className="flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1.5 shadow-sm border border-blue-200/60 dark:bg-blue-900/80 dark:border-blue-700/50 backdrop-blur-sm">
                  <FileText className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-200 truncate max-w-[180px]">
                    {file.name}
                  </span>
                </div>
              </div>
            </div>

            <h3 className="font-bold flex items-center gap-2 text-lg bg-gradient-to-r from-blue-600 to-sky-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-400">
              <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>{" "}
              Extracted Text
            </h3>
            {extractedText}
          </div>
        ) : (
          // <div className="text-gray-500 dark:text-slate-400 italic text-center py-8">
          //   Error in processing document click new upload to upload again
          // </div>
          <div className="flex flex-col items-center justify-center py-10 text-center">
            {/* Error Icon */}
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 mb-4 animate-pulse">
              <svg
                className="w-6 h-6 text-red-600 dark:text-red-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v4m0 4h.01M5.07 19h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z"
                />
              </svg>
            </div>

            {/* Error Message */}
            <p className="text-red-600 dark:text-red-400 italic text-sm font-medium">
              There was an error processing your document
            </p>

            <p className="text-gray-500 dark:text-slate-400 text-xs mt-2">
              Please click{" "}
              <Button
                onClick={handleReEctract}
                variant="link"
                className="text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                try again
              </Button>
            </p>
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
    <div
      className="w-full h-full overflow-hidden relative"
      onWheel={handleZoom}
    >
      <div className="absolute bottom-4 right-4 z-10 flex gap-2">
        <Button
          onClick={resetZoom}
          variant="outline"
          size="sm"
          className="bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800"
        >
          Reset Zoom
        </Button>
        <div className="bg-white/80 dark:bg-slate-800/80 px-3 py-1 rounded-md text-xs text-gray-700 dark:text-gray-200">
          Zoom: {Math.round(zoom * 100)}%
        </div>
      </div>
      <img
        src={previewUrl}
        alt="Image preview"
        className="w-full h-full object-contain"
        style={{
          transform: `scale(${zoom}) translate(${position.x}px, ${position.y}px)`,
        }}
      />
    </div>
  );
};
