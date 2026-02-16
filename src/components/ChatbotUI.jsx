import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Minimize2, Sparkles, RefreshCw } from 'lucide-react';
import { callSoapService } from '@/api/callSoapService';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import axios from 'axios';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const ChatbotUI = () => {
  const { userData } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello!", sender: 'bot', timestamp: new Date() }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [chartData, setChartData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // New state to store raw API responses for preview
  const [messageResponses, setMessageResponses] = useState({});

  // New state variables to track conversation session
  const [sessionId, setSessionId] = useState(null);
  const [isFirstMessage, setIsFirstMessage] = useState(true);
  const [conversationStarted, setConversationStarted] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [chartPreviewLoadingId, setChartPreviewLoadingId] = useState(null);
  const [PreviewLoadingId, setPreviewLoadingId] = useState(null);


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchChartData = async (selectedCategory) => {
    try {
      setIsLoading(true);
      const getDocMasterListPayload = {
        DocumentCategory: selectedCategory,
        WhereCondition: "",
        Orderby: "",
      };
      
      const res = await callSoapService(
        userData.clientURL,
        "DMS_Get_DocumentValues_ForCategory",
        getDocMasterListPayload
      );
      
      console.log("data", selectedCategory);
      setChartData(res);
      return res;
    } catch (error) {
      console.error("Data fetch failed:", error);
      setChartData({ error: "Unable to fetch data." });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Function to generate a session ID
  const generateSessionId = () => {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  // Function to initialize new conversation
  const initializeNewConversation = () => {
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);
    setIsFirstMessage(true);
    setConversationStarted(false);
    console.log("New conversation initialized with Session ID:", newSessionId);
    return newSessionId;
  };

  // Function to start a new session manually
  const startNewSession = () => {
    initializeNewConversation();

    // Reset messages to initial state
    if (selectedCategory) {
      setMessages([
        {
          id: Date.now(),
          text: `Hello! I've started a new session. I'm ready to help you with "${selectedCategory}" data. What would you like to know?`,
          sender: "bot",
          timestamp: new Date()
        }
      ]);
    } else {
      setMessages([
        {
          id: Date.now(),
          text: "Hello! I've started a new session. How can I help you?",
          sender: 'bot',
          timestamp: new Date()
        }
      ]);
    }
  };

  useEffect(() => {
    const handleStorageChange = async () => {
      const contextStr = localStorage.getItem("chatbot_context");
      if (contextStr) {
        const context = JSON.parse(contextStr);
        const category = context.selectedCategory;
        
        setSelectedCategory(category);
        setMessages([
          {
            id: Date.now(),
            text: `How can I help you about "${category}" data?`,
            sender: "bot",
            timestamp: new Date()
          }
        ]);

        // Fetch data for the category
        await fetchChartData(category);

        // Initialize new conversation
        initializeNewConversation();
      }
    };

    handleStorageChange();
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    const loadingMsgId = Date.now() + 1;
    const loadingMessage = {
      id: loadingMsgId,
      text: "Generating...",
      sender: 'bot',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, loadingMessage]);

    try {
      let response;
      const formData = new FormData();

      if (isFirstMessage && !conversationStarted) {
        // First message: send file, question, session ID, and service name
        const blob = new Blob([JSON.stringify(chartData)], { type: 'application/json' });

        formData.append('File', blob, 'chartData.json');
        formData.append('Question', inputMessage);
        formData.append('SessionID', sessionId);
        formData.append('ServiceName', 'DMS_Get_DocumentValues_ForCategory');

        console.log("Sending first message with file and Session ID:", sessionId);

        response = await axios.post(
          "https://apps.istreams-erp.com:5591/api/ChatGpt/ask",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data"
            }
          }
        );

        setIsFirstMessage(false);
        setConversationStarted(true);
      } else {
        // Subsequent messages: send only question and session ID
        formData.append('Question', inputMessage);
        formData.append('SessionID', sessionId);

        console.log("Sending subsequent message with Session ID:", sessionId);

        response = await axios.post(
          "https://apps.istreams-erp.com:5591/api/ChatGpt/ask",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data"
            }
          }
        );
      }

      const aiResponse = response.data;

      // Store the raw response for preview functionality
      setMessageResponses(prev => ({
        ...prev,
        [loadingMsgId]: aiResponse
      }));

      // Format the response to extract and clean the answer
      const formatResponse = (data) => {
        if (typeof data === 'object' && data.answer) {
          let formattedAnswer = data.answer;

          if (formattedAnswer.includes('\n')) {
            const lines = formattedAnswer.split('\n').filter(line => line.trim() !== '');

            if (lines.length > 1 && lines.every(line => line.trim().length > 0)) {
              return lines.map(line => `• ${line.trim()}`).join('\n');
            }
          }

          return formattedAnswer;
        }

        if (typeof data === 'string') {
          return data;
        }

        return JSON.stringify(data, null, 2);
      };

      const formattedResponse = formatResponse(aiResponse);

      // Update chat messages
      setMessages(prev =>
        prev.map(msg =>
          msg.id === loadingMsgId
            ? {
              ...msg,
              text: formattedResponse
            }
            : msg
        )
      );
    } catch (err) {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === loadingMsgId
            ? {
              ...msg,
              text: "Error: " + (err.response?.data || err.message)
            }
            : msg
        )
      );
    }
  };

  const toggleChat = () => {
    if (isOpen) {
      // When closing chat, clean up and reset conversation state
      localStorage.removeItem("chatbot_context");
      setSessionId(null);
      setIsFirstMessage(true);
      setConversationStarted(false);
      setSelectedCategory(null);
      setChartData(null);
      setMessages([
        { id: 1, text: "Hello!", sender: 'bot', timestamp: new Date() }
      ]);
    } else {
      // When opening chat, initialize if we have context
      const contextStr = localStorage.getItem("chatbot_context");
      if (contextStr) {
        initializeNewConversation();
      }
    }

    setIsOpen(!isOpen);
    setIsMinimized(false);
  };

  const minimizeChat = () => setIsMinimized(true);
  const restoreChat = () => setIsMinimized(false);

  // Function to preview data in JSON format and send to DocumentAnalysis page
const handlePreviewData = async (messageId) => {
  const rawResponse = messageResponses[messageId];
  if (!rawResponse) return;

  setPreviewLoadingId(messageId);
  console.log("=== AI Response Preview (Raw JSON) ===");
  console.log(JSON.stringify(rawResponse, null, 2));

  try {
    // Prepare message text
    const dataToConvert = rawResponse.answer || JSON.stringify(rawResponse);

    // Prepare form data for API
    const formData = new FormData();
    formData.append(
      "Question",
      `Please format this data with clear structure using the following guidelines:

FORMATTING RULES:
- Use plain text only, no markdown symbols
- No asterisks, hashes, dashes, or underscores for formatting
- Use numbered lists with periods (1. 2. 3.)
- Use uppercase for section headings
- Use indentation with spaces for hierarchy
- Add blank lines between sections
- Write in clear, simple sentences
- No special characters for emphasis

OUTPUT FORMAT EXAMPLE:
SECTION HEADING

1. First main point
   Key detail here
   Another detail here

2. Second main point
   Supporting information
   Additional notes

DATA TO FORMAT:
${dataToConvert}`
    );
    formData.append("SessionID", sessionId);

    // Call the ChatGpt API
    const response = await axios.post(
      "https://apps.istreams-erp.com:5591/api/ChatGpt/ask",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    const aiResponse = response.data;
    console.log("=== Processed AI Response (From API) ===");
    console.log(JSON.stringify(aiResponse, null, 2));

    // Store processed AI response for Insights preview
    localStorage.setItem("preview_insights_data", JSON.stringify(aiResponse));

    // Dispatch update event to DocumentAnalysis page
    window.dispatchEvent(
      new CustomEvent("previewDataUpdated", { detail: aiResponse })
    );

    // 🟢 Stop loading IMMEDIATELY after dispatch
    setPreviewLoadingId(null);

    // Toast success
    toast({
      title: "Preview Data Sent",
      description: "Processed response sent to Insights section successfully.",
    });
  } catch (error) {
    console.error("Error sending preview data:", error);
    toast({
      title: "Error",
      description: "Failed to send preview data. Please try again.",
      variant: "destructive",
    });
    setPreviewLoadingId(null);
  }
};


const handleChartPreview = async (messageId) => {
  const rawResponse = messageResponses[messageId];
  if (!rawResponse) return;

  // 🔄 Start loading for this message
  setChartPreviewLoadingId(messageId);
  console.log("=== Chart Preview Raw Response ===");
  console.log(JSON.stringify(rawResponse, null, 2));

  try {
    let dataToConvert = rawResponse.answer || JSON.stringify(rawResponse);

    const formData = new FormData();
    formData.append(
      "Question",
      `Convert this data into a JSON format suitable for grouping and charting. 
      Return ONLY valid JSON as an array of objects. Each object should have all original fields. 
      The data will be used with a grouping service that accepts:
      groupColumns (comma-separated field names for X-axis) 
      and summaryColumns (format: "OPERATION:fieldname" like "SUM:amount,COUNT:id").
      Data: ${dataToConvert}`
    );
    formData.append("SessionID", sessionId);

    const response = await axios.post(
      "https://apps.istreams-erp.com:5591/api/ChatGpt/ask",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    const aiResponse = response.data;
    console.log("=== AI Converted Chart Data ===");
    console.log(JSON.stringify(aiResponse, null, 2));

    let chartData = null;
    try {
      if (aiResponse.answer) {
        const cleaned = aiResponse.answer
          .replace(/```json/g, "")
          .replace(/```/g, "")
          .trim();
        chartData = JSON.parse(cleaned);
      } else if (typeof aiResponse === "string") {
        chartData = JSON.parse(aiResponse);
      } else {
        chartData = aiResponse;
      }
    } catch (parseErr) {
      console.error("❌ Failed to parse AI response:", parseErr);
      chartData = null;
    }

    // ⚠️ Invalid / Empty chart data — don’t stop loading yet
    if (!chartData || (Array.isArray(chartData) && chartData.length === 0)) {
      console.warn("⚠️ Chart data is empty or invalid — retry allowed.");
      if (typeof toast === "function") {
        toast({
          title: "Invalid Chart Data",
          description: "AI returned empty or invalid chart data. Please try again.",
          variant: "destructive",
        });
      }
      return; // 🚫 keep spinner until user retries
    }

    // ✅ Ensure it's an array
    if (!Array.isArray(chartData)) chartData = [chartData];

    // ✅ Send data to chart preview component
    localStorage.setItem("ai_chart_preview_data", JSON.stringify(chartData, null, 2));
    localStorage.setItem("use_ai_chart_data", "true");

    window.dispatchEvent(
      new CustomEvent("aiChartPreviewUpdated", { detail: chartData })
    );

    if (typeof toast === "function") {
      toast({
        title: "Chart Preview Ready",
        description: "Data converted and sent to Chart Analysis.",
      });
    }

    // 🟢 Stop loading ONLY after successful dispatch
    setTimeout(() => {
      setChartPreviewLoadingId((prev) => (prev === messageId ? null : prev));
    }, 500); // small delay for smooth transition

  } catch (err) {
    console.error("❌ Chart preview failed:", err);
    if (typeof toast === "function") {
      toast({
        title: "Chart Preview Failed",
        description: "Unable to convert data to chart format.",
        variant: "destructive",
      });
    }
    // 🛑 Stop loading after small delay to allow retry
    setTimeout(() => {
      setChartPreviewLoadingId((prev) => (prev === messageId ? null : prev));
    }, 1500);
  }
};


  useEffect(() => {
    const handleOpenChatbot = () => setIsOpen(true);

    window.addEventListener("openChatbot", handleOpenChatbot);
    return () => window.removeEventListener("openChatbot", handleOpenChatbot);
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        id="open-chatbot-btn"
        className="hidden"
        onClick={async () => {
          const contextStr = localStorage.getItem("chatbot_context");
          if (contextStr) {
            const context = JSON.parse(contextStr);
            const category = context.selectedCategory;
            
            setSelectedCategory(category);
            setMessages([
              {
                id: Date.now(),
                text: `How can I help you about "${category}" data?`,
                sender: "bot",
                timestamp: new Date(),
              },
            ]);
            await fetchChartData(category);
            initializeNewConversation();
          }
          setIsOpen(true);
        }}
      />

      {!isOpen && (
        <button
          onClick={toggleChat}
          className=""
        >
        </button>
      )}

      {isOpen && (
        <div className={`flex flex-col bg-white rounded-lg shadow-2xl border border-gray-200 transition-all duration-300 dark:bg-slate-900 ${isMinimized ? 'w-72 h-12' : 'w-80 h-96 sm:w-96 sm:h-[500px]'}`}>
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <h3 className="font-semibold text-sm">iStreams AI</h3>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={isMinimized ? restoreChat : minimizeChat}
                className="p-1 hover:bg-white/20 rounded transition-colors"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
              <button
                onClick={toggleChat}
                className="p-1 hover:bg-white/20 rounded transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-slate-900 relative">
                {/* Floating New Session Button */}
                {conversationStarted && (
                  <div className="sticky top-0 z-10 flex justify-center">
                    <button
                      onClick={startNewSession}
                      className="flex items-center justify-center p-2 rounded-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 
                 text-gray-600 dark:text-gray-200 shadow-md hover:shadow-lg hover:bg-gray-100 
                 dark:hover:bg-slate-700 transition-all duration-200"
                      title="Start a new conversation"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span className="font-medium text-xs ml-2">Start a new conversation</span>
                    </button>
                  </div>
                )}

                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex flex-col ${message.sender === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-xs px-3 py-2 overflow-x-auto rounded-lg text-sm ${message.sender === 'user' ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-br-sm' : 'bg-white text-gray-800 shadow-sm border border-gray-200 rounded-bl-sm dark:bg-slate-800 dark:text-gray-200'}`}>
                        <p>
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.text}
                          </ReactMarkdown>
                        </p>
                        <span className={`text-xs mt-1 block ${message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {/* Preview Button for Bot Messages */}
                      {message.sender === 'bot' && message.text !== "Generating..." && messageResponses[message.id] && (
                          <div className="flex gap-2 mt-1">
                          
                      <button
  onClick={() => handlePreviewData(message.id)}
  disabled={PreviewLoadingId === message.id}
  className={`px-3 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-md flex items-center space-x-1 transition-colors shadow-sm ${
    PreviewLoadingId === message.id
      ? "bg-blue-200 text-blue-700 cursor-not-allowed"
      : "bg-blue-100 hover:bg-blue-200 text-blue-700"
  }`}
  title="Preview response data in JSON format"
>
  {PreviewLoadingId === message.id ? (
    <>
      <RefreshCw className="h-3 w-3 animate-spin" />
      <span>Loading...</span>
    </>
  ) : (
    <>
      <Sparkles className="h-3 w-3" />
      <span>Preview</span>
    </>
  )}
</button>
                            {/* Preview Chart */}
                           <button
  onClick={() => handleChartPreview(message.id)}
  disabled={chartPreviewLoadingId === message.id}
  className={`px-3 py-1 text-xs rounded-md flex items-center space-x-1 transition-colors shadow-sm ${
    chartPreviewLoadingId === message.id
      ? "bg-purple-200 text-purple-500 cursor-not-allowed"
      : "bg-purple-100 hover:bg-purple-200 text-purple-700"
  }`}
  title="Preview response as chart"
>
  {chartPreviewLoadingId === message.id ? (
    <>
      <RefreshCw className="h-3 w-3 animate-spin" />
      <span>Loading...</span>
    </>
  ) : (
    <>
      <Sparkles className="h-3 w-3" />
      <span>Chart</span>
    </>
  )}
</button>


                          </div>
                          
                        )}

                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-gray-200 bg-white rounded-b-lg dark:bg-slate-900">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(e)}
                    placeholder="Type your message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm dark:bg-slate-900"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim()}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ChatbotUI;