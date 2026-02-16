import { callSoapService } from "@/api/callSoapService";
import {
  appendAnalysisSummary,
  createDocument,
  fetchQuestionsAndGenerateSummary,
  fetchQuestionsAndGenerateTranslatedSummary,
  fetchQuestionsAndGenerateSummaryWithExtractedText,
  generateAnalysisSummary,
  setError,
  setLoading,
  setSelectedType,
  uploadFile,
  setAnalysisSummary,
  clearLocalQuestions,
  setDocumentAnalysis,
  clearMessages,
  setJsonQuestions,
  removeLocalQuestion,
  setDocumentId,
  setReferenceNo,
  setFile,
  setDetectedDocumentType,
  askQuestion,
  addLocalQuestion,
} from "@/app/actions";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  Loader2,
  Trash2,
  Edit3,
  ArrowLeft,
  ArrowLeftRight,
  Sparkles,
  ArrowBigLeftDash,
  ChevronLeft,
  X,
  Eraser,
  AlertCircle,
  FileText,
  FileQuestion,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  Check,
  Info,
  Files,
  Shield,
} from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AnalysisModal from "./AnalysisModal";
import DocumentFormModal from "./dialog/DocumentFormModal";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import SpeakOnly from "./SpeakOnly";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import { Textarea } from "./ui/textarea";
import { Badge, Progress } from "./ui";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AnalysisSummary({
  file,
  documentAnalysis,
  extractedText,
  setMoveToExtractedTab,
  setMoveToChatTab,
  translatedTexts,
  openAnalysisSummaryPopup,
  setOpenAnalysisSummaryPopup,
  generateSummaryValue,
  setGenerateSummaryValue,
  handleGenerateSummaryValue,
  setNextTabToAnalysisView,
}) {
  console.log("documentAnalysis from AnalysisSummary", documentAnalysis);
  const { userData } = useAuth();
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const API_URI = import.meta.env.VITE_AI_END_POINT;
  const dispatch = useDispatch();
  const formModalRef = useRef(null);
  const error = useSelector((state) => state.error);
  const isLoading = useSelector((state) => state.isLoading);
  const analysisSummary = useSelector((state) => state.analysisSummary);
  const localQuestions = useSelector((state) => state.localQuestions);
  const selectedType = useSelector((state) => state.selectedType);
  const successMessage = useSelector((state) => state.successMessage);
  const fetchedDocument = useSelector((state) => state.fetchedDocument);
  const translatedText = useSelector((state) => state.translatedText);
  const jsonQuestions = useSelector((state) => state.jsonQuestions || []);
  const documentId = useSelector((state) => state.documentId);
  const sessionId = useSelector((state) => state.sessionId);
  console.log("jsonQuestions from analysis summary page", jsonQuestions);
  const [documentTypeOptions, setDocumentTypeOptions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [confirmationFailed, setConfirmationFailed] = useState(false);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [hasCompletedAnalysis, setHasCompletedAnalysis] = useState(false);
  const hasFetchedRef = useRef(false);
  const referenceNo = useSelector((state) => state.referenceNo);
  console.log("referenceNo from analysis summary page", referenceNo);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editedText, setEditedText] = useState("");
  const [analysisModeOn, setAnalysisModeOn] = useState(false);
  const [isSelectingText, setIsSelectingText] = useState(false);
  const [llmProvider, setLlmProvider] = useState("");
  const [llmModelOne, serLlmModelOne] = useState(false);
  const [openDetectionDialog, setOpenDetectionDialog] = useState(false);
  const detectedDocumentType = useSelector(
    (state) => state.detectedDocumentType,
  );
  console.log(
    "detectedDocumentType from analysis summary page",
    detectedDocumentType,
  );
  console.log("llmProvider", llmProvider);

  const [hasConfirmedType, setHasConfirmedType] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedTypeManually, setSelectedTypeManually] = useState("");
  const navigate = useNavigate();
  const allowNavigationRef = useRef(false);
  const hasShownBackWarning = useRef(false);
  const isPageActiveRef = useRef(false);
  const hasUnsavedChanges =
    analysisSummary.length > 0 || localQuestions.length > 0 || selectedType;
  useEffect(() => {
    isPageActiveRef.current = true; // ✅ page is active

    const handleBackButton = (event) => {
      if (!isPageActiveRef.current) return; // ❌ ignore if not on this page

      if (allowNavigationRef.current) return;

      if (!hasUnsavedChanges) {
        allowNavigationRef.current = true;
        window.history.back();
        return;
      }

      // Push state again to block leaving
      window.history.pushState(null, "", window.location.href);

      openDialog({
        title: "Unsaved Analysis",
        description:
          "Your analysis is not saved. Please create a document to save your work. If you leave now, your data will be lost.",
        destructive: true,
        submitText: "Leave Page",
        cancelText: "Stay Here",

        onSubmit: async () => {
          try {
            allowNavigationRef.current = true;
            isPageActiveRef.current = false; // ✅ disable guard before leaving

            await callSoapService(userData.clientURL, "DataModel_DeleteData", {
              UserName: userData.userName,
              DataModelName: "SYNM_DMS_MASTER",
              WhereCondition: `REF_SEQ_NO = ${referenceNo}`,
            });

            await axios.delete(`${API_URI}/api/v1/session/end`, {
              params: { session_id: sessionId },
              headers: {
                "user-id": userData.userEmail,
                "client-id": userData.domain,
                "ngrok-skip-browser-warning": "true",
              },
            });
            navigate("/");
            window.reload();
            window.history.back(); // ✅ now go back for real
          } catch (error) {
            console.log(error);
          }
        },
      });
    };

    // Push one fake state when entering page
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handleBackButton);

    return () => {
      // 🔥 VERY IMPORTANT — cleanup when leaving page
      isPageActiveRef.current = false;
      window.removeEventListener("popstate", handleBackButton);
    };
  }, [analysisSummary, localQuestions, selectedType]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!hasUnsavedChanges) return;
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [analysisSummary, localQuestions, selectedType]);

  // Open detection dialog when detectedDocumentType is set
  useEffect(() => {
    if (detectedDocumentType && !hasConfirmedType && !selectedType) {
      setOpenDetectionDialog(true);
    }
  }, [detectedDocumentType, hasConfirmedType, selectedType]);

  useEffect(() => {
    if (selectedType) {
      storeDetecetdTypeAsSelectedType();
    }
  }, [selectedType]);

  // Helper function to determine if an item can be deleted
  const storeDetecetdTypeAsSelectedType = async () => {
    debugger;
    console.log("Function triggered");

    if (!documentId) {
      console.warn("❌ documentId missing");
      return;
    }

    if (!selectedType) {
      console.warn("❌ selectedType missing");
      return;
    }

    if (!API_URI) {
      console.warn("❌ API_URI missing");
      return;
    }

    try {
      const response = await axios.patch(
        `${API_URI}/v1/documents/${documentId}`,
        {
          user_id: userData.userEmail,
          organization_id: userData.domain,
          doc_type: selectedType,
        },
        {
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      console.log("✅ Category updated:", response.data);
    } catch (error) {
      console.error("❌ API ERROR:", error.response || error.message);
    }
  };

  const canDeleteItem = (item) => {
    // JSON questions have the 'label' property and come from jsonQuestions
    const isJsonQuestion = jsonQuestions.some(
      (q) => q.question === item.question && q.label === item.label,
    );

    // Local questions are those added after initial analysis
    const isLocalQuestion = localQuestions.some(
      (q) => q.question === item.question,
    );

    // Allow deletion for JSON questions and local questions, but not for originally fetched questions
    return isJsonQuestion || isLocalQuestion;
  };

  useEffect(() => {
    if (error && error !== "") {
      openDialog({
        title: "Error",
        description: error,
        destructive: true,
      });
    }
  }, [error]);

  useEffect(() => {
    debugger;
    if (llmModelOne) {
      debugger;
      handleGenerateWithOtherModel(selectedType, llmProvider);
    }
  }, [llmProvider]);

  const executeGemini = () => {
    setLlmProvider("gemini");
    serLlmModelOne(true);
  };

  const executeOpenAi = () => {
    setLlmProvider("openai");
    serLlmModelOne(true);
  };

  useEffect(() => {
    fetchCategoryName();
  }, []);

  useEffect(() => {
    if (file && analysisSummary.length === 0) {
      setAnalysisModeOn(false);
      setHasCompletedAnalysis(false);
    }
  }, [file, analysisSummary]);

  useEffect(() => {
    if (successMessage) {
      openDialog({
        title: "Success",
        description: successMessage,
        destructive: false,
      });
    }
  }, [successMessage, toast]);

  useEffect(() => {
    if (localQuestions.length > 0) {
      const existingQuestions = new Set(
        analysisSummary.map((item) => item.question),
      );
      const newLocalQuestions = localQuestions.filter(
        (item) => !existingQuestions.has(item.question),
      );
      if (newLocalQuestions.length > 0) {
        dispatch(appendAnalysisSummary(newLocalQuestions));
      }
    }
  }, [localQuestions, analysisSummary, dispatch]);

  // Update global state for text selection mode
  useEffect(() => {
    window.isSelectingTextFromSummary = isSelectingText;

    return () => {
      window.isSelectingTextFromSummary = false;
    };
  }, [isSelectingText]);

  // Listen for text selection events from document preview
  useEffect(() => {
    const handleTextSelectedFromPreview = (event) => {
      if (isSelectingText && editingIndex !== null) {
        const selectedText = event.detail.text;
        setEditedText(selectedText);
        setIsSelectingText(false);
      }
    };

    window.addEventListener(
      "textSelectedFromPreview",
      handleTextSelectedFromPreview,
    );
    return () => {
      window.removeEventListener(
        "textSelectedFromPreview",
        handleTextSelectedFromPreview,
      );
    };
  }, [isSelectingText, editingIndex, toast]);

  const fetchCategoryName = async () => {
    try {
      const response = await callSoapService(
        userData.clientURL,
        "DMS_Get_Allowed_DocCategories",
        { UserName: userData.userName },
      );
      const uniqueCategories = Array.from(
        new Map(response.map((item) => [item.CATEGORY_NAME, item])).values(),
      );

      const categoryNames = uniqueCategories
        .map((item) => item.CATEGORY_NAME)
        .filter(Boolean);
      setDocumentTypeOptions(categoryNames);
    } catch (error) {
      openDialog({
        title: `${error.message}`,
        description: "Failed to load document types",
        destructive: true,
      });
    }
  };

  const handleGenerateWithOtherModel = async (type, llmProvider) => {
    debugger;
    if (!type) {
      setConfirmationFailed(true);
      setShowDropdown(true);
      dispatch(setError("No document type provided"));

      openDialog({
        title: "Detection Does Not Match the Document Type",
        description: "No document type provided. Please select a type.",
        destructive: true,
      });
      return;
    }

    dispatch(setLoading(true));
    try {
      const matchResponse = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        {
          DataModelName: "SYNM_DMS_DOC_CATEGORIES",
          WhereCondition: `LOWER(CATEGORY_NAME) = '${type
            .toLowerCase()
            .trim()}'`,
          Orderby: "",
        },
      );

      let matchedType = matchResponse?.[0]?.CATEGORY_NAME;

      if (!matchedType) {
        const tagResponse = await callSoapService(
          userData.clientURL,
          "DataModel_GetData",
          {
            DataModelName: "SYNM_DMS_DOC_CATEGORIES",
            WhereCondition: `LOWER(SEARCH_TAGS) LIKE '%${type
              .toLowerCase()
              .trim()}%'`,
            Orderby: "",
          },
        );
        matchedType = tagResponse?.[0]?.CATEGORY_NAME;
      }

      if (!matchedType) {
        setConfirmationFailed(true);
        setShowDropdown(true);
        dispatch(setSelectedType(""));
        // openDialog({
        //   title: `Detected Document Type ${type} Does Not Match With Any Document Category`,
        //   description: `Please select a valid type from the dropdown.`,
        //   destructive: true,
        // });
        return;
      }

      dispatch(setSelectedType(matchedType));
      setConfirmationFailed(false);
      setShowDropdown(false);
      hasFetchedRef.current = false;

      const fileName = file.name.toLowerCase();
      const mimeType = file.type;
      const isSpreadsheet =
        fileName.endsWith(".xlsx") ||
        fileName.endsWith(".xls") ||
        fileName.endsWith(".csv") ||
        mimeType ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        mimeType === "application/vnd.ms-excel" ||
        mimeType === "text/csv";

      if (isSpreadsheet && extractedText) {
        await dispatch(
          fetchQuestionsAndGenerateSummaryWithExtractedText(
            matchedType,
            file,
            userData.clientURL,
            extractedText,
            llmProvider,
            userData,
          ),
        );
      } else {
        await dispatch(
          fetchQuestionsAndGenerateSummary(
            matchedType,
            file,
            userData.clientURL,
            llmProvider,
            setLlmProvider,
            userData.userEmail,
            userData.domain,
          ),
        );
      }

      hasFetchedRef.current = true;
      setAnalysisModeOn(true);
      setHasCompletedAnalysis(true);
    } catch (error) {
      dispatch(setSelectedType(""));
      setConfirmationFailed(true);
      setShowDropdown(true);
      dispatch(setError("Failed to verify document type"));
      openDialog({
        title: "Failed to verify document type",
        description:
          "Failed to verify document type. Please select a type manually.",
      });
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleConfirmDocumentType = async (type, llmProvider) => {
    debugger;
    if (!type) {
      setConfirmationFailed(true);
      setShowDropdown(true);
      dispatch(setError("No document type provided"));

      // openDialog({
      //   title: `Detected Document Type ${type} Does Not Match With Any Document Category`,
      //   description: "No document type provided. Please select a type.",
      //   destructive: true,
      // });
      return;
    }

    dispatch(setLoading(true));
    try {
      const matchResponse = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        {
          DataModelName: "SYNM_DMS_DOC_CATEGORIES",
          WhereCondition: `LOWER(CATEGORY_NAME) = '${type
            .toLowerCase()
            .trim()}'`,
          Orderby: "",
        },
      );

      let matchedType = matchResponse?.[0]?.CATEGORY_NAME;

      if (!matchedType) {
        const tagResponse = await callSoapService(
          userData.clientURL,
          "DataModel_GetData",
          {
            DataModelName: "SYNM_DMS_DOC_CATEGORIES",
            WhereCondition: `LOWER(SEARCH_TAGS) LIKE '%${type
              .toLowerCase()
              .trim()}%'`,
            Orderby: "",
          },
        );
        matchedType = tagResponse?.[0]?.CATEGORY_NAME;
      }

      if (!matchedType) {
        setConfirmationFailed(true);
        setShowDropdown(true);
        dispatch(setSelectedType(""));
        // openDialog({
        //   title: `Detected Document Type ${type} Does Not Match With Any Document Category`,
        //   description: `Please select a valid type from the dropdown.`,
        //   destructive: true,
        // });
        return;
      }

      dispatch(setSelectedType(matchedType));
      setConfirmationFailed(false);
      setShowDropdown(false);
      hasFetchedRef.current = false;

      const fileName = file.name.toLowerCase();
      const mimeType = file.type;
      const isSpreadsheet =
        fileName.endsWith(".xlsx") ||
        fileName.endsWith(".xls") ||
        fileName.endsWith(".csv") ||
        mimeType ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        mimeType === "application/vnd.ms-excel" ||
        mimeType === "text/csv";

      if (isSpreadsheet && extractedText) {
        await dispatch(
          fetchQuestionsAndGenerateSummaryWithExtractedText(
            matchedType,
            file,
            userData.clientURL,
            extractedText,
            llmProvider,
          ),
        );
      } else {
        await dispatch(
          fetchQuestionsAndGenerateSummary(
            matchedType,
            file,
            userData.clientURL,
            llmProvider,
            setLlmProvider,
            userData.userEmail,
            userData.domain,
          ),
        );
      }

      hasFetchedRef.current = true;
      setAnalysisModeOn(true);
      setHasCompletedAnalysis(true);
      setHasConfirmedType(true);
    } catch (error) {
      dispatch(setSelectedType(""));
      setConfirmationFailed(true);
      setShowDropdown(true);
      dispatch(setError("Failed to verify document type"));
      openDialog({
        title: "Failed to verify document type",
        description:
          "Failed to verify document type. Please select a type manually.",
      });
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleCreateDocument = async () => {
    debugger;
    if (!file || !selectedType) {
      dispatch(
        setError(
          "Please select a valid document type  before creating a document",
        ),
      );

      openDialog({
        title: "Select Valid Document Type",
        description:
          "Please select a valid document type  before creating a document",
        destructive: true,
      });
      return;
    }

    try {
      let responseRefNo = null;
      const { refSeqNo, fetchedDocument } = await dispatch(
        createDocument(
          file,
          selectedType,
          analysisSummary,
          localQuestions,
          userData.clientURL,
          userData.userEmail,
          responseRefNo,
          userData.domain,
          // navigatePage = navigate("/document-list"),
        ),
      );

      if (fetchedDocument) {
        formModalRef.current.showModal();
      } else {
        dispatch(setError("Failed to fetch document after creation"));

        openDialog({
          title: "Warning",
          description: "Failed to fetch document after creation",
          destructive: true,
        });
      }
    } catch (error) {
      dispatch(setError("Failed to create document"));

      openDialog({
        title: "Document Creation Failed",
        description: "Failed to create document",
        destructive: true,
      });
    }
  };

  const handleDropdownChange = (e) => {
    debugger;
    const newType = e.target.value;
    if (newType) {
      dispatch(setSelectedType(newType));
    } else {
      dispatch(setSelectedType(""));
      setConfirmationFailed(false);
      setShowDropdown(true);
      dispatch(setError(""));
    }
  };

  const handleReAnalysis = async () => {
    if (!file || !selectedType) {
      dispatch(
        setError("Please select a valid document type before re-analyzing"),
      );

      openDialog({
        title: "Select Valid Document Type",
        description: "Please select a valid document type before re-analyzing",
        destructive: true,
      });
      return;
    }

    if (!translatedText) {
      dispatch(
        setError(
          "No translated text available for analysis. Please translate the document first.",
        ),
      );

      openDialog({
        title: "No Translated Text Available",
        description:
          "No translated text available for analysis. Please translate the document first.",
        destructive: true,
      });
      return;
    }

    await dispatch(
      askQuestion(file, translatedText, userData.userEmail, userData.domain),
    );

    openDialog({
      title: "Success",
      description: "Document re-analysis completed.",
    });
  };

  const handleStartAnalysis = async (llmProvider) => {
    debugger;
    if (!file) {
      openDialog({
        title: "No file selected",
        description: "No file selected for analysis",
        destructive: true,
      });
      return;
    }

    setHasConfirmedType(true);
    // dispatch(setSelectedType(detectedDocumentType));
    // Start analysis immediately
    setIsAnalyzing(true);
    setAnalysisModeOn(true);

    await handleConfirmDocumentType(
      selectedType || selectedTypeManually || detectedDocumentType,
      llmProvider,
    );
    setIsAnalyzing(false);

    if (!selectedType && !hasConfirmedType) {
      // If no type selected and not confirmed, show detection dialog
      if (detectedDocumentType) {
        // setOpenDetectionDialog(true);
      } else {
        // Show manual selection
        setShowDropdown(true);
        setConfirmationFailed(true);
        openDialog({
          title: "Select Document Type",
          description: "Please select a document type to start analysis",
          destructive: false,
        });
      }
      return;
    }

    if (selectedType) {
      // Start analysis with selected type
      setIsAnalyzing(true);
      setAnalysisModeOn(true);
      dispatch(uploadFile(file));

      // await handleConfirmDocumentType(selectedType, llmProvider);
      setIsAnalyzing(false);
    }
  };

  const handleEditClick = (index, currentText) => {
    setEditingIndex(index);
    setEditedText(currentText);
    setIsSelectingText(true);
  };

  const handleSaveEdit = (index) => {
    const updatedSummary = [...analysisSummary];
    updatedSummary[index].text = editedText;
    dispatch(appendAnalysisSummary(updatedSummary));
    setEditingIndex(null);
    setEditedText("");
    setIsSelectingText(false);
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditedText("");
    setIsSelectingText(false);
  };

  // Function to delete individual analysis item (remove entire question)
  const handleDeleteItem = (index) => {
    const itemToDelete = analysisSummary[index];

    // Remove from analysis summary
    const updatedSummary = analysisSummary.filter((_, i) => i !== index);

    if (updatedSummary.length < 1) {
      openDialog({
        title: "Cannot Delete",
        description: "Cannot delete the last question as it is required",
        destructive: true,
      });
      return;
    } else {
      dispatch(setAnalysisSummary(updatedSummary));
    }

    // Also remove from localQuestions if it exists there
    if (localQuestions.some((q) => q.question === itemToDelete.question)) {
      dispatch(removeLocalQuestion(itemToDelete.question));
    }

    if (updatedSummary.length === 0) {
      setHasCompletedAnalysis(false);
      // dispatch(setAnalysisSummary([]));
      // dispatch(addLocalQuestion([]));
      // dispatch(setJsonQuestions([]));
    }

    openDialog({
      title: "Question Removed",
      description: "The question has been removed from the analysis summary.",
      destructive: false,
    });
  };

  // Function to clear input text only (keep the question)
  const handleClearInput = (index) => {
    const updatedSummary = [...analysisSummary];
    updatedSummary[index].text = "";
    dispatch(appendAnalysisSummary(updatedSummary));

    openDialog({
      title: "Input Cleared",
      description: "The input text has been cleared, but the question remains.",
      destructive: false,
    });
  };

  const handleGoBack = () => {
    dispatch(setAnalysisSummary([]));
    dispatch(addLocalQuestion([]));
    // dispatch(setSelectedType(""));
    setMoveToExtractedTab(false);
    setMoveToChatTab(false);
    setAnalysisModeOn(false);
    // dispatch(setSelectedType(""));
    dispatch(setError(""));
    dispatch(setDocumentAnalysis(null));
    dispatch(clearLocalQuestions());
    dispatch(clearMessages());
    setHasConfirmedType(false);
  };

  const handleCancel = () => {
    setGenerateSummaryValue(null);
    setOpenAnalysisSummaryPopup(false);
  };

  // Function to handle adding JSON questions to local questions
  const handleAddJsonQuestionsToLocal = () => {
    if (jsonQuestions.length === 0) {
      openDialog({
        title: "No Questions Available",
        description: "No JSON questions found to add to local questions.",
        destructive: false,
      });
      return;
    }

    jsonQuestions.forEach((questionItem) => {
      const questionData = {
        question: questionItem.question,
        refKey: questionItem.label,
        isMandatory: "F",
        text: questionItem.text,
        label: questionItem.label,
        source: "json", // Add source flag for identification
      };
      dispatch(appendAnalysisSummary([questionData]));
    });

    openDialog({
      title: "Success",
      description: `Added ${jsonQuestions.length} questions to analysis summary.`,
      destructive: false,
    });
  };

  const handleConfirmDetection = async (type) => {
    try {
      debugger;
      if (!type) {
        setConfirmationFailed(true);
        setShowDropdown(true);
        dispatch(setError("No document type provided"));

        // openDialog({
        //   title: `Detected Document Type ${type} Does Not Match With Any Document Category`,
        //   description: "No document type provided. Please select a type.",
        //   destructive: true,
        // });
        return;
      }

      // dispatch(setLoading(true));
      setOpenDetectionDialog(false);
      try {
        const matchResponse = await callSoapService(
          userData.clientURL,
          "DataModel_GetData",
          {
            DataModelName: "SYNM_DMS_DOC_CATEGORIES",
            WhereCondition: `LOWER(CATEGORY_NAME) = '${type
              .toLowerCase()
              .trim()}'`,
            Orderby: "",
          },
        );

        let matchedType = matchResponse?.[0]?.CATEGORY_NAME;

        if (!matchedType) {
          const tagResponse = await callSoapService(
            userData.clientURL,
            "DataModel_GetData",
            {
              DataModelName: "SYNM_DMS_DOC_CATEGORIES",
              WhereCondition: `LOWER(SEARCH_TAGS) LIKE '%${type
                .toLowerCase()
                .trim()}%'`,
              Orderby: "",
            },
          );
          matchedType = tagResponse?.[0]?.CATEGORY_NAME;
        }

        if (!matchedType) {
          setConfirmationFailed(true);
          setShowDropdown(true);
          dispatch(setSelectedType(""));
          // openDialog({
          //   title: `Detected Document Type ${type} Does Not Match With Any Document Category`,
          //   description: `Please select a valid type from the dropdown.`,
          //   destructive: true,
          // });
          return;
        }

        dispatch(setSelectedType(matchedType));
      } catch (error) {
        console.log(error);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-4 md:p-6 h-full bg-white dark:bg-slate-800 rounded-lg">
      <div className="flex flex-col lg:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200">
          <span className="line-clamp-1">Analysis Summary</span>
          <div className="text-sm line-clamp-1 bg-clip-text text-transparent bg-gradient-to-r from-cyan-500 to-blue-500">
            {selectedType}{" "}
            {analysisSummary.length > 0 &&
              `(results ${analysisSummary.length})`}
          </div>
        </h2>
        <div className="flex lg:flex-row flex-col gap-2 w-full sm:w-auto">
          {documentAnalysis?.documentType && (
            <Button
              variant="ghost"
              onClick={handleGoBack}
              disabled={isLoading}
              className="text-cyan-600 bg-cyan-100 dark:bg-cyan-900/30 dark:text-cyan-300 hover:bg-cyan-200 dark:hover:bg-cyan-900/30 text-sm px-2 py-1 h-9"
            >
              <ChevronLeft className=" h-4 w-4" />
            </Button>
          )}
          {documentAnalysis?.documentType && (
            <Button
              className="text-cyan-600 bg-cyan-100 dark:bg-cyan-900/30 dark:text-cyan-300 hover:bg-cyan-200 dark:hover:bg-cyan-900/30 text-sm px-2 py-1 h-9"
              onClick={() => setOpenAnalysisSummaryPopup(true)}
              disabled={documentAnalysis?.documentType ? false : true}
            >
              AI Summary
            </Button>
          )}

          <Dialog>
            <DialogTrigger asChild>
              <Button className="text-cyan-600 bg-cyan-100 dark:bg-cyan-900/30 dark:text-cyan-300 hover:bg-cyan-200 dark:hover:bg-cyan-900/30  text-sm px-2 py-1 h-9">
                Re-Select Type
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Re-Select Document Type</DialogTitle>
              </DialogHeader>

              <Alert
                variant="default"
                className="border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700"
              >
                <AlertDescription className="mt-4 space-y-6">
                  <select
                    className="w-full p-3 rounded-lg border border-gray-300 dark:border-slate-600 dark:bg-slate-800 text-gray-800 dark:text-slate-200 focus:ring-2 focus:ring-cyan-500"
                    value={selectedType}
                    onChange={handleDropdownChange}
                    disabled={isLoading}
                  >
                    <option value="">-- Select Document Type --</option>
                    {documentTypeOptions.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  <DialogClose asChild>
                    <Button
                      size="lg"
                      className="w-full bg-cyan-600 hover:bg-cyan-700 text-white"
                      disabled={!selectedType || isLoading}
                      onClick={() => handleConfirmDocumentType(selectedType)}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Confirm Document Type"
                      )}
                    </Button>
                  </DialogClose>
                </AlertDescription>
              </Alert>
            </DialogContent>
          </Dialog>

          {analysisSummary.length > 0 || localQuestions.length > 0 ? (
            <div className="relative inline-block group">
              <Button
                variant="ghost"
                onClick={handleReAnalysis}
                disabled={
                  isLoading ||
                  !translatedText ||
                  (analysisSummary.length === 0 && localQuestions.length > 0)
                }
                className="text-cyan-600 bg-cyan-100 dark:bg-cyan-900/30 dark:text-cyan-300 hover:bg-cyan-200 dark:hover:bg-cyan-900/30 text-sm px-3 py-1 h-9"
              >
                Re-Analyze
              </Button>
              <div className="absolute hidden group-hover:block top-full mt-2 left-1/2 transform -translate-x-1/2 z-50">
                <div className="bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-800 px-3 py-1 rounded-md text-sm shadow-lg whitespace-nowrap">
                  {isLoading
                    ? "Analysis in progress"
                    : !translatedText
                      ? "Re-analyze only available after translation is made"
                      : analysisSummary.length === 0 &&
                          localQuestions.length > 0
                        ? "Create a document first to analyze"
                        : "Re-analyze the document with translated text"}
                </div>
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full border-8 border-transparent border-b-slate-800 dark:border-b-slate-200"></div>
              </div>
            </div>
          ) : null}

          <Button
            onClick={handleCreateDocument}
            disabled={
              isLoading ||
              !selectedType ||
              editedText.length > 100 ||
              !referenceNo
            }
            className="bg-cyan-600 hover:bg-cyan-700 text-white text-sm px-4 py-1 h-9"
          >
            Create as Document
          </Button>
        </div>
      </div>

      {isSelectingText && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">
              Text selection mode active
            </span>
          </div>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
            Click on the document preview to select text. The selected text will
            be automatically added to the input field.
          </p>
        </div>
      )}

      <ScrollArea className="h-[calc(100vh-200px)] mt-6">
        {isLoading ? (
          <div className="flex justify-center items-center p-6">
            <div className="flex flex-col items-center">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-600 dark:text-cyan-400" />
              <p className="mt-2 text-gray-600 dark:text-slate-400">
                {analysisSummary.length > 0 || hasCompletedAnalysis
                  ? "Reanalyzing the document in AI..."
                  : "Analyzing the document in AI..."}
              </p>
            </div>
          </div>
        ) : analysisSummary.length > 0 || hasCompletedAnalysis ? (
          <div className="space-y-2 pr-4">
            {/* Display Regular Analysis Summary */}
            {analysisSummary.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-3">
                  Analysis Results ({analysisSummary.length})
                </h3>

                <div className="space-y-3">
                  {Array.isArray(analysisSummary) &&
                    analysisSummary.map((item, index) => {
                      // const summarizedText = item?.text
                      //   ?.replace(/[*\/[\]]/g, "")
                      //   .trim();
                      //                     const summarizedText =
                      // typeof item?.text === "string"
                      //   ? item.text.replace(/[*\/[\]]/g, "").trim()
                      //   : typeof item?.text === "object" && item?.text !== null
                      //     ? JSON.stringify(item.text)
                      //     : String(item?.text || "").trim();
                      const formatText = (val) => {
                        if (typeof val === "string") return val;
                        if (typeof val === "object" && val !== null) {
                          return Object.values(val).join(" ");
                        }
                        return String(val || "");
                      };

                      const summarizedText = formatText(item?.text)
                        .replace(/[*\/[\]]/g, "")
                        .trim();

                      const showDeleteButton = canDeleteItem(item);

                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-white dark:bg-slate-800 px-3 py-1 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow duration-200"
                        >
                          <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex w-full items-center justify-between gap-2">
                                  <h3 className="font-semibold flex gap-2 items-center text-gray-800 dark:text-slate-200 text-base truncate">
                                    {item.label}{" "}
                                    <SpeakOnly textToSpeak={summarizedText} />
                                  </h3>
                                  <div className="flex  items-center  gap-5">
                                    <p className="text-[10px] text-red-500">
                                      {item?.text?.length > 100
                                        ? `more than 100 characters ( ${item?.text?.length} )`
                                        : ""}
                                    </p>
                                    <p className="text-[10px] font-medium text-muted-foreground tracking-wide truncate">
                                      ({item.question})
                                    </p>
                                  </div>
                                </div>
                                <div className="flex sm:hidden items-center gap-1">
                                  <button
                                    className="p-1 text-muted-foreground hover:text-cyan-600 transition-colors"
                                    onClick={() =>
                                      handleEditClick(index, item.text)
                                    }
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    className="p-1 text-muted-foreground hover:text-orange-500 transition-colors"
                                    onClick={() => handleClearInput(index)}
                                  >
                                    <Eraser className="w-4 h-4" />
                                  </button>
                                  {/* Only show delete button for deletable items */}
                                  {showDeleteButton && (
                                    <button
                                      className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                                      onClick={() => handleDeleteItem(index)}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                              {editingIndex === index ? (
                                <div className="mt-3 space-y-2">
                                  <input
                                    type="text"
                                    value={editedText}
                                    placeholder="Enter your analysis or select text from document preview..."
                                    onChange={(e) =>
                                      setEditedText(e.target.value)
                                    }
                                    className={`w-full p-2 ${editedText.length > 100 ? " border-red-500" : ""} border border-gray-300 dark:border-slate-600 rounded-md text-gray-800 dark:text-slate-200 dark:bg-slate-750 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all ${editedText.length > 100 ? " border-red-500" : ""}`}
                                    autoFocus
                                    maxLength={100}
                                  />
                                  <p
                                    className={`${editedText.length > 100 ? " text-red-500" : ""} text-[8px]`}
                                  >
                                    {editedText.length > 100
                                      ? ` ${editedText.length} letters`
                                      : ""}
                                  </p>
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      onClick={() => handleSaveEdit(index)}
                                      className="bg-cyan-600 hover:bg-cyan-700 text-white"
                                    >
                                      Save
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={handleCancelEdit}
                                      className="border-gray-300 dark:border-slate-600"
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() =>
                                        setIsSelectingText(!isSelectingText)
                                      }
                                      className={`border ${
                                        isSelectingText
                                          ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                                          : "border-gray-300 dark:border-slate-600"
                                      }`}
                                    >
                                      {isSelectingText
                                        ? "Selecting..."
                                        : "Select Text"}
                                    </Button>
                                  </div>
                                  {isSelectingText && (
                                    <p className="text-xs text-green-600 dark:text-green-400">
                                      Click on the document preview to select
                                      text
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <div
                                  className="mt-1 bg-muted/40 p-2 rounded-lg hover:bg-muted/60 transition-colors cursor-pointer group flex items-start justify-between"
                                  onClick={() =>
                                    handleEditClick(index, item.text)
                                  }
                                >
                                  <p className="text-gray-700 text-sm dark:text-slate-300 flex-1 overflow-hidden break-words">
                                    {summarizedText || (
                                      <span className="text-muted-foreground italic">
                                        Click to add analysis
                                      </span>
                                    )}
                                  </p>
                                  <div className="hidden sm:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                                    <button
                                      className="p-1 text-muted-foreground hover:text-cyan-600 transition-colors"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleEditClick(index, item.text);
                                      }}
                                      title="Edit text"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      className="p-1 text-muted-foreground hover:text-orange-500 transition-colors"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleClearInput(index);
                                      }}
                                      title="Clear input text"
                                    >
                                      <Eraser className="w-4 h-4" />
                                    </button>
                                    {/* Only show delete button for deletable items */}
                                    {showDeleteButton && (
                                      <button
                                        className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteItem(index);
                                        }}
                                        title="Delete entire question"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                </div>

                <div className="mr-20 ml-20 mb-10">
                  {jsonQuestions.length === 0 &&
                    (llmProvider === "gemini" ? (
                      <Button
                        onClick={executeOpenAi}
                        className="
    w-full mt-4
    transition-transform duration-500
    hover:scale-105
    active:scale-95
    animate-pulse
    bg-cyan-600 hover:bg-cyan-700 text-cyan-100
    cursor-pointer
  "
                      >
                        Go To The Previous Analysis
                      </Button>
                    ) : (
                      <Button
                        onClick={executeGemini}
                        className="
    w-full mt-4
    transition-transform duration-500
    hover:scale-105
    active:scale-95
    animate-pulse
    bg-cyan-600 hover:bg-cyan-700 text-cyan-100
    cursor-pointer
  "
                      >
                        Are you satisfied with this analysis, or would you like
                        to try a different one?
                      </Button>
                    ))}
                </div>
              </div>
            )}

            {analysisSummary.length === 0 && jsonQuestions.length === 0 && (
              <div className="text-center py-8">
                <ClipboardCheck className="w-12 h-12 text-gray-400 dark:text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-600 dark:text-slate-400">
                  No pre-defined questions available for this document
                </h3>
                <p className="text-sm text-gray-500 dark:text-slate-500 mt-2">
                  The selected document type doesn't have any associated
                  questions.
                </p>
                <div className="mt-4 space-y-2 flex flex-col items-center">
                  <Button
                    onClick={() => setOpenAnalysisSummaryPopup(true)}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white text-sm px-4 py-1 h-9"
                  >
                    Show AI Generated Brief Summary{" "}
                  </Button>
                  <p className="text-sm text-gray-500 dark:text-slate-500 ">
                    Or
                  </p>

                  <div className="flex gap-2 items-center ">
                    <p className="text-sm text-gray-500 dark:text-slate-500 mt-1">
                      <img
                        src={"/left.png"}
                        className="w-8 h-8 text-gray-400 dark:text-slate-500 mx-auto "
                      />
                    </p>
                    <p
                      onClick={() => setMoveToExtractedTab(true)}
                      className="text-sm underline cursor-pointer italic  text-blue-500 dark:text-slate-500 mt-2"
                    >
                      {" "}
                      Highlight & Pick From Extracted Content
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-center max-w-md mx-auto p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700"
            >
              <ClipboardCheck className="w-16 h-16 text-cyan-600 dark:text-cyan-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 dark:text-slate-100 mb-3">
                Ready to Analyze
              </h3>
              <p className="text-gray-600 dark:text-slate-400 mb-6 text-sm leading-relaxed">
                Click below to analyze your document and extract important
                information.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button
                  className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white px-6 py-3 rounded-md hover:from-cyan-700 hover:to-teal-700 transition-all duration-300"
                  onClick={() => handleStartAnalysis()}
                  disabled={isLoading || !file || !extractedText}
                >
                  {isLoading || isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "Analyze Document in AI"
                  )}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </ScrollArea>

      <Dialog open={openDetectionDialog} onOpenChange={setOpenDetectionDialog}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden border-0 bg-transparent mx-4">
          {/* Main Container with Premium Glass Effect */}
          <div className="relative rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl bg-gradient-to-br from-white/95 to-white/90 dark:from-gray-900/95 dark:to-gray-800/90 border border-white/30 dark:border-gray-700/30">
            {/* Animated Gradient Border */}
            <div className="absolute inset-0 bg-white dark:bg-gray-800 -z-10 animate-gradient-xy" />

            {/* Floating Particles Background */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-[1px] h-[1px] bg-gradient-to-r from-cyan-400/30 to-blue-400/30 rounded-full"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
                    animationDelay: `${Math.random() * 2}s`,
                    boxShadow: "0 0 20px 2px rgba(59, 130, 246, 0.2)",
                  }}
                />
              ))}
            </div>

            {/* Header Section */}
            <div className="relative px-6 pt-6 pb-4">
              {/* Premium Decorative Elements */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 blur-sm" />

              <div className="flex items-center gap-3 mb-2">
                {/* Animated Icon Container */}
                <div className="relative">
                  <div className="absolute -inset-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl blur-xl opacity-30" />
                  <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25 flex items-center justify-center">
                    {/* <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-white/10 to-transparent" /> */}
                    <FileText className="w-6 h-6 text-white" strokeWidth={2} />
                  </div>

                  {/* Animated Ring */}
                  <div className="absolute -inset-2 border-2 border-cyan-500/30 rounded-xl animate-ping [animation-duration:3s]" />

                  {/* Verification Badge */}
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full border-2 border-white dark:border-gray-800 shadow-lg flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </div>
                </div>

                {/* Title Section */}
                <div className="flex-1">
                  <DialogTitle className="text-xl font-semibold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-200 dark:to-white bg-clip-text text-transparent">
                    Document Identified
                  </DialogTitle>
                  <DialogDescription className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    AI analysis complete • Ready for extraction
                  </DialogDescription>
                </div>
              </div>
            </div>

            {/* Content Section */}
            <div className="px-6 pb-6">
              {/* Detection Card */}
              <div className="relative group">
                {/* Card Glow Effect */}
                {/* <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/30 via-blue-500/30 to-violet-500/30 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-500" /> */}

                <div className="relative rounded-xl bg-gradient-to-br from-gray-50/80 to-white/80 dark:from-gray-900/80 dark:to-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 backdrop-blur-sm p-5">
                  {/* Confidence Indicator */}
                  <div className="flex items-center justify-between mb-4"></div>

                  {/* Document Type Display */}
                  <div className="flex items-center gap-4 p-4 rounded-lg bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 border border-cyan-100/50 dark:border-cyan-500/20">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg flex items-center justify-center">
                      <FileText
                        className="w-5 h-5 text-white"
                        strokeWidth={2}
                      />
                    </div>

                    <div className="flex-1">
                      <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400 uppercase tracking-wide mb-1">
                        Detected Type
                      </div>
                      <div className="text-xl font-bold text-gray-900 dark:text-white truncate">
                        {detectedDocumentType}
                      </div>
                    </div>

                    <Sparkles className="w-5 h-5 text-amber-500" />
                  </div>

                  {/* Info Note */}
                  <div className="mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                    <div className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Confirm to proceed with intelligent data extraction. All
                        processing is secured with end-to-end encryption.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 gap-3 mt-6">
                {/* Primary Button */}
                <Button
                  onClick={() => handleConfirmDetection(detectedDocumentType)}
                  disabled={isLoading || isAnalyzing}
                  className="h-11 relative overflow-hidden group bg-gradient-to-r from-cyan-600 via-blue-600 to-violet-600 hover:from-cyan-700 hover:via-blue-700 hover:to-violet-700 text-white border-0 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all duration-300 rounded-xl"
                >
                  {/* Shimmer Effect */}
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:translate-x-full transition-transform duration-700" />

                  <span className="relative flex items-center justify-center gap-2">
                    {isLoading || isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing Document...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Confirm & Extract Data
                      </>
                    )}
                  </span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setOpenDetectionDialog(false);
                    setShowDropdown(true);
                    setConfirmationFailed(true);
                  }}
                  disabled={isLoading || isAnalyzing}
                  className="h-11 relative overflow-hidden group bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 hover:from-cyan-500 hover:via-blue-500 hover:to-violet-500 text-white border-0 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all duration-300 rounded-xl"
                >
                  {/* Shimmer Effect */}
                  <span className="flex items-center justify-center gap-2">
                    <Files className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-200" />
                    Select Different Type
                  </span>
                </Button>
              </div>

              {/* Security Badge */}
              <div className="mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                <div className="flex items-center justify-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    Secure • Encrypted • No Data Stored
                  </span>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showDropdown} onOpenChange={setShowDropdown}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden border-0 shadow-2xl">
          <div className="bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 p-3 relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

            <DialogHeader className="relative z-10">
              <div className="flex items-center gap-3 ">
                <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                  <AlertCircle className="h-6 w-6 text-white" />
                </div>
                <DialogTitle className="text-xl font-bold text-white">
                  Document Type Detection
                </DialogTitle>
              </div>

              {/* <DialogDescription className="text-white/90">
            
              </DialogDescription> */}
            </DialogHeader>
          </div>

          <div className="p-6 bg-gradient-to-b from-white to-orange-50 dark:from-slate-900 dark:to-slate-800">
            <div className="space-y-6">
              {/* Alert Section */}
              <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-950/20 dark:border-orange-800">
                {/* <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                <AlertTitle className="text-orange-800 dark:text-orange-300 font-medium">
                  Action Required
                </AlertTitle> */}
                <AlertDescription className="text-orange-700 dark:text-orange-400 mt-1">
                  {confirmationFailed
                    ? `The detected document type "${selectedTypeManually || detectedDocumentType}" could not be validated. Please select the correct document type to continue.`
                    : "We need your help to identify the document type for accurate analysis. Please select the correct document type to continue."}
                </AlertDescription>
              </Alert>

              {/* Document Type Selection */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-gray-500 dark:text-slate-400" />
                  <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                    Select Document Type
                  </label>
                </div>

                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-red-400 rounded-xl blur opacity-25 group-hover:opacity-40 transition duration-300"></div>
                  <select
                    className="relative w-full p-3.5 rounded-xl border border-orange-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-orange-500 focus:border-transparent shadow-sm transition-all duration-200 hover:shadow-md appearance-none pl-10 text-gray-900 dark:text-slate-100"
                    value={selectedType}
                    onChange={(e) => {
                      dispatch(setSelectedType(e.target.value));
                      setConfirmationFailed(false);
                    }}
                    disabled={isLoading || isAnalyzing}
                  >
                    <option
                      className="text-gray-500 dark:text-slate-400"
                      value=""
                    >
                      <span className="flex items-center gap-2">
                        <FileQuestion className="h-4 w-4" />
                        Choose Document Type
                      </span>
                    </option>
                    {documentTypeOptions.map((type) => (
                      <option
                        key={type}
                        value={type}
                        className="flex items-center gap-2 py-2"
                      >
                        <FileText className="h-4 w-4 inline mr-2" />
                        {type}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                </div>

                {/* Selected Type Preview */}
                {selectedType && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 p-3 bg-gradient-to-r from-emerald-50 to-cyan-50 dark:from-emerald-950/30 dark:to-cyan-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800"
                  >
                    <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                        Ready to analyze as:
                      </p>
                      <p className="text-lg font-semibold text-emerald-900 dark:text-emerald-200">
                        {selectedType}
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button
                    size="lg"
                    className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 group"
                    disabled={!selectedType || isLoading || isAnalyzing}
                    onClick={() => {
                      setShowDropdown(false);
                      setSelectedTypeManually(selectedType);
                    }}
                  >
                    {isLoading || isAnalyzing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing Document...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-5 w-5 group-hover:rotate-12 transition-transform" />
                        Begin Analysis
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AnalysisModal
        isOpen={isAnalysisModalOpen}
        setIsOpen={setIsAnalysisModalOpen}
        generateAnalysisSummary={(questions) =>
          dispatch(
            generateAnalysisSummary(
              questions,
              "append",
              file,
              userData.clientURL,
            ),
          )
        }
        isGeneratingSummary={isLoading}
      />

      <DocumentFormModal
        formModalRef={formModalRef}
        selectedDocument={fetchedDocument}
        setNextTabToAnalysisView={setNextTabToAnalysisView}
      />

      <Dialog
        open={openAnalysisSummaryPopup}
        onOpenChange={setOpenAnalysisSummaryPopup}
      >
        <DialogContent className="bg-white dark:bg-slate-800 max-w-[470px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardCheck className="text-cyan-500" />
              Generate Analysis Summary
            </DialogTitle>
            <DialogDescription>
              Enter your questions (one per line) to generate the analysis
              summary
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Textarea
              rows={4}
              value={generateSummaryValue}
              onChange={(e) => setGenerateSummaryValue(e.target.value)}
              placeholder="Enter your questions, one per line"
              className="min-h-[150px] max-w-[470px] resize-y"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button onClick={handleGenerateSummaryValue}>
                Generate Summary
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
