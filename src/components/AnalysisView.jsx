import { useSelector, useDispatch } from "react-redux";
import { callSoapService } from "@/api/callSoapService";
import { convertDataModelToStringData } from "@/utils/dataModelConverter";
import { AnimatePresence, motion } from "framer-motion";
import {
  ClipboardCheck,
  Languages,
  MessageSquare,
  ScanSearch,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import AnalysisSummary from "./AnalysisSummary";
import ChatInterface from "./ChatInterface";
import DocumentPreview from "./DocumentPreview";
import FloatingChatButton from "./FloatingChatButton";
import { useAuth } from "@/contexts/AuthContext";

export default function AnalysisView({
  file,
  previewUrl,
  documentAnalysis,
  isLoadingTranslation = false,
  messages,
  isResponseLoading,
  askQuestion,
  setIsChatOpen,
  isChatOpen,
  setNextTabToAnalysisView,
}) {
  console.log("documentAnalysis from AnalysisView", documentAnalysis);
  const { userData } = useAuth();
  const dispatch = useDispatch();
  const [activeLeftTab, setActiveLeftTab] = useState("translation");
  const [activeRightTab, setActiveRightTab] = useState("summary");
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [confirmationFailed, setConfirmationFailed] = useState(false);
  const selected = useSelector((state) => state.selectedType);
  const [selectedType, setSelectedType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [emptyQuestion, setEmptyQuestion] = useState(false);
  const [isAnalysisFalse, setIsAnalysisFalse] = useState(false);
  const [moveToExtractedTab, setMoveToExtractedTab] = useState(false);
  const [moveToChatTab, setMoveToChatTab] = useState(false);
  const [openAnalysisSummaryPopup, setOpenAnalysisSummaryPopup] =
    useState(false);
  const [translateLanguage, setTranslateLanguage] = useState("en");
  const [generateSummaryValue, setGenerateSummaryValue] = useState(
    "Summarize this contract in simple terms and highlight the key pros and cons for me.",
  );
  console.log(" generateSummaryValue", generateSummaryValue);
  const isAnalysisComplete = useSelector((state) => state.isAnalysisComplete);
  const analysisSummary = useSelector((state) => state.analysisSummary);
  const translatedTexts = useSelector((state) => state.translatedText);

  useEffect(() => {
    if (!isAnalysisComplete) {
      setIsAnalysisFalse(true);
    }
  }, [isAnalysisComplete]);

  useEffect(() => {
    if (openAnalysisSummaryPopup) {
      setGenerateSummaryValue(
        `Summarize this ${selected} in simple terms and highlight the key pros and cons for me.`,
      );
    }
  }, [openAnalysisSummaryPopup]);

  useEffect(() => {
    if (moveToExtractedTab) {
      setActiveLeftTab("translation");
    }
  }, [moveToExtractedTab]);

  useEffect(() => {
    if (moveToChatTab) {
      setActiveRightTab("chat");
      setIsChatOpen(true);
      setMoveToChatTab(false);
    }
  }, [moveToChatTab]);

  useEffect(() => {
    if (documentAnalysis) {
      setSelectedType(documentAnalysis);
    } else {
      setShowDropdown(true);
    }
  }, [documentAnalysis]);

  const handleExtractedText = useCallback((text) => {
    setExtractedText(text);
  }, []);

  const handleTranslatedText = useCallback(
    (text) => {
      setTranslatedText(text);
      dispatch({ type: "SET_TRANSLATED_TEXT", payload: text });
    },
    [dispatch],
  );

  const saveToDB = async (data) => {
    debugger;
    if (!selectedType) {
      alert("Please select a document type before saving.");
      return;
    }

    try {
      const questionData = {
        REF_SERIAL_NO: -1,
        CATEGORY_NAME: selectedType,
        QUESTION_FOR_AI: data.QUESTION_FOR_AI || "No question available",
        REF_KEY: data.REF_KEY,
        IS_MANDATORY: data.IS_MANDATORY || "F",
      };

      const answerData = {
        SERIAL_NO: -1,
        CATEGORY_NAME: selectedType,
        REF_KEY: data.REF_KEY,
        REF_VALUE: data.REF_VALUE || "No answer available",
        AI_ANSWER: data.AI_ANSWER || "No answer available",
      };

      const questionPayload = {
        UserName: userData.userEmail,
        DModelData: convertDataModelToStringData(
          "SYNM_DMS_DOC_CATG_QA",
          questionData,
        ),
      };

      await callSoapService(
        userData.clientURL,
        "DataModel_SaveData",
        questionPayload,
      ).then((response) => {
        console.log("Question saved to SYNM_DMS_DOC_CATG_QA:", response);
      });

      const answerPayload = {
        UserName: userData.userEmail,
        DModelData: convertDataModelToStringData(
          "SYNM_DMS_DOC_VALUES",
          answerData,
        ),
      };

      await callSoapService(
        userData.clientURL,
        "DataModel_SaveData",
        answerPayload,
      ).then((response) => {
        console.log("Answer saved to SYNM_DMS_DOC_VALUES:", response);
      });
    } catch (error) {
      console.error("Error in saveToDB:", error);
      alert("Failed to save to database. Please try again.");
    }
  };

  const handleGenerateSummaryValue = () => {
    debugger;
    setMoveToChatTab(true);
    setOpenAnalysisSummaryPopup(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3rem)] bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden">
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden h-full">
        <div className="w-full h-full flex flex-col border-r border-gray-200 dark:border-slate-700">
          <div className="sticky top-0 z-10 bg-white dark:bg-slate-800">
            <div className="flex border-b border-gray-200 dark:border-slate-700">
              <TabButton
                icon="ScanSearch"
                label="Preview"
                active={activeLeftTab === "preview"}
                onClick={() => setActiveLeftTab("preview")}
              />
              <TabButton
                icon="Languages"
                label="Extract & Translate"
                active={activeLeftTab === "translation"}
                onClick={() => setActiveLeftTab("translation")}
              />
            </div>
          </div>
          <DocumentPreview
            file={file}
            previewUrl={previewUrl}
            activeTab={activeLeftTab}
            documentAnalysis={documentAnalysis}
            isLoadingTranslation={isLoadingTranslation}
            isAnalysisComplete={isAnalysisComplete}
            analysisSummary={analysisSummary}
            isAnalysisFalse={isAnalysisFalse}
            onExtractedText={handleExtractedText}
            onTranslatedText={handleTranslatedText}
            translateLanguage={translateLanguage}
            setTranslateLanguage={setTranslateLanguage}
            userEmail={userData.userEmail}
            clientURL={userData.clientURL}
            setNextTabToAnalysisView={setNextTabToAnalysisView}
          />
        </div>

        <div className="w-full h-full flex-col hidden md:flex">
          <div className="sticky top-0 z-10 bg-white dark:bg-slate-800">
            <div className="flex border-b border-gray-200 dark:border-slate-700">
              <TabButton
                icon="ClipboardCheck"
                label="Analysis Summary"
                active={activeRightTab === "summary"}
                onClick={() => setActiveRightTab("summary")}
              />
              <TabButton
                icon="MessageSquare"
                label="Chat"
                active={activeRightTab === "chat"}
                onClick={() => setActiveRightTab("chat")}
              />
            </div>
          </div>
          <div className="h-full overflow-hidden">
            <div className={activeRightTab === "summary" ? "block" : "hidden"}>
              <AnalysisSummary
                file={file}
                documentAnalysis={documentAnalysis}
                extractedText={extractedText}
                setMoveToExtractedTab={setMoveToExtractedTab}
                setMoveToChatTab={setMoveToChatTab}
                translatedTexts={translatedTexts}
                openAnalysisSummaryPopup={openAnalysisSummaryPopup}
                setOpenAnalysisSummaryPopup={setOpenAnalysisSummaryPopup}
                generateSummaryValue={generateSummaryValue}
                setGenerateSummaryValue={setGenerateSummaryValue}
                handleGenerateSummaryValue={handleGenerateSummaryValue}
                setNextTabToAnalysisView={setNextTabToAnalysisView}
              />
            </div>
            <div className={activeRightTab === "chat" ? "block" : "hidden"}>
              <ChatInterface
                messages={messages}
                isResponseLoading={isResponseLoading}
                askQuestion={askQuestion}
                saveToDB={saveToDB}
                isAnalysisComplete={isAnalysisComplete}
                analysisSummary={analysisSummary}
                isAnalysisFalse={isAnalysisFalse}
                setMoveToChatTab={setMoveToChatTab}
                moveToChatTab={moveToChatTab}
                activeRightTab={activeRightTab}
                extractedText={extractedText}
                translatedText={translatedTexts}
                translateLanguage={translateLanguage}
                generateSummaryValue={generateSummaryValue}
                setGenerateSummaryValue={setGenerateSummaryValue}
                setActiveRightTab={setActiveRightTab}
              />
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ duration: 0.3 }}
            className="md:hidden fixed inset-0 z-50 bg-white dark:bg-slate-900 flex flex-col h-full"
          >
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-slate-700">
              <h2 className="text-lg font-medium text-gray-800 dark:text-gray-200">
                Chat
              </h2>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <ChatInterface
              messages={messages}
              isResponseLoading={isResponseLoading}
              askQuestion={askQuestion}
              saveToDB={saveToDB}
              isAnalysisComplete={isAnalysisComplete}
              analysisSummary={analysisSummary}
              isAnalysisFalse={isAnalysisFalse}
              setMoveToChatTab={setMoveToChatTab}
              moveToChatTab={moveToChatTab}
              activeRightTab={activeRightTab}
              extractedText={extractedText}
              translatedText={translatedTexts}
              translateLanguage={translateLanguage}
              generateSummaryValue={generateSummaryValue}
              setGenerateSummaryValue={setGenerateSummaryValue}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <FloatingChatButton
        activeRightTab={activeRightTab}
        setActiveRightTab={setActiveRightTab}
        setIsChatOpen={setIsChatOpen}
      />
    </div>
  );
}

const TabButton = ({ icon, label, active, onClick }) => {
  const IconComponent = getIconComponent(icon);
  return (
    <button
      className={`flex-1 px-4 py-2 font-medium flex items-center justify-center gap-2 text-sm ${
        active
          ? "text-cyan-700 dark:text-cyan-300 border-b-2 border-cyan-500 dark:border-cyan-400"
          : "text-gray-600 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-300"
      }`}
      onClick={onClick}
    >
      <IconComponent className="w-4 h-4" />
      {label}
    </button>
  );
};

const getIconComponent = (iconName) => {
  const icons = {
    ScanSearch,
    Languages,
    ClipboardCheck,
    MessageSquare,
  };
  return icons[iconName];
};
