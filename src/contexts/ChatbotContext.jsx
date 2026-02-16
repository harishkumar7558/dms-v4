
import { createContext, useCallback, useContext, useEffect, useState } from "react";

// Create context
const ChatbotContext = createContext(null);

// Default chatbot state
const defaultChatbotData = {
    rawdata: null,
    dashboardId: null,
    chartNo: null,
    chartTitle: "",
    source: "",
    isOpen: false,
    eventHeaders: [],
    eventData: [],
    selectedLayout: null,
    chartFilterDisplays: [],
    chartFilters: [],
    chartXAxiss: [],
    chartYAxiss: [],
    chartType: "",
    popupOpen: false,
    aiAnswer: "",
    filteredAiData: []
};

export const ChatbotProvider = ({ children }) => {
    const [chatbotData, setChatbotData] = useState(defaultChatbotData);
    const [loading, setLoading] = useState(true);

    // Load from localStorage on app start
    useEffect(() => {
        const storedData = localStorage.getItem("chatbotrawdatas");

        if (storedData) {
            try {
                const parsedData = JSON.parse(storedData);
                setChatbotData(parsedData);
            } catch (error) {
                console.error("Error parsing chatbot data from localStorage:", error);
            }
        }

        setLoading(false);
    }, []);

    // Save to localStorage whenever chatbotData changes
    useEffect(() => {
        try {
            localStorage.setItem("chatbotrawdatas", JSON.stringify(chatbotData));
        } catch (error) {
            console.error("Error saving chatbot data to localStorage:", error);
        }
    }, [chatbotData]);

    // Update chatbot data
    const updateChatbotData = useCallback((data) => {
        setChatbotData((prev) => ({
            ...prev,
            ...data,
        }));
    }, []);

    // Clear chatbot data
    const resetChatbotData = useCallback(() => {
        setChatbotData(defaultChatbotData);
        localStorage.removeItem("chatbotrawdatas");
    }, []);

    if (loading) return null;

    return (
        <ChatbotContext.Provider
            value={{
                chatbotData,
                updateChatbotData,
                resetChatbotData,
            }}
        >
            {children}
        </ChatbotContext.Provider>
    );
};

// Hook
export const useChatbot = () => {
    const context = useContext(ChatbotContext);
    if (!context) {
        throw new Error("useChatbot must be used inside ChatbotProvider");
    }
    return context;
};