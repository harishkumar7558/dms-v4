import { addLocalQuestion, askQuestion, JsonQuestionsAsk } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useWindowSize } from "@uidotdev/usehooks";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Bot,
  Brain,
  Check,
  ChevronRight,
  Loader2,
  PlusCircle,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useDispatch, useSelector } from "react-redux";
import remarkGfm from "remark-gfm";
import { ScrollArea } from "./ui/scroll-area";
import { Checkbox } from "./ui";
import Speak from "./Speak";
import SpeakOnly from "./SpeakOnly";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

export default function ChatInterface({
  isAnalysisComplete,
  isAnalysisFalse,
  setMoveToChatTab,
  moveToChatTab,
  activeRightTab,
  extractedText,
  translatedText,
  translateLanguage,
  generateSummaryValue,
  setGenerateSummaryValue,
  analysisSummary,
  setActiveRightTab,
}) {
  const dispatch = useDispatch();
  const { userData } = useAuth();
  const { file, isLoading, messages } = useSelector((state) => state);
  const jsonQuestions = useSelector((state) => state.jsonQuestions || []);
  console.log("jsonQuestions from ChatInterface", jsonQuestions);
  const localQuestions = useSelector((state) => state.localQuestions);
  const [inputValue, setInputValue] = useState("");
  const [textToDisplay, setTextToDisplay] = useState("");
  const [selectedText, setSelectedText] = useState({
    text: "",
    position: { x: 0, y: 0 },
    messageId: null,
    isUserMessage: false,
  });
  const [addedQuestions, setAddedQuestions] = useState(new Set());
  const [refKey, setRefKey] = useState("");
  const [question, setQuestion] = useState("");
  const [isMandatory, setIsMandatory] = useState("F");
  const [error, setError] = useState("");
  const [isJsonLoading, setIsJsonLoading] = useState(false); // NEW: loading state
  const [isChecked, setIsChecked] = useState(false);

  const chatEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const popupRef = useRef(null);
  const refKeyInputRef = useRef(null);
  const { width: windowWidth, height: windowHeight } = useWindowSize();

  // const defaultQuestion = `${generateSummaryValue} in ${translateLanguage}`;
  const defaultQuestion = `${generateSummaryValue} in ${translateLanguage}`;

  console.log("defaultQuestion", defaultQuestion);

  const handleSend = () => {
    debugger;
    if (!inputValue.trim()) return;
    dispatch(
      askQuestion(
        file,
        inputValue,
        extractedText,
        translatedText,
        userData.userEmail,
        userData.domain,
      ),
    );
    setInputValue("");
  };

  useEffect(() => {
    if (translateLanguage) {
      dispatch({ type: "CLEAR_MESSAGES" });
    }
  }, [translateLanguage, dispatch]);

  useEffect(() => {
    if (moveToChatTab) {
      dispatch({ type: "CLEAR_MESSAGES" });
      if (defaultQuestion) {
        debugger;
        dispatch(
          askQuestion(
            file,
            defaultQuestion,
            extractedText,
            translatedText,
            userData.userEmail,
            userData.domain,
          ),
        );
      }
      setInputValue("");
      setMoveToChatTab(false);
    }
  }, [
    moveToChatTab,
    dispatch,
    file,
    extractedText,
    translatedText,
    defaultQuestion,
    setMoveToChatTab,
  ]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextSelect = (e) => {
    if (e.target.tagName === "TEXTAREA") return;

    const selection = window.getSelection();
    const selectedTextStr = selection.toString().trim();
    const messageContainer = e.target.closest(".message-container");
    const messageId = messageContainer?.dataset.id;

    if (selectedTextStr.length > 0 && messageId && chatContainerRef.current) {
      const message = messages.find((msg) => String(msg.id) === messageId);
      if (!message) {
        setSelectedText({
          text: "",
          position: { x: 0, y: 0 },
          messageId: null,
          isUserMessage: false,
        });
        setQuestion("");
        return;
      }

      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      const containerRect = chatContainerRef.current.getBoundingClientRect();
      const scrollTop = chatContainerRef.current.scrollTop;
      const scrollLeft = chatContainerRef.current.scrollLeft;

      const popupWidth = 320;
      const popupHeight = 150;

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
        messageId,
        isUserMessage: message.sender === "user",
      });

      setQuestion("");
      setRefKey("");
      setIsMandatory("F");
      setError("");
      setTimeout(() => refKeyInputRef.current?.focus(), 0);
    } else {
      setSelectedText({
        text: "",
        position: { x: 0, y: 0 },
        messageId: null,
        isUserMessage: false,
      });
      setQuestion("");
      setError("");
    }
  };

  const handleAddLocalQuestion = () => {
    if (!selectedText.text || addedQuestions.has(selectedText.text)) {
      setError("This text has already been added.");
      return;
    }
    if (!refKey.trim()) {
      setError("Please enter a Short Name (REF_KEY).");
      refKeyInputRef.current?.focus();
      return;
    }
    if (!question.trim()) {
      setError("Please enter a Question.");
      return;
    }

    const selectedMessageIndex = messages.findIndex(
      (msg) => String(msg.id) === selectedText.messageId,
    );
    let answerText;

    if (selectedText.isUserMessage) {
      answerText =
        selectedMessageIndex >= 0 &&
        selectedMessageIndex + 1 < messages.length &&
        messages[selectedMessageIndex + 1].sender !== "user"
          ? messages[selectedMessageIndex + 1].text
          : "No answer available";
    } else {
      answerText = selectedText.text;
    }

    const questionData = {
      question: question.trim(),
      refKey: refKey.trim(),
      isMandatory: isMandatory,
      text: answerText,
      label: refKey.trim(),
    };

    dispatch(addLocalQuestion(questionData));
    setAddedQuestions((prev) => new Set(prev).add(selectedText.text));
    setSelectedText({
      text: "",
      position: { x: 0, y: 0 },
      messageId: null,
      isUserMessage: false,
    });
    setQuestion("");
    setRefKey("");
    setIsMandatory("F");
    setError("");
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setSelectedText({
          text: "",
          position: { x: 0, y: 0 },
          messageId: null,
          isUserMessage: false,
        });
        setQuestion("");
        setRefKey("");
        setIsMandatory("F");
        setError("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  const filteredMessages = messages.filter((msg, index) => {
    if (
      msg.sender === "user" &&
      msg.text === defaultQuestion &&
      translateLanguage
    ) {
      return false;
    }

    if (msg.sender !== "user" && translateLanguage) {
      const prevMsg = messages[index - 1];
      if (
        prevMsg &&
        prevMsg.sender === "user" &&
        prevMsg.text === defaultQuestion
      ) {
        return false;
      }
    }

    return true;
  });

  // UPDATED: suggestQuestionsFromAI with loading + delayed tab switch
  const suggestQuestionsFromAI = async () => {
    if (isJsonLoading || !textToDisplay) return;
    debugger;
    setIsJsonLoading(true);
    const JsonQuestion = `You are an intelligent document parser.  
    Extract all question–answer pairs from the following text and return them in clean, structured JSON format.

    Each item in the JSON array must include:
    - "label": A short, unique, human-readable label derived from the question text. (Duplicate labels are strictly not allowed.)
    - "question": The question text. (Duplicate questions are strictly not allowed.)
    - "text": The corresponding answer text. (Duplicate answers are strictly not allowed.)

    Rules:
    1. Each label, question, and answer must be unique across all entries.
    2. Remove extra whitespace, special characters, or numbering from the question or answer.
    3. Maintain proper JSON syntax and ensure the array is valid and well-formatted.
    4. Do not include null, empty, or duplicate items.`;

    try {
      await dispatch(
        JsonQuestionsAsk(
          file,
          JsonQuestion,
          textToDisplay,
          translatedText,
          userData.userEmail,
          userData.domain,
        ),
      );
    } catch (err) {
      console.error("Failed to generate AI questions:", err);
    } finally {
      setIsJsonLoading(false);
    }

    // Switch tab only after JSON is in Redux
    // setActiveRightTab("analysis");
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 to-cyan-50 dark:from-slate-900 dark:to-slate-800">
      <div
        className="flex-1 overflow-auto px-4 py-1 mt-10 relative"
        ref={chatContainerRef}
        style={{ minHeight: "calc(100vh - 250px)" }}
      >
        {selectedText.text &&
          (isAnalysisFalse || selectedText.isUserMessage) &&
          !addedQuestions.has(selectedText.text) && (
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
                <span
                  id="popup-title"
                  className="text-sm font-semibold text-gray-800 dark:text-slate-200"
                >
                  Add to Local Questions
                </span>
                <div className="text-sm text-gray-600 dark:text-slate-400 p-2 bg-gray-50 dark:bg-slate-700 rounded-md">
                  Value:{" "}
                  <span className="italic font-medium text-green-700">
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
                    placeholder="Enter a unique short name"
                    className="w-full mt-1 border-gray-300 dark:border-slate-600"
                    aria-required="true"
                  />
                </div>

                <div className="flex mt-2 items-center">
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={(checked) => setIsChecked(checked)}
                    id="is-mandatory-select"
                    className="mr-2"
                  />
                  <label
                    htmlFor="is-mandatory-select"
                    className="text-sm font-medium text-gray-700 dark:text-slate-300"
                  >
                    Show This Question To Generate
                  </label>
                </div>

                {isChecked === true && (
                  <>
                    <div className="flex mt-2 items-center">
                      <Checkbox
                        checked={isMandatory === "T"}
                        onCheckedChange={(checked) =>
                          setIsMandatory(checked ? "T" : "F")
                        }
                        id="is-mandatory-select"
                        className="mr-2"
                      />
                      <label
                        htmlFor="is-mandatory-select"
                        className="text-sm font-medium text-gray-700 dark:text-slate-300"
                      >
                        Include in Question Library
                      </label>
                    </div>

                    <div>
                      <label
                        htmlFor="question-input"
                        className="text-sm font-medium text-gray-700 dark:text-slate-300"
                      >
                        Question <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="question-input"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Enter the question"
                        className="w-full mt-1 border-gray-300 dark:border-slate-600"
                        aria-required="true"
                      />
                    </div>
                  </>
                )}

                <Button
                  variant="default"
                  size="sm"
                  onClick={handleAddLocalQuestion}
                  disabled={!refKey.trim() || !question.trim()}
                  className="mt-2 bg-cyan-600 hover:bg-cyan-700"
                >
                  <PlusCircle className="w-4 h-4 mr-1" />
                  Add to Analysis Summary
                </Button>
              </div>
            </motion.div>
          )}
        <ScrollArea className="h-[63vh]">
          <div className="space-y-6 pb-4" onMouseUp={handleTextSelect}>
            {filteredMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center py-12">
                <div className="mb-6 w-20 h-20 bg-cyan-100 dark:bg-cyan-900/30 rounded-full flex items-center justify-center">
                  <Bot className="w-10 h-10 text-cyan-500 dark:text-cyan-400" />
                </div>
                <h4 className="text-2xl font-semibold mb-3 text-slate-800 dark:text-slate-200">
                  How can I help you today?
                </h4>
                <p className="text-slate-600 dark:text-slate-400 max-w-md text-center">
                  Ask about your document, I can analyze its content, structure,
                  or provide suggestions for your questions.
                </p>
              </div>
            ) : (
              filteredMessages.map((msg) => (
                <Message
                  key={msg.id}
                  message={msg}
                  isAdded={addedQuestions.has(msg.text)}
                  extractedText={extractedText}
                  translatedText={translatedText}
                  translateLanguage={translateLanguage}
                  setTextToDisplay={setTextToDisplay}
                />
              ))
            )}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="px-5 py-4 rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-1">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.4s" }}
                    ></div>
                  </div>
                  <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                    Thinking...
                  </span>
                </div>
              </motion.div>
            )}
            <div ref={chatEndRef} />
            {/* {filteredMessages.length > 0 && (
              <Button
                onClick={suggestQuestionsFromAI}
                disabled={isJsonLoading}
                className="absolute bg-cyan-600 hover:bg-cyan-700 bottom-0 rounded-full text-xs h-7 right-6 flex items-center justify-end"
              >
                {isJsonLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    Generating…
                  </>
                ) : (
                  "Suggest Questions From AI"
                )}
              </Button>
            )} */}
            {filteredMessages.length > 0 && (
              <div className="relative h-20 flex items-end justify-end pr-4 pb-4 group">
                {/* Button */}
                <Button
                  onClick={suggestQuestionsFromAI}
                  disabled={
                    isJsonLoading
                    // jsonQuestions.length > 0 ||
                    // localQuestions.length > 0
                  }
                  className={cn(
                    "relative bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300 ease-out transform hover:scale-105 rounded-full h-10 px-4 flex items-center gap-2 border-0",
                    // (isJsonLoading ||
                    //   jsonQuestions.length > 0 ||
                    //   localQuestions.length > 0) &&
                    //   "opacity-70 cursor-not-allowed",
                  )}
                >
                  {/* Shimmer */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />

                  <div className="relative flex items-center gap-2">
                    {isJsonLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-sm font-semibold">
                          Generating…
                        </span>
                      </>
                    ) : jsonQuestions.length > 0 ||
                      localQuestions.length > 0 ? (
                      <>
                        <Sparkles className="w-5 h-5 text-yellow-300" />
                        <span className="text-sm font-semibold">
                          AI Suggestions
                        </span>
                        <Check className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        <span className="text-sm font-semibold">
                          AI Suggestions
                        </span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </div>
                </Button>

                {/* Tooltips (same as before, with group-hover) */}
                {localQuestions.length > 0 && !isJsonLoading && (
                  <div className="pointer-events-none absolute bottom-18 right-8   opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg flex items-center gap-1.5 whitespace-nowrap">
                      <Check className="w-3 h-3 text-green-400" />
                      <span className="font-medium">Already analyzed</span>
                    </div>
                    <div className="absolute bottom-0 right-10 -mt-1 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-gray-900" />
                  </div>
                )}

                {jsonQuestions.length > 0 &&
                  !localQuestions.length > 0 &&
                  !isJsonLoading && (
                    <div className="pointer-events-none absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg flex items-center gap-1.5 whitespace-nowrap">
                        <Check className="w-3 h-3 text-green-400" />
                        <span className="font-medium">Already generated</span>
                      </div>
                      <div className="absolute top-full left-1/2 -mt-1 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-gray-900" />
                    </div>
                  )}

                {!isJsonLoading &&
                  jsonQuestions.length === 0 &&
                  !localQuestions.length > 0 && (
                    <div className="pointer-events-none absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg max-w-xs">
                        <div className="flex items-center gap-2 mb-1">
                          <Brain className="w-3 h-3 text-cyan-300" />
                          <span className="font-semibold">
                            Smart Suggestions
                          </span>
                        </div>
                        <p className="text-gray-300 text-xs">
                          Get AI-powered questions based on your conversation
                        </p>
                      </div>
                      <div className="absolute top-full left-1/2 -mt-1 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-gray-900" />
                    </div>
                  )}
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
      <div className="p-4 border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 min-h-[86px]">
        <div className="flex gap-3 items-end">
          <Textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your document..."
            className="flex-1 min-h-[3.75rem] max-h-32 overflow-auto resize-none border-gray-300 dark:border-slate-600 focus:border-cyan-500"
          />
          <Button
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className="p-3 h-12 w-12 self-end bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function cleanText(text) {
  return text.replace(/[#*!$%^&\[\]]/g, "").trim();
}

const Message = ({
  message,
  isAdded,
  extractedText,
  translatedText,
  translateLanguage,
  setTextToDisplay,
}) => {
  const isUser = message.sender === "user";
  const textToSpeak = isUser
    ? message.text
    : translatedText || extractedText || message.text;
  const textToDisplay = isUser ? message.text : cleanText(message.text);

  useEffect(() => {
    if (!isUser) {
      setTextToDisplay(textToDisplay);
    }
  }, [textToDisplay, isUser, setTextToDisplay]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex ${
        isUser ? "justify-end" : "justify-start"
      } message-container`}
      data-id={message.id}
    >
      <div
        className={`flex items-start gap-3 max-w-[85%] ${
          isUser ? "flex-row-reverse" : ""
        }`}
      >
        <div
          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
            isUser
              ? "bg-cyan-100 text-cyan-700"
              : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300"
          }`}
        >
          {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
        </div>
        <div
          className={`px-5 py-4 rounded-2xl relative ${
            isUser
              ? "bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-br-none"
              : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-sm border border-gray-100 dark:border-slate-700"
          }`}
        >
          <div className="break-words whitespace-pre-wrap">
            <div className="flex rounded-full absolute top-0 right-0 p-2 text-gray-500 bg-none items-end justify-end">
              {/* <SpeakOnly textToSpeak={textToDisplay} disabled={!textToSpeak} /> */}
              {isUser ? null : (
                <Speak
                  textToSpeak={textToDisplay}
                  disabled={!textToSpeak}
                  // textToSpeak={translatedText || extractedText}
                  // disabled={!translatedText && !extractedText}
                  // translatedText={translatedText}
                />
              )}
            </div>
            <div className="p-3"></div>

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                table: ({ node, ...props }) => (
                  <div className="overflow-x-auto my-2">
                    <table className="table-auto border-collapse border border-slate-400">
                      {props.children}
                    </table>
                  </div>
                ),
                th: ({ node, ...props }) => (
                  <th className="border border-slate-400 bg-slate-100 dark:bg-slate-700 px-4 py-2 text-left font-semibold">
                    {props.children}
                  </th>
                ),
                td: ({ node, ...props }) => (
                  <td className="border border-slate-300 dark:border-slate-600 px-4 py-2">
                    {props.children}
                  </td>
                ),
                code: ({ node, ...props }) => (
                  <code className="bg-slate-100 dark:bg-slate-700 rounded px-1 py-0.5 text-sm">
                    {props.children}
                  </code>
                ),
              }}
            >
              {message.text}
            </ReactMarkdown>
          </div>
          <div
            className={`text-xs flex gap-2 mt-2 ${
              isUser ? "text-cyan-200" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {message.timestamp}
          </div>

          {isAdded && (
            <div className="absolute -bottom-2 -right-2 bg-green-500 text-white rounded-full p-1 shadow-md">
              <PlusCircle className="w-4 h-4" />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
