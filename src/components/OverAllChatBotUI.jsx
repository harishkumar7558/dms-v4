import { callSoapService } from "@/api/callSoapService";
import { useAuth } from "@/contexts/AuthContext";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import TypingText from "@/utils/TypingText";
import axios from "axios";
import {
  Bot,
  Check,
  ChevronDown,
  ChevronsUpDown,
  Copy,
  Download,
  Edit2,
  Ellipsis,
  Maximize2,
  Menu,
  MessageSquare,
  Mic,
  Minimize2,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Sparkles,
  Star,
  StopCircle,
  Trash2,
  TrendingUp,
  User,
  X,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Input } from "./ui";
import { Popover, PopoverTrigger, PopoverContent } from "./ui/popover";
import { Checkbox } from "./ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";
import { cn } from "@/lib/utils";

// LocalStorage Keys
const STORAGE_KEYS = {
  CONVERSATIONS: "chatbot_conversations",
  FAVORITES: "chatbot_favorites",
  PINNED: "chatbot_pinned",
  ARCHIVED: "chatbot_archived",
  DELETED: "chatbot_deleted",
  ACTIVE_CONVERSATION: "chatbot_active_conversation",
};

// LocalStorage Utility Functions
const localStorageUtils = {
  // CREATE/UPDATE - Save data to localStorage
  save: (key, data) => {
    try {
      const serializedData = JSON.stringify(data);
      localStorage.setItem(key, serializedData);
      return { success: true };
    } catch (error) {
      console.error(`Error saving to localStorage (${key}):`, error);
      return { success: false, error };
    }
  },

  // READ - Get data from localStorage
  load: (key, defaultValue = null) => {
    try {
      const serializedData = localStorage.getItem(key);
      if (serializedData === null) {
        return defaultValue;
      }
      return JSON.parse(serializedData);
    } catch (error) {
      console.error(`Error loading from localStorage (${key}):`, error);
      return defaultValue;
    }
  },

  // DELETE - Remove data from localStorage
  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return { success: true };
    } catch (error) {
      console.error(`Error removing from localStorage (${key}):`, error);
      return { success: false, error };
    }
  },

  // CLEAR - Clear all chatbot data
  clearAll: () => {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key);
      });
      return { success: true };
    } catch (error) {
      console.error("Error clearing localStorage:", error);
      return { success: false, error };
    }
  },
};

// Custom hook for speech recognition with debounce
const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const isActiveRef = useRef(false);
  const onResultCallbackRef = useRef(null);
  const lastTranscriptRef = useRef("");
  const lastProcessedRef = useRef(0);
  const debounceTimerRef = useRef(null);

  const initializeRecognition = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("Speech Recognition not supported in this browser.");
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // Set to false to avoid duplicate triggers
    recognition.interimResults = false; // Set to false to only get final results
    recognition.lang = "en-US";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log("Speech recognition started");
      setIsListening(true);
      isActiveRef.current = true;
      lastTranscriptRef.current = ""; // Reset on start
    };

    recognition.onend = () => {
      console.log("Speech recognition ended");
      setIsListening(false);
      isActiveRef.current = false;

      // Clear any pending debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      const currentTime = Date.now();

      // Debounce: only process if enough time has passed since last processed transcript
      if (currentTime - lastProcessedRef.current > 500) {
        // 500ms debounce
        console.log("Speech recognized (final):", transcript);

        if (onResultCallbackRef.current) {
          onResultCallbackRef.current(transcript);
        }

        lastProcessedRef.current = currentTime;
        lastTranscriptRef.current = transcript;
      } else {
        console.log("Speech ignored (debounced):", transcript);
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
      isActiveRef.current = false;

      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        console.error("Microphone access denied");
      } else if (event.error === "audio-capture") {
        console.error("No microphone found");
      } else if (event.error === "network") {
        console.error("Network error occurred");
      }

      // Clear any pending debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };

    recognition.onspeechend = () => {
      console.log("Speech ended detected");
      // Auto-stop after silence
      if (recognitionRef.current && isActiveRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (error) {
          console.error("Error stopping on speech end:", error);
        }
      }
    };

    return recognition;
  }, []);

  const stopListening = useCallback(() => {
    isActiveRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error("Error stopping recognition:", error);
      }
    }
    setIsListening(false);

    // Clear auto-stop timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const startListening = useCallback(() => {
    if (isActiveRef.current) {
      console.log("Already listening");
      return;
    }

    if (!recognitionRef.current) {
      recognitionRef.current = initializeRecognition();
      if (!recognitionRef.current) {
        console.error("Failed to initialize speech recognition");
        return;
      }
    }

    try {
      // Stop any ongoing recognition first
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore stop errors
      }

      // Reset state
      lastTranscriptRef.current = "";
      lastProcessedRef.current = 0;

      // Clear any existing timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }

      // Start fresh with delay
      setTimeout(() => {
        try {
          recognitionRef.current.start();
          isActiveRef.current = true;

          // Auto-stop after 10 seconds of listening (safety)
          debounceTimerRef.current = setTimeout(() => {
            if (isActiveRef.current) {
              console.log("Auto-stopping speech recognition after timeout");
              stopListening();
            }
          }, 10000);
        } catch (error) {
          console.error("Error starting recognition:", error);
          // If start fails, reinitialize
          recognitionRef.current = initializeRecognition();
          setTimeout(() => {
            try {
              recognitionRef.current?.start();
              isActiveRef.current = true;

              // Auto-stop after 10 seconds
              debounceTimerRef.current = setTimeout(() => {
                if (isActiveRef.current) {
                  console.log(
                    "Auto-stopping speech recognition after timeout (retry)",
                  );
                  stopListening();
                }
              }, 10000);
            } catch (retryError) {
              console.error("Retry failed:", retryError);
              setIsListening(false);
              isActiveRef.current = false;
            }
          }, 200);
        }
      }, 100);
    } catch (error) {
      console.error("Unexpected error in startListening:", error);
      setIsListening(false);
      isActiveRef.current = false;
    }
  }, [initializeRecognition, stopListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const setOnResultCallback = useCallback((callback) => {
    onResultCallbackRef.current = callback;
  }, []);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore errors
        }
        recognitionRef.current = null;
      }
      isActiveRef.current = false;
      onResultCallbackRef.current = null;

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, []);

  return {
    isListening,
    startListening,
    stopListening,
    toggleListening,
    setOnResultCallback,
  };
};

const OverAllChatBotUI = ({
  isOpen = true,
  onClose = () => {},
  category,
  messages,
}) => {
  const { userData } = useAuth();
  const { openDialog } = useGlobalDialog();
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBy, setFilterBy] = useState("all");
  const [showMessageMenu, setShowMessageMenu] = useState(null);
  const [favoriteConvs, setFavoriteConvs] = useState([]);
  const [pinnedConvs, setPinnedConvs] = useState([]);
  const [archiveConvs, setArchiveConvs] = useState([]);
  const [deletedChats, setDeletedChats] = useState([]);
  const [conversations, setConversations] = useState([
    {
      id: 1,
      title: "New Conversation",
      messages: [],
      timestamp: new Date(Date.now() - 3600000),
      category: "",
      messageCount: 0,
    },
  ]);
  const [activeConversation, setActiveConversation] = useState(1);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamController, setStreamController] = useState(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const [allowedCategories, setAllowedCategories] = useState([]);
  console.log("allowed category", allowedCategories);
  const [selectedCategory, setSelectedCategory] = useState([]);
  const API_URI = import.meta.env.VITE_AI_END_POINT;
  const currentMessages =
    conversations.find((c) => c.id === activeConversation)?.messages || [];

  // Track last speech input to avoid duplicates
  const lastSpeechInputRef = useRef("");

  // Initialize speech recognition
  const { isListening, toggleListening, setOnResultCallback } =
    useSpeechRecognition();

  // Setup speech recognition callback
  useEffect(() => {
    setOnResultCallback((transcript) => {
      console.log("Processing speech transcript:", transcript);

      // Check if this is a duplicate of the last input
      if (transcript === lastSpeechInputRef.current) {
        console.log("Duplicate transcript ignored:", transcript);
        return;
      }

      // Update the input message
      setInputMessage((prev) => {
        let newText = "";
        if (prev.trim() === "") {
          newText = transcript;
        } else {
          // Check if the transcript is already part of the existing text
          // (this can happen with partial/interim results)
          if (!prev.includes(transcript)) {
            newText = prev + " " + transcript;
          } else {
            newText = prev;
          }
        }

        // Store this as the last processed speech
        lastSpeechInputRef.current = transcript;
        return newText;
      });

      // Focus on textarea to show the updated text
      if (textareaRef.current) {
        textareaRef.current.focus();
        // Move cursor to end
        textareaRef.current.selectionStart = textareaRef.current.selectionEnd =
          textareaRef.current.value.length;
      }

      // Auto-stop after successful recognition
      setTimeout(() => {
        toggleListening();
      }, 500);
    });
  }, [setOnResultCallback, toggleListening]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!isDataLoaded) return;
    if (!category && !messages) return;

    const newId = Date.now();

    const botWelcomeMessage = {
      id: Date.now() + 1,
      role: "assistant",
      content: messages || `How can I help you with ${category}?`,
      timestamp: new Date(),
    };

    const newConversation = {
      id: newId,
      title: category ? `${category} ` : "New Conversation",
      messages: [botWelcomeMessage],
      timestamp: new Date(),
      category: category || "",
      messageCount: 1,
      session_id: null,
    };

    setConversations((prev) => [newConversation, ...prev]);
    setActiveConversation(newId);
  }, [category, messages, isDataLoaded]);

  useEffect(() => {
    const loadedConversations = localStorageUtils.load(
      STORAGE_KEYS.CONVERSATIONS,
      [],
    );
    const loadedFavorites = localStorageUtils.load(STORAGE_KEYS.FAVORITES, []);
    const loadedPinned = localStorageUtils.load(STORAGE_KEYS.PINNED, []);
    const loadedArchived = localStorageUtils.load(STORAGE_KEYS.ARCHIVED, []);
    const loadedDeleted = localStorageUtils.load(STORAGE_KEYS.DELETED, []);
    const loadedActiveConv = localStorageUtils.load(
      STORAGE_KEYS.ACTIVE_CONVERSATION,
      null,
    );

    const validConversations = loadedConversations.filter((conv) =>
      conv.messages?.some((msg) => msg.role === "user"),
    );

    // ⭐⭐⭐ IMPORTANT LOGIC ⭐⭐⭐
    // If chatbot is opened without a category → start fresh chat
    if (!category) {
      const newId = Date.now();

      setConversations([
        {
          id: newId,
          title: "New Conversation",
          messages: [],
          timestamp: new Date(),
          category: "",
          messageCount: 0,
          session_id: null,
        },
        ...validConversations, // keep history in sidebar
      ]);

      setActiveConversation(newId);
    } else if (validConversations.length > 0) {
      // Normal restore flow
      setConversations(validConversations);

      const activeExists = validConversations.some(
        (conv) => conv.id === loadedActiveConv,
      );
      setActiveConversation(
        activeExists ? loadedActiveConv : validConversations[0].id,
      );
    } else {
      const newId = Date.now();
      setConversations([
        {
          id: newId,
          title: "New Conversation",
          messages: [],
          timestamp: new Date(),
          category: "",
          messageCount: 0,
          session_id: null,
        },
      ]);
      setActiveConversation(newId);
    }

    setFavoriteConvs(loadedFavorites);
    setPinnedConvs(loadedPinned);
    setArchiveConvs(loadedArchived);
    setDeletedChats(loadedDeleted);

    setIsDataLoaded(true);
  }, [category]);

  useEffect(() => {
    if (!isDataLoaded) return;

    // Only keep conversations where user has sent at least one message
    const conversationsToStore = conversations.filter((conv) =>
      conv.messages?.some((msg) => msg.role === "user"),
    );

    localStorageUtils.save(STORAGE_KEYS.CONVERSATIONS, conversationsToStore);
  }, [conversations, isDataLoaded]);

  // SAVE favorites to localStorage whenever they change
  useEffect(() => {
    if (isDataLoaded) {
      localStorageUtils.save(STORAGE_KEYS.FAVORITES, favoriteConvs);
    }
  }, [favoriteConvs, isDataLoaded]);

  // SAVE pinned to localStorage whenever they change
  useEffect(() => {
    if (isDataLoaded) {
      localStorageUtils.save(STORAGE_KEYS.PINNED, pinnedConvs);
    }
  }, [pinnedConvs, isDataLoaded]);

  // SAVE archived to localStorage whenever they change
  useEffect(() => {
    if (isDataLoaded) {
      localStorageUtils.save(STORAGE_KEYS.ARCHIVED, archiveConvs);
    }
  }, [archiveConvs, isDataLoaded]);

  // SAVE deleted chats to localStorage whenever they change
  useEffect(() => {
    if (isDataLoaded) {
      localStorageUtils.save(STORAGE_KEYS.DELETED, deletedChats);
    }
  }, [deletedChats, isDataLoaded]);

  // SAVE active conversation to localStorage whenever it changes
  useEffect(() => {
    if (isDataLoaded) {
      localStorageUtils.save(
        STORAGE_KEYS.ACTIVE_CONVERSATION,
        activeConversation,
      );
    }
  }, [activeConversation, isDataLoaded]);

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputMessage]);

  useEffect(() => {
    if (userData) {
      allowDocvsCategory();
    }
  }, [userData]);

  const allowDocvsCategory = async () => {
    try {
      const payload = {
        UserName: userData.userName,
      };
      const response = await callSoapService(
        userData.clientURL,
        "DMS_Get_Allowed_DocCategories",
        payload,
      );
      if (Array.isArray(response)) {
        const uniqueCategories = Array.from(
          new Map(response.map((item) => [item.CATEGORY_NAME, item])).values(),
        );
        setAllowedCategories(uniqueCategories);
      } else {
        setAllowedCategories(response);
      }
    } catch (error) {
      openDialog({
        title: "Error",
        destructive: true,
        description: error.message,
        type: "error",
      });
    }
  };

  const handleCategoryToggle = (categoryName) => {
    setSelectedCategory((prev) =>
      prev.includes(categoryName)
        ? prev.filter((c) => c !== categoryName)
        : [...prev, categoryName],
    );
  };

  const simulateStreamingResponse = async (text, signal) => {
    const words = text.split(" ");
    let accumulatedText = "";

    for (const word of words) {
      if (signal.aborted) break;

      accumulatedText += word + " ";

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConversation
            ? {
                ...conv,
                messages: conv.messages.map((msg, idx, arr) =>
                  idx === arr.length - 1 && msg.role === "assistant"
                    ? { ...msg, content: accumulatedText.trim() }
                    : msg,
                ),
              }
            : conv,
        ),
      );

      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  };

  const stopStreaming = () => {
    if (streamController) {
      streamController.abort();
      setStreamController(null);
    }
    setIsStreaming(false);
    setIsLoading(false);
  };

  //   const handleSendMessage = async () => {
  //     debugger;
  //     if (!inputMessage.trim()) return;
  //     if (isLoading) return;
  //     if (!activeConversation) return;

  //     const activeConvObj = conversations.find(
  //       (c) => c.id === activeConversation,
  //     );
  //     const conversationCategory = category || "";

  //     let session_id = activeConvObj?.session_id;

  //     if (!session_id) {
  //       console.log("No session found. Creating new session...");

  //       session_id = await createSession();

  //       if (!session_id) {
  //         console.error("Session creation failed");
  //         return;
  //       }

  //       // Save session into this conversation
  //       setConversations((prev) =>
  //         prev.map((conv) =>
  //           conv.id === activeConversation ? { ...conv, session_id } : conv,
  //         ),
  //       );
  //     }

  //     // Stop previous stream if exists
  //     if (streamController) {
  //       streamController.abort();
  //     }

  //     const userContent = inputMessage.trim();

  //     const userMsg = {
  //       id: Date.now(),
  //       role: "user",
  //       content: userContent,
  //       timestamp: new Date(),
  //     };

  //     const botMsgId = Date.now() + 1;
  //     const botMsg = {
  //       id: botMsgId,
  //       role: "assistant",
  //       content: "",
  //       timestamp: new Date(),
  //     };

  //     setConversations((prev) =>
  //       prev.map((conv) => {
  //         if (conv.id !== activeConversation) return conv;

  //         const isFirstUserMessage =
  //           !conv.messages ||
  //           conv.messages.filter((m) => m.role === "user").length === 0;

  //         return {
  //           ...conv,
  //           messages: [...conv.messages, userMsg, botMsg],
  //           messageCount: conv.messages.length + 2,
  //           title: isFirstUserMessage
  //             ? userContent.slice(0, 30) + (userContent.length > 30 ? "..." : "")
  //             : conv.title,
  //           timestamp: new Date(),
  //         };
  //       }),
  //     );

  //     setInputMessage("");
  //     setIsLoading(true);
  //     setIsStreaming(true);

  //     const controller = new AbortController();
  //     setStreamController(controller);
  //     let answer = "";

  //     if(conversationCategory){
  //       try{
  //         const formData = {
  // query: userContent,
  // session_id: session_id,
  // search_scope: "session",
  // search_method: "hybrid_rrf",
  // include_metadata: true,
  // force_search: false,
  // document_type: "string"
  // }
  //         const response = await axios.post(
  //           `${API_URI}/api/v1/chat/category`,
  //        formData,
  //           {
  //             headers: {
  //               "user-id": "harish@demo.com",
  //               "client-id": "demo.com",
  //               "ngrok-skip-browser-warning": "true",
  //             },
  //           },
  //         );
  //              if (res?.data.answer) {
  //         answer = res?.data.answer.trim() || "No response received.";
  //       } else {
  //         answer = res?.data.trim() || "No response received.";
  //       }
  //     } catch (error) {
  //       if (axios.isCancel(error)) {
  //         console.log("Request cancelled");
  //         return;
  //       }

  //       console.error("API Error:", error);
  //       answer = "Sorry, something went wrong while fetching the response.";
  //     }

  //     try {
  //       await simulateStreamingResponse(answer, controller.signal);
  //     } catch (error) {
  //       if (error.name === "AbortError") {
  //         console.log("Streaming aborted");
  //       } else {
  //         console.error("Streaming error:", error);
  //       }
  //     } finally {
  //       if (!controller.signal.aborted) {
  //         setIsLoading(false);
  //         setIsStreaming(false);
  //         setStreamController(null);
  //       }
  //     }
  //       }catch(error){
  //         console.log(error);
  //       }
  //     }
  //     else{
  //           const formData = {
  //       query: userContent,
  //       session_id: session_id,
  //       search_scope: "global",
  //       search_method: "hybrid_rrf",
  //       include_metadata: true,
  //       force_search: false,
  //       document_type: "",
  //     };

  //     try {
  //       const res = await axios.post(`${API_URI}/api/v1/chat/global`, formData, {
  //         headers: {
  //           "user-id": "harish@demo.com",
  //           "client-id": "demo.com",
  //           "ngrok-skip-browser-warning": "true",
  //         },
  //         signal: controller.signal,
  //       });

  //       if (res?.data.answer) {
  //         answer = res?.data.answer.trim() || "No response received.";
  //       } else {
  //         answer = res?.data.trim() || "No response received.";
  //       }
  //     } catch (error) {
  //       if (axios.isCancel(error)) {
  //         console.log("Request cancelled");
  //         return;
  //       }

  //       console.error("API Error:", error);
  //       answer = "Sorry, something went wrong while fetching the response.";
  //     }

  //     try {
  //       await simulateStreamingResponse(answer, controller.signal);
  //     } catch (error) {
  //       if (error.name === "AbortError") {
  //         console.log("Streaming aborted");
  //       } else {
  //         console.error("Streaming error:", error);
  //       }
  //     } finally {
  //       if (!controller.signal.aborted) {
  //         setIsLoading(false);
  //         setIsStreaming(false);
  //         setStreamController(null);
  //       }
  //     }
  //     }

  //   };

  const handleSendMessage = async () => {
    debugger;
    if (!inputMessage.trim()) return;
    if (isLoading) return;
    if (!activeConversation) return;

    const activeConvObj = conversations.find(
      (c) => c.id === activeConversation,
    );
    const conversationCategory = category || "";

    let session_id = activeConvObj?.session_id;

    if (!session_id) {
      console.log("No session found. Creating new session...");

      session_id = await createSession();

      if (!session_id) {
        console.error("Session creation failed");
        return;
      }

      // Save session into this conversation
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConversation ? { ...conv, session_id } : conv,
        ),
      );
    }

    // Stop previous stream if exists
    if (streamController) {
      streamController.abort();
    }

    const userContent = inputMessage.trim();

    const userMsg = {
      id: Date.now(),
      role: "user",
      content: userContent,
      timestamp: new Date(),
    };

    const botMsgId = Date.now() + 1;
    const botMsg = {
      id: botMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
    };

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== activeConversation) return conv;

        const isFirstUserMessage =
          !conv.messages ||
          conv.messages.filter((m) => m.role === "user").length === 0;

        return {
          ...conv,
          messages: [...conv.messages, userMsg, botMsg],
          messageCount: conv.messages.length + 2,
          title: isFirstUserMessage
            ? userContent.slice(0, 30) + (userContent.length > 30 ? "..." : "")
            : conv.title,
          timestamp: new Date(),
        };
      }),
    );

    setInputMessage("");
    setIsLoading(true);
    setIsStreaming(true);

    const controller = new AbortController();
    setStreamController(controller);
    let answer = "";

    // Helper function to make API call
    const makeApiCall = async (endpoint, formData) => {
      debugger;
      try {
        const response = await axios.post(endpoint, formData, {
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
          signal: controller.signal,
        });

        if (response?.data?.answer) {
          return response.data.answer.trim() || "No response received.";
        } else if (response?.data) {
          return response.data.trim() || "No response received.";
        } else {
          return "No response received.";
        }
      } catch (error) {
        if (axios.isCancel(error)) {
          console.log("Request cancelled");
          throw error;
        }
        console.error("API Error:", error);
        return "Sorry, something went wrong while fetching the response.";
      }
    };

    try {
      if (conversationCategory) {
        const formData = {
          user_id: userData.userEmail,
          organization_id: userData.domain,
          document_scope: "organization",
          search_method: "hybrid",
          llm_provider: "openai",
          llm_model: "gpt-4o-mini",
          query: userContent,
          filters: {
            doc_types: conversationCategory
              ? [conversationCategory]
              : selectedCategory,
            // "product": "dms",
            // "module": "string",
            // "form": "string",
            // "year": 0
          },
          top_k: 12,
        };
        answer = await makeApiCall(`${API_URI}/v1/query`, formData);
      } else {
        const formData = {
          user_id: userData.userEmail,
          organization_id: userData.domain,
          document_scope: "organization",
          search_method: "hybrid",
          llm_provider: "openai",
          llm_model: "gpt-4o-mini",
          query: userContent,
          filters: {
            doc_types: selectedCategory,
            // "product": "dms",
            // "module": "string",
            // "form": "string",
            // "year": 0
          },
          top_k: 12,
        };
        answer = await makeApiCall(`${API_URI}/v1/query`, formData);
      }

      // Stream the response
      await simulateStreamingResponse(answer, controller.signal);
    } catch (error) {
      if (error.name === "AbortError" || axios.isCancel(error)) {
        console.log("Request cancelled");
      } else {
        console.error("Streaming error:", error);
        // Update the bot message with error
        setConversations((prev) =>
          prev.map((conv) => {
            if (conv.id !== activeConversation) return conv;

            const updatedMessages = conv.messages.map((msg) =>
              msg.id === botMsgId
                ? {
                    ...msg,
                    content: "Error: Failed to get response. Please try again.",
                  }
                : msg,
            );

            return {
              ...conv,
              messages: updatedMessages,
            };
          }),
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
        setIsStreaming(false);
        setStreamController(null);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const createSession = async () => {
    try {
      debugger;
      const response = await axios.post(
        `${API_URI}/v1/session/create`,
        {
          user_id: userData.userEmail,
          organization_id: userData.domain,
        },
        {
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        },
      );
      return response?.data?.session_id || null;
    } catch (error) {
      console.error("Session creation failed:", error);
      return null;
    }
  };

  const startNewConversation = async () => {
    const newId = Date.now();

    const session_id = await createSession(); // ⭐ CREATE SESSION HERE

    const newConv = {
      id: newId,
      title: "New Conversation",
      messages: [],
      timestamp: new Date(),
      category: "",
      messageCount: 0,
      session_id, // ⭐ STORE SESSION
    };

    setConversations((prev) => [newConv, ...prev]);
    setActiveConversation(newId);
    setInputMessage("");
  };

  const handleClearAllChats = () => {
    // Clear everything from state
    setConversations([]);
    setFavoriteConvs([]);
    setPinnedConvs([]);
    setArchiveConvs([]);
    setDeletedChats([]);

    // Remove all chatbot data from localStorage
    localStorageUtils.clearAll();

    // Create a fresh new empty conversation
    const newId = Date.now();
    const newConversation = {
      id: newId,
      title: "New Conversation",
      messages: [],
      timestamp: new Date(),
      category: "",
      messageCount: 0,
      session_id: null,
    };

    setConversations([newConversation]);
    setActiveConversation(newId);
  };

  const deleteConversation = (id) => {
    // Find the conversation to delete
    const conversationToDelete = conversations.find((c) => c.id === id);

    if (conversationToDelete) {
      // Add to deleted chats with deletion timestamp
      setDeletedChats((prev) => [
        ...prev,
        {
          ...conversationToDelete,
          deletedAt: new Date().toISOString(),
        },
      ]);
    }

    // Remove from conversations
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== id);

      // If this was the active conversation and there are other conversations,
      // set active to the first one
      if (activeConversation === id && filtered.length > 0) {
        setActiveConversation(filtered[0].id);
      }
      // If there are no conversations left, don't automatically create a new one
      // Let the user click "New Chat" button to create one
      else if (filtered.length === 0) {
        // Only create a new conversation if this was the last one being deleted
        // and we need to have at least one conversation
        const newId = Date.now();
        const newConv = {
          id: newId,
          title: "New Conversation",
          messages: [],
          timestamp: new Date(),
          category: "",
          messageCount: 0,
        };
        setActiveConversation(newId);
        return [newConv];
      }

      return filtered;
    });

    // Remove from favorites, pinned, and archived
    setFavoriteConvs((prev) => prev.filter((fav) => fav !== id));
    setPinnedConvs((prev) => prev.filter((pin) => pin !== id));
    setArchiveConvs((prev) => prev.filter((arch) => arch !== id));
  };

  // Restore a deleted conversation
  const restoreConversation = (id) => {
    const conversationToRestore = deletedChats.find((c) => c.id === id);

    if (conversationToRestore) {
      // Remove deletedAt timestamp and add back to conversations
      const { deletedAt, ...restoredConv } = conversationToRestore;
      setConversations((prev) => [restoredConv, ...prev]);

      // Remove from deleted chats
      setDeletedChats((prev) => prev.filter((c) => c.id !== id));
    }
  };

  // Permanently delete a conversation
  const permanentlyDeleteConversation = (id) => {
    setDeletedChats((prev) => prev.filter((c) => c.id !== id));
  };

  // Clear all deleted chats
  const clearAllDeletedChats = () => {
    setDeletedChats([]);
  };

  const startEdit = (conv) => {
    setEditingId(conv.id);
    setEditTitle(conv.title);
    setShowMessageMenu(null);
  };

  const saveEdit = () => {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === editingId ? { ...conv, title: editTitle } : conv,
      ),
    );
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
  };

  const toggleFavorite = (id) => {
    setFavoriteConvs((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id],
    );
    setShowMessageMenu(null);
  };

  const togglePin = (id) => {
    setPinnedConvs((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
    setShowMessageMenu(null);
  };

  const toggleArchive = (id) => {
    setArchiveConvs((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );
    setShowMessageMenu(null);
  };

  const shareConversation = (id) => {
    navigator.clipboard.writeText(
      `Check out my conversation: ${window.location.origin}/chat/${id}`,
    );
    alert("Conversation link copied to clipboard!");
    setShowMessageMenu(null);
  };

  const copyMessage = (content) => {
    navigator.clipboard.writeText(content);
  };

  const exportChat = () => {
    const conv = conversations.find((c) => c.id === activeConversation);
    if (!conv) return;

    const chatText = conv.messages
      .map((m) => `${m.role === "user" ? "You" : "AI"}: ${m.content}`)
      .join("\n\n");

    const blob = new Blob([chatText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${conv.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAllChats = () => {
    // Get only valid conversations (same rule you use for saving)
    const allConversations = conversations.filter((conv) =>
      conv.messages?.some((msg) => msg.role === "user"),
    );

    if (!allConversations.length) {
      openDialog({
        title: "No chats available to export.",
        description: "There are no chats available to export.",
        destructive: true,
      });
      return;
    }

    let fullExportText = "📁 iStreams AI - Chat Export\n";
    fullExportText += "=====================================\n\n";

    allConversations.forEach((conv, index) => {
      fullExportText += `🧠 Conversation ${index + 1}: ${conv.title}\n`;
      fullExportText += `Date: ${new Date(conv.timestamp).toLocaleString()}\n`;
      fullExportText += "-------------------------------------\n";

      conv.messages.forEach((msg) => {
        const sender = msg.role === "user" ? "You" : "AI";
        fullExportText += `${sender}: ${msg.content}\n\n`;
      });

      fullExportText += "\n=====================================\n\n";
    });

    const blob = new Blob([fullExportText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `iStreams_AI_All_Chats.txt`;
    a.click();

    URL.revokeObjectURL(url);
  };

  const filteredConversations = conversations
    .filter((conv) => {
      const matchesSearch = conv.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesFilter =
        filterBy === "all" ||
        (filterBy === "favorites" && favoriteConvs.includes(conv.id)) ||
        (filterBy === "pinned" && pinnedConvs.includes(conv.id)) ||
        (filterBy === "archived" && archiveConvs.includes(conv.id));
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (pinnedConvs.includes(a.id) && !pinnedConvs.includes(b.id)) return -1;
      if (!pinnedConvs.includes(a.id) && pinnedConvs.includes(b.id)) return 1;
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

  const getRelativeTime = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  // Handle mic click
  const handleMicClick = () => {
    try {
      console.log("Mic clicked, current listening state:", isListening);
      toggleListening();
    } catch (error) {
      console.error("Error toggling microphone:", error);
      alert(
        "Could not access microphone. Please check permissions and try again.",
      );
    }
  };

  // Stop listening when component unmounts or chat closes
  useEffect(() => {
    return () => {
      // Cleanup is handled in the custom hook
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 pointer-events-none">
      <div
        className={`flex flex-col bg-white dark:bg-slate-900 rounded-2xl z-999999 shadow-2xl transition-all duration-300 pointer-events-auto
  ${
    isMinimized
      ? "fixed bottom-2 right-2 w-80 h-16 z-999999"
      : isMaximized
        ? `w-[calc(100vw-50vw)] h-[calc(100vh-5vh)] fixed bottom-2 right-2 z-999999 `
        : "w-full max-w-6xl h-[95vh]"
  }
`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-cyan-600 via-blue-600 to-blue-600 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-white/20 rounded-lg transition-all"
              title={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              <Menu size={18} className="text-white" />
            </button>
            <div className="flex flex-col">
              <span className="text-white font-semibold text-sm leading-tight">
                iStreams AI
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {isMinimized ? (
              <button
                onClick={() => setIsMinimized(false)}
                className="p-2 hover:bg-white/20 rounded-lg transition-all"
                title="Restore"
              >
                <Maximize2 size={16} className="text-white" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => setIsMaximized(!isMaximized)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-all"
                  title={isMaximized ? "Restore" : "Maximize"}
                >
                  {isMaximized ? (
                    <Minimize2 size={16} className="text-white" />
                  ) : (
                    <Maximize2 size={16} className="text-white" />
                  )}
                </button>

                <button
                  onClick={() => setIsMinimized(true)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-all"
                  title="Minimize"
                >
                  <Minimize2 size={16} className="text-white" />
                </button>
              </>
            )}

            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-all"
              title="Close"
            >
              <X size={16} className="text-white" />
            </button>
          </div>
        </div>

        {!isMinimized && (
          <div className="flex flex-1 overflow-hidden">
            {/* Sidebar */}
            <div
              className={`flex flex-col border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 transition-all duration-300 ${
                isSidebarOpen ? "w-72" : "w-0"
              } overflow-hidden`}
            >
              {/* New Chat Button */}
              <div className="p-2 border-b border-slate-200 dark:border-slate-800">
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search chats..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-900 dark:text-slate-100 placeholder-slate-400"
                  />
                </div>
              </div>

              {/* Search and Filter */}
              <div className="p-1 border-b border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex gap-1">
                  <Button
                    onClick={() => setFilterBy("all")}
                    className={`flex-1 rounded-lg text-xs h-6 font-medium transition-all ${
                      filterBy === "all"
                        ? "bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    All
                  </Button>
                  <Button
                    onClick={() => setFilterBy("favorites")}
                    className={`flex-1 flex items-center h-6 justify-center gap-1 rounded-lg text-xs font-medium transition-all ${
                      filterBy === "favorites"
                        ? "bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    <Star size={12} />
                    Favorites
                  </Button>
                  <Button
                    onClick={() => setFilterBy("pinned")}
                    className={`flex-1 flex items-center h-6 justify-center gap-1 rounded-lg text-xs font-medium transition-all ${
                      filterBy === "pinned"
                        ? "bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    <Pin size={12} />
                    Pinned
                  </Button>

                  <Button
                    onClick={startNewConversation}
                    className="flex-1 items-center h-6 justify-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:shadow-lg hover:shadow-indigo-500/30 transition-all text-sm font-medium group"
                    title="New Chat"
                  >
                    <Plus
                      size={12}
                      className="group-hover:rotate-90 transition-transform"
                    />
                  </Button>
                </div>
              </div>

              {/* Chat List with Collapsible Section */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-1">
                  <div className="">
                    {filteredConversations.map((conv) => (
                      <div
                        key={conv.id}
                        onClick={() => {
                          setActiveConversation(conv.id);
                          setShowMessageMenu(null);
                        }}
                        className={`group relative p-2 rounded-lg cursor-pointer transition-all ${
                          activeConversation === conv.id
                            ? "bg-slate-200 dark:bg-slate-700 shadow-sm"
                            : "hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {editingId === conv.id ? (
                            <div className="flex-1 flex items-center gap-1">
                              <Input
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") saveEdit();
                                  if (e.key === "Escape") cancelEdit();
                                }}
                                className="flex-1 bg-white dark:bg-slate-700 text-xs px-2 py-1 rounded outline-none border border-cyan-500 text-slate-900 dark:text-slate-100"
                                autoFocus
                              />
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  saveEdit();
                                }}
                                className="text-green-500 hover:text-green-400 p-1 bg-green-100 hover:bg-green-200 rounded"
                              >
                                <Check size={14} />
                              </Button>
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  cancelEdit();
                                }}
                                className="text-red-500 hover:text-red-400 p-1 bg-red-100 hover:bg-red-200 rounded"
                              >
                                <X size={14} />
                              </Button>
                            </div>
                          ) : (
                            <>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-1">
                                  <div className="flex items-center gap-1">
                                    {pinnedConvs.includes(conv.id) && (
                                      <Pin
                                        size={14}
                                        className="text-cyan-500 mt-1 flex-shrink-0"
                                      />
                                    )}
                                    <p className="text-xs line-clamp-1 px-2 mt-1 text-slate-900 dark:text-slate-100 truncate leading-tight">
                                      {conv.title}
                                    </p>
                                  </div>
                                  {favoriteConvs.includes(conv.id) && (
                                    <Star
                                      size={14}
                                      className="text-yellow-500 mt-1 fill-yellow-500 flex-shrink-0"
                                    />
                                  )}
                                </div>
                              </div>

                              <div className="relative">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setShowMessageMenu(
                                      showMessageMenu === conv.id
                                        ? null
                                        : conv.id,
                                    );
                                  }}
                                  className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors opacity-0 group-hover:opacity-100"
                                  title="More options"
                                >
                                  <Ellipsis
                                    size={14}
                                    className="text-black dark:text-slate-300"
                                  />
                                </button>

                                {showMessageMenu === conv.id && (
                                  <div className="absolute right-0 top-full mt-1 z-10 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleFavorite(conv.id);
                                      }}
                                      className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm text-slate-700 dark:text-slate-300 transition-colors"
                                    >
                                      <Star
                                        size={14}
                                        className={
                                          favoriteConvs.includes(conv.id)
                                            ? "text-yellow-500 fill-yellow-500"
                                            : "text-slate-400"
                                        }
                                      />
                                      {favoriteConvs.includes(conv.id)
                                        ? "Remove from Favorites"
                                        : "Add to Favorites"}
                                    </button>

                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        startEdit(conv);
                                      }}
                                      className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm text-slate-700 dark:text-slate-300 transition-colors"
                                    >
                                      <Edit2 size={14} />
                                      Rename
                                    </button>

                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        togglePin(conv.id);
                                      }}
                                      className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm text-slate-700 dark:text-slate-300 transition-colors"
                                    >
                                      <Pin
                                        size={14}
                                        className={
                                          pinnedConvs.includes(conv.id)
                                            ? "text-indigo-500"
                                            : "text-slate-400"
                                        }
                                      />
                                      {pinnedConvs.includes(conv.id)
                                        ? "Unpin chat"
                                        : "Pin chat"}
                                    </button>

                                    <div className="border-t border-slate-200 dark:border-slate-700" />

                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteConversation(conv.id);
                                      }}
                                      className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-sm text-red-500 transition-colors"
                                    >
                                      <Trash2 size={14} />
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    ))}

                    {filteredConversations.length === 0 && (
                      <div className="text-center py-8 px-4">
                        <MessageSquare
                          size={32}
                          className="mx-auto text-slate-300 dark:text-slate-700 mb-2"
                        />
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          No chats found
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Stats Section */}
                <div className="p-3 mx-2 mt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950/30 dark:to-blue-950/30 rounded-lg">
                      <div className="flex items-center gap-1 mb-1">
                        <TrendingUp
                          size={12}
                          className="text-cyan-600 dark:text-cyan-400"
                        />
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          Total Chats
                        </span>
                      </div>
                      <p className="text-lg font-bold text-cyan-600 dark:text-cyan-400">
                        {conversations.length}
                      </p>
                    </div>
                    <div className="p-2 bg-gradient-to-br from-blue-50 to-blue-50 dark:from-blue-950/30 dark:to-blue-950/30 rounded-lg">
                      <div className="flex items-center gap-1 mb-1">
                        <Zap
                          size={12}
                          className="text-blue-600 dark:text-blue-400"
                        />
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          Messages
                        </span>
                      </div>
                      <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                        {conversations.reduce(
                          (sum, c) => sum + c.messageCount,
                          0,
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* User Profile */}
              <div className="p-1 border-t border-slate-200 dark:border-slate-800">
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                      <User size={16} className="text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {userData?.userName || "User Account"}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {userData?.userEmail || "user@example.com"}
                      </p>
                    </div>
                    <ChevronDown
                      size={14}
                      className={`text-slate-400 transition-transform ${
                        showUserMenu ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {showUserMenu && (
                    <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                      <button className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm text-slate-700 dark:text-slate-300">
                        <Settings size={14} />
                        Settings
                      </button>
                      <button
                        onClick={exportAllChats}
                        className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm text-slate-700 dark:text-slate-300"
                      >
                        <Download size={14} />
                        Export Data
                      </button>
                      <button
                        onClick={handleClearAllChats}
                        className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-sm text-red-500"
                      >
                        <Trash2 size={14} />
                        Clear All Chats
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
              {/* Chat Header */}
              <div className="px-4 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
                      <Bot size={15} className="text-white" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {category ? "Ask AI - " : ""}{" "}
                        {conversations.find((c) => c.id === activeConversation)
                          ?.title || "Chat"}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={exportChat}
                      className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-all"
                      title="Export chat"
                    >
                      <Download
                        size={16}
                        className="text-slate-600 dark:text-slate-400"
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {currentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                        <Bot size={16} className="text-white" />
                      </div>
                    )}

                    <div
                      className={`flex flex-col max-w-[75%] group ${
                        msg.role === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <div className="relative">
                        <div
                          className={`px-4 py-2.5 rounded-2xl ${
                            msg.role === "user"
                              ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-indigo-500/20"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">
                            {msg.content}
                            {msg.id ===
                              currentMessages[currentMessages.length - 1]?.id &&
                              msg.role === "assistant" &&
                              isLoading &&
                              !msg.content && (
                                <div className="relative flex items-center gap-2">
                                  <span className="flex gap-1 ml-1">
                                    <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" />
                                    <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                                    <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                                  </span>
                                </div>
                              )}
                          </p>
                        </div>

                        {/* Message Actions */}
                        <div
                          className={`absolute top-0 ${
                            msg.role === "user" ? "-left-10" : "-right-10"
                          } opacity-0 group-hover:opacity-100 transition-opacity flex gap-1`}
                        >
                          {msg.role === "assistant" &&
                          msg.id ===
                            currentMessages[currentMessages.length - 1]?.id &&
                          isStreaming ? (
                            <button
                              onClick={stopStreaming}
                              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-all"
                              title="Stop streaming"
                            >
                              <StopCircle
                                size={14}
                                className="text-red-500 dark:text-red-400"
                              />
                            </button>
                          ) : (
                            <button
                              onClick={() => copyMessage(msg.content)}
                              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-all"
                              title="Copy message"
                            >
                              <Copy
                                size={14}
                                className="text-slate-600 dark:text-slate-400"
                              />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-1 px-1">
                        <span className="text-xs text-slate-400">
                          {msg.timestamp
                            ? new Date(msg.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : new Date().toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                        </span>
                      </div>
                    </div>

                    {msg.role === "user" && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                        <User size={16} className="text-white" />
                      </div>
                    )}
                  </div>
                ))}

                {currentMessages.length === 0 && (
                  <>
                    <div className="flex flex-col items-center justify-center text-center mt-28 space-y-2">
                      <h1 className="text-2xl font-extralight font-mono text-slate-900 dark:text-slate-100">
                        <TypingText
                          text={`Hello, ${userData?.userName || "User"}!!`}
                        />
                      </h1>
                    </div>

                    <div className="flex items-center w-full">
                      <div className=" border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                        <div
                          className="flex items-center gap-2 px-3 py-2 
                rounded-l-full rounded-r-none
                border border-r-0 border-slate-300  dark:border-slate-700 
                bg-white dark:bg-slate-800 shadow-sm "
                        >
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "rounded-full border-none bg-transparent shadow-none hover:bg-transparent dark:hover:bg-transparent dark:bg-transparent",
                                  "flex items-center transition-all duration-200",
                                  !isMinimized && !isMaximized
                                    ? "h-10 px-0 gap-2 w-auto"
                                    : "h-10 w-10 p-0 justify-center",
                                  category
                                    ? "pointer-events-none opacity-100"
                                    : "",
                                )}
                                // disabled={category}
                              >
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-md hover:rotate-180 transition-all duration-200">
                                  <Plus size={18} className="text-white" />
                                </div>
                                {!isMinimized && !isMaximized && (
                                  <span className="text-sm font-bold text-slate-500 dark:text-slate-300 whitespace-nowrap">
                                    {selectedCategory.length > 0
                                      ? selectedCategory.length > 1
                                        ? `${selectedCategory.length} Categories`
                                        : selectedCategory[0]
                                      : category || "Select categories"}
                                  </span>
                                )}
                              </Button>
                            </PopoverTrigger>

                            <PopoverContent className="md:w-56 w-full p-0">
                              <Command>
                                <CommandInput
                                  placeholder="Search categories..."
                                  className="h-9"
                                />
                                <CommandList>
                                  <CommandEmpty>
                                    No categories found.
                                  </CommandEmpty>

                                  <CommandGroup>
                                    {allowedCategories?.map((category) => (
                                      <CommandItem
                                        key={category.CATEGORY_NAME}
                                        value={category.CATEGORY_NAME}
                                        onSelect={() =>
                                          handleCategoryToggle(
                                            category.CATEGORY_NAME,
                                          )
                                        }
                                      >
                                        {category.DISPLAY_NAME}
                                        <Check
                                          className={cn(
                                            "ml-auto h-4 w-4",
                                            selectedCategory.includes(
                                              category.CATEGORY_NAME,
                                            )
                                              ? "opacity-100"
                                              : "opacity-0",
                                          )}
                                        />
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>

                      <div className="flex-1 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                        <div
                          className="flex items-center gap-2 px-3 py-2 
                rounded-r-full rounded-l-none
                border border-slate-300 dark:border-slate-700 
                bg-white dark:bg-slate-800 shadow-sm w-full"
                        >
                          <textarea
                            ref={textareaRef}
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyDown={handleKeyPress}
                            placeholder="Ask anything..."
                            disabled={isLoading}
                            rows={1}
                            className="flex-1 resize-none bg-transparent outline-none text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 max-h-32 py-2"
                          />

                          <button
                            onClick={handleMicClick}
                            className={`flex items-center justify-center w-9 h-9 rounded-full transition ${
                              isListening
                                ? "bg-red-500 text-white animate-pulse"
                                : "hover:bg-slate-100 dark:hover:bg-slate-700"
                            }`}
                            title={
                              isListening
                                ? "Listening... Click to stop"
                                : "Voice input"
                            }
                          >
                            <Mic size={18} />
                          </button>

                          <button
                            onClick={
                              isStreaming ? stopStreaming : handleSendMessage
                            }
                            disabled={
                              (!inputMessage.trim() && !isStreaming) ||
                              (isLoading && !isStreaming)
                            }
                            className={`flex items-center justify-center w-10 h-10 rounded-full transition ${
                              isStreaming
                                ? "bg-red-500 hover:bg-red-600"
                                : "bg-black dark:bg-white hover:opacity-90"
                            } disabled:opacity-50`}
                            title={isStreaming ? "Stop" : "Send"}
                          >
                            {isStreaming ? (
                              <StopCircle className="text-white" size={18} />
                            ) : isLoading ? (
                              <RefreshCw
                                className="animate-spin text-white dark:text-black"
                                size={18}
                              />
                            ) : (
                              <Send
                                className="text-white dark:text-black"
                                size={18}
                              />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {isListening && (
                  <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 z-50">
                    <div className="relative">
                      {/* Animated background effect */}
                      <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-3xl blur-xl opacity-20 animate-pulse" />

                      {/* Main container */}
                      <div className="relative p-8 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/30 dark:border-slate-700/50 shadow-2xl">
                        <div className="text-center">
                          {/* Logo/Icon with animation */}
                          <div className="relative inline-block">
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full blur-lg animate-pulse" />
                            <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-xl">
                              <div className="absolute inset-2 rounded-full bg-gradient-to-br from-white/20 to-transparent" />
                              <svg
                                className="w-10 h-10 text-white animate-pulse"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                />
                              </svg>
                            </div>

                            {/* Outer ring animation */}
                            <div className="absolute -inset-2 border-2 border-cyan-400/30 rounded-full animate-spin-slow" />
                          </div>

                          {/* Title */}
                          <h1 className="mt-6 text-4xl font-bold bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
                            iStreams AI
                          </h1>

                          {/* Subtitle */}
                          <p className="mt-2 text-slate-600 dark:text-slate-400 text-lg font-medium">
                            Intelligent Stream Processing
                          </p>

                          {/* Loading animation */}
                          <div className="mt-8 flex flex-col items-center">
                            <div className="flex items-center space-x-2">
                              <div className="w-3 h-3 rounded-full bg-cyan-500 animate-bounce [animation-delay:-0.3s]" />
                              <div className="w-3 h-3 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]" />
                              <div className="w-3 h-3 rounded-full bg-purple-500 animate-bounce" />
                            </div>
                            <p className="mt-3 text-sm text-slate-500 dark:text-slate-500 font-medium">
                              Initializing AI engine...
                            </p>
                          </div>

                          {/* Stats/Info chips */}
                          <div className="mt-8 flex justify-center gap-3">
                            <div className="px-4 py-2 rounded-full bg-cyan-100/50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-800">
                              <span className="text-sm font-medium text-cyan-700 dark:text-cyan-300">
                                🔥 Real-time Processing
                              </span>
                            </div>
                            <div className="px-4 py-2 rounded-full bg-blue-100/50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                ⚡ Powered by AI
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Floating particles */}
                      <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-cyan-400/40 rounded-full animate-float" />
                      <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-blue-400/40 rounded-full animate-float [animation-delay:1s]" />
                      <div className="absolute bottom-1/4 right-1/3 w-3 h-3 bg-purple-400/30 rounded-full animate-float [animation-delay:2s]" />
                    </div>
                  </div>
                )}

                {isLoading && !isStreaming && (
                  <div className="flex gap-3 justify-start items-end">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg animate-pulse">
                      <Bot size={16} className="text-white" />
                    </div>

                    <div className="relative px-5 py-3 rounded-2xl bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[shimmer_2s_infinite]" />

                      <div className="relative flex items-center gap-2">
                        <Sparkles
                          size={14}
                          className="text-cyan-500 animate-pulse"
                        />
                        <span className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                          AI is thinking
                        </span>
                        <span className="flex gap-1 ml-1">
                          <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" />
                          <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                          <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {currentMessages.length > 0 && (
                <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <div className="flex items-center w-full">
                    <div className=" border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <div
                        className="flex items-center gap-2 px-3 py-2 
                rounded-l-full rounded-r-none
                border border-r-0 border-slate-300  dark:border-slate-700 
                bg-white dark:bg-slate-800 shadow-sm "
                      >
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "rounded-full border-none bg-transparent shadow-none hover:bg-transparent dark:hover:bg-transparent dark:bg-transparent",
                                "flex items-center transition-all duration-200",
                                !isMinimized && !isMaximized
                                  ? "h-10 px-0 gap-2 w-auto"
                                  : "h-10 w-10 p-0 justify-center",
                                category
                                  ? "pointer-events-none opacity-100"
                                  : "",
                              )}
                              // disabled={category}
                            >
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-md  hover:rotate-180 transition-all duration-200">
                                <Plus size={18} className="text-white" />
                              </div>
                              {!isMinimized && !isMaximized && (
                                <span className="text-sm font-bold text-slate-500 dark:text-slate-300 whitespace-nowrap">
                                  {selectedCategory.length > 0
                                    ? selectedCategory.length > 1
                                      ? `${selectedCategory.length} Categories`
                                      : selectedCategory[0]
                                    : category || "Select categories"}
                                </span>
                              )}
                            </Button>
                          </PopoverTrigger>

                          <PopoverContent className="md:w-56 w-full p-0">
                            <Command>
                              <CommandInput
                                placeholder="Search categories..."
                                className="h-9"
                              />
                              <CommandList>
                                <CommandEmpty>
                                  No categories found.
                                </CommandEmpty>

                                <CommandGroup>
                                  {allowedCategories?.map((category) => (
                                    <CommandItem
                                      key={category.CATEGORY_NAME}
                                      value={category.CATEGORY_NAME}
                                      onSelect={() =>
                                        handleCategoryToggle(
                                          category.CATEGORY_NAME,
                                        )
                                      }
                                    >
                                      {category.DISPLAY_NAME}
                                      <Check
                                        className={cn(
                                          "ml-auto h-4 w-4",
                                          selectedCategory.includes(
                                            category.CATEGORY_NAME,
                                          )
                                            ? "opacity-100"
                                            : "opacity-0",
                                        )}
                                      />
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    <div className="flex-1 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <div
                        className="flex items-center gap-2 px-3 py-2 
                rounded-r-full rounded-l-none
                border border-slate-300 dark:border-slate-700 
                bg-white dark:bg-slate-800 shadow-sm w-full"
                      >
                        <textarea
                          ref={textareaRef}
                          value={inputMessage}
                          onChange={(e) => setInputMessage(e.target.value)}
                          onKeyDown={handleKeyPress}
                          placeholder="Ask anything..."
                          disabled={isLoading}
                          rows={1}
                          className="flex-1 resize-none bg-transparent outline-none text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 max-h-32 py-2"
                        />

                        <button
                          onClick={handleMicClick}
                          className={`flex items-center justify-center w-9 h-9 rounded-full transition ${
                            isListening
                              ? "bg-red-500 text-white animate-pulse"
                              : "hover:bg-slate-100 dark:hover:bg-slate-700"
                          }`}
                          title={
                            isListening
                              ? "Listening... Click to stop"
                              : "Voice input"
                          }
                        >
                          <Mic size={18} />
                        </button>

                        <button
                          onClick={
                            isStreaming ? stopStreaming : handleSendMessage
                          }
                          disabled={
                            (!inputMessage.trim() && !isStreaming) ||
                            (isLoading && !isStreaming)
                          }
                          className={`flex items-center justify-center w-10 h-10 rounded-full transition ${
                            isStreaming
                              ? "bg-red-500 hover:bg-red-600"
                              : "bg-black dark:bg-white hover:opacity-90"
                          } disabled:opacity-50`}
                          title={isStreaming ? "Stop" : "Send"}
                        >
                          {isStreaming ? (
                            <StopCircle className="text-white" size={18} />
                          ) : isLoading ? (
                            <RefreshCw
                              className="animate-spin text-white dark:text-black"
                              size={18}
                            />
                          ) : (
                            <Send
                              className="text-white dark:text-black"
                              size={18}
                            />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OverAllChatBotUI;
