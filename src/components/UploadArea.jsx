import {
  addLocalQuestion,
  addMessage,
  createDocument,
  setAnalysisComplete,
  setAnalysisSummary,
  setDetectedDocumentType,
  setDocumentAnalysis,
  setDocumentId,
  setError,
  setExtractedDocumentData,
  setFetchedDocument,
  setFile,
  setFileUploadProgress,
  setJsonQuestions,
  setLoading,
  setReferenceNo,
  setSelectedType,
  setSessionId,
  setSuccessMessage,
  setTranslatedText,
} from "@/app/actions";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookPlus,
  CheckCircle,
  CloudUpload,
  FileText,
  Image,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import DocumentFormModal from "./dialog/DocumentFormModal";
import SuccessDialog from "./dialog/SuccessDialog";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import { callSoapService } from "@/api/callSoapService";

export default function UploadArea({
  theme,
  isUploading,
  handleFileUpload,
  setNextTabToAnalysisView,
  errorMessage,
}) {
  const fileInputRef = useRef(null);
  const formModalRef = useRef(null);
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const [selectedFiles, setSelectedFiles] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const dispatch = useDispatch();
  const { userData } = useAuth();
  const { selectedType, analysisSummary, localQuestions } = useSelector(
    (state) => ({
      selectedType: state.selectedType,
      analysisSummary: state.analysisSummary,
      localQuestions: state.localQuestions,
    }),
  );
  const [responseRefNo, setResponseRefNo] = useState(null);
  const [responseRefNoTrue, setResponseRefNoTrue] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successData, setSuccessData] = useState({ refNo: null, fileCount: 1 });
  const [categoryList, setCategoryList] = useState([]);

  useEffect(() => {
    const fetchCategoryList = async () => {
      debugger;
      try {
        const payload = { UserName: userData.userName };
        const response = await callSoapService(
          userData.clientURL,
          "DMS_Get_Allowed_DocCategories",
          payload,
        );

        setCategoryList(response || []);
      } catch (err) {
        openDialog({
          title: "Failed to load categories.",
          description: err.message || "Error",
          destructive: true,
        });
      }
    };
    fetchCategoryList();
  }, [userData.userName, userData.clientURL]);

  const handleFileChange = useCallback(
    //
    (e) => {
      const files = e.target.files;
      if (files && files.length > 0 && !isUploading && !isProcessing) {
        setSelectedFiles(files);
      }
    },
    [isUploading, isProcessing],
  );

  useEffect(() => {
    if (responseRefNo && responseRefNoTrue) {
      handleUploadFileApi();
    }
  }, [responseRefNo, responseRefNoTrue]);

  const handleDragEnter = useCallback(
    (e) => {
      debugger;
      e.preventDefault();
      e.stopPropagation();
      if (!isUploading && !isProcessing) {
        setIsDragOver(true);
      }
    },
    [isUploading, isProcessing],
  );

  const handleDragLeave = useCallback((e) => {
    debugger;
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragOver(false);
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    debugger;
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e) => {
      debugger;
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      // dispatch(setDocumentId(refSeqNo));
      // dispatch(setReferenceNo(refSeqNo));
      // dispatch(setFile(null));
      // dispatch(setLoading(false));
      // dispatch(setSelectedType(null));
      // dispatch(setDetectedDocumentType(null));
      // dispatch(setAnalysisComplete(false));
      // dispatch(setAnalysisSummary([]));
      // dispatch(setTranslatedText([]));

      if (isUploading || isProcessing) return;

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        setSelectedFiles(files);
      }
    },
    [isUploading, isProcessing],
  );

  const handleClick = (e) => {
    e.stopPropagation();
    if (isUploading || isProcessing) return;

    dispatch(setDocumentId(null));
    dispatch(setReferenceNo(""));

    dispatch(setDocumentAnalysis(null));
    dispatch(addMessage([]));
    dispatch(setAnalysisSummary([]));
    // dispatch(addLocalQuestion([]));
    // dispatch(setJsonQuestions([]));

    dispatch(setSelectedType(""));
    dispatch(setDetectedDocumentType(""));
    dispatch(setExtractedDocumentData(""));

    // dispatch(setFile(null));
    // dispatch(setFetchedDocument(null));

    dispatch(setLoading(false));
    dispatch(setAnalysisComplete(false));

    dispatch(setTranslatedText(""));
    // dispatch(setFileUploadProgress(0));

    dispatch(setSessionId(null));
    // dispatch(setError(null));
    // dispatch(setSuccessMessage(null));

    fileInputRef.current?.click();
  };

  const handleAnalyzeDocument = async () => {
    debugger;
    if (!selectedFiles || isProcessing || isUploading) return;
    if (categoryList.length === 0) {
      openDialog({
        title: "Access Denied",
        description:
          "Category list is empty. Please contact your administrator.",
        destructive: true,
      });
      return;
    }
    setNextTabToAnalysisView(true);
    setIsProcessing(true);
    try {
      await handleFileUpload(selectedFiles);
      resetUploadState();
    } catch (error) {
      console.error("Error analyzing document:", error);

      openDialog({
        title: "Analysis Failed",
        description:
          "There was an error analyzing your document. Please try again.",
        destructive: true,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddToLibrary = () => {
    if (!selectedFiles || selectedFiles.length === 0) {
      openDialog({
        title: "Least One File Required",
        description: "Please select at least one file to add to the library.",
        destructive: true,
      });
      return;
    }

    if (categoryList.length === 0) {
      openDialog({
        title: "Access Denied",
        description:
          "Category list is empty. Please contact your administrator.",
        destructive: true,
      });
      return;
    }

    // Open the DocumentFormModal
    if (formModalRef.current) {
      formModalRef.current.showModal();
    }
  };

  const handleFormSubmitSuccess = () => {
    setIsProcessing(true);
  };

  const handleUploadFileApi = async () => {
    try {
      if (responseRefNo && selectedFiles) {
        const filesToAdd = Array.from(selectedFiles);

        // Upload each file
        for (const file of filesToAdd) {
          await dispatch(
            createDocument(
              file,
              selectedType || "",
              analysisSummary || [],
              localQuestions || [],
              userData.clientURL,
              userData.userEmail,
              responseRefNo,
              userData.domain,
            ),
          );
        }

        // Set success data and show dialog
        setSuccessData({
          refNo: responseRefNo,
          fileCount: filesToAdd.length,
        });
        setShowSuccessDialog(true);

        // Clear selections and reset state
        resetUploadState();
      }
    } catch (error) {
      console.error("Error adding to library:", error);
      openDialog({
        title: "Upload Failed",
        description: `Failed to add files to library: ${error.message}`,
        destructive: true,
      });
    } finally {
      setIsProcessing(false);
      setResponseRefNo(null);
      setResponseRefNoTrue(false);
    }
  };

  const resetUploadState = () => {
    setSelectedFiles(null);
    setIsProcessing(false);
    setIsDragOver(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (indexToRemove) => {
    if (!selectedFiles) return;
    const filesArray = Array.from(selectedFiles);
    const newFiles = filesArray.filter((_, index) => index !== indexToRemove);

    if (newFiles.length === 0) {
      setSelectedFiles(null);
    } else {
      const dt = new DataTransfer();
      newFiles.forEach((file) => dt.items.add(file));
      setSelectedFiles(dt.files);
    }
  };

  const handleSuccessDialogClose = () => {
    setShowSuccessDialog(false);
    setSuccessData({ refNo: null, fileCount: 1 });
  };

  const effectiveIsUploading = isUploading || isProcessing;

  const getFileInfo = (files) => {
    if (!files || files.length === 0) return { fileList: [] };

    return {
      fileList: Array.from(files).map((file, index) => {
        const extension = file.name.split(".").pop().toLowerCase();
        let icon = <FileText className="w-4 h-4" />;
        let color =
          "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300";

        if (["pdf"].includes(extension)) {
          icon = <FileText className="w-6 h-6" />;
          color =
            "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300";
        } else if (["jpg", "jpeg", "png", "gif", "bmp"].includes(extension)) {
          icon = <Image className="w-6 h-6" />;
          color =
            "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300";
        } else if (["doc", "docx"].includes(extension)) {
          color =
            "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300";
        } else if (["csv", "xlsx", "xls"].includes(extension)) {
          color =
            "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300";
        }

        return { file, icon, color, index };
      }),
    };
  };

  const { fileList } = getFileInfo(selectedFiles);

  return (
    <div className="relative min-h-[50vh] lg:min-h-[calc(100vh-28vh)] overflow-auto">
      {/* Animated background */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-2 sm:mb-4 md:mb-6 pt-4"
      >
        <motion.h1
          className="text-2xl sm:text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-teal-400 mb-2"
          animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
          transition={{ duration: 6, repeat: Infinity, repeatType: "reverse" }}
          style={{ backgroundSize: "200% auto" }}
        >
          Upload Your Document
        </motion.h1>
        <p className="text-sm sm:text-base text-cyan-700 dark:text-cyan-100">
          Upload, Analyze & Chat with your Documents
        </p>
      </motion.div>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-400/10 dark:bg-blue-500/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-400/10 dark:bg-indigo-500/10 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row justify-center items-center gap-4 lg:gap-2 max-w-full px-4 py-4 lg:py-0">
        {/* Left Section: Upload Area */}
        <div className="w-full lg:w-1/2 flex flex-col items-center">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            multiple
            disabled={effectiveIsUploading}
            accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.xls,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.bmp"
          />

          <motion.div
            className="flex flex-col items-center w-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={handleClick}
              className={`relative rounded-full w-full max-w-[200px] lg:max-w-[300px] aspect-square flex items-center justify-center transition-all duration-500 cursor-pointer group ${
                effectiveIsUploading
                  ? "cursor-not-allowed opacity-70"
                  : "hover:scale-105"
              }`}
              style={{
                background: isDragOver
                  ? theme === "dark"
                    ? "radial-gradient(circle, rgba(59,130,246,0.3), rgba(14,165,233,0.4)), #1e293b"
                    : "radial-gradient(circle, rgba(59,130,246,0.2), rgba(14,165,233,0.3)), #f8fafc"
                  : theme === "dark"
                    ? "radial-gradient(circle, rgba(56,189,248,0.15), rgba(20,184,166,0.25)), #1e293b"
                    : "radial-gradient(circle, rgba(56,189,248,0.1), rgba(20,184,166,0.2)), #f8fafc",
                border: isDragOver
                  ? "2px dashed rgba(59,130,246,0.6)"
                  : "2px dashed transparent",
                boxShadow: isDragOver
                  ? "0 0 20px rgba(59,130,246,0.3)"
                  : "0 4px 15px rgba(0,0,0,0.1)",
              }}
              whileHover={{ scale: effectiveIsUploading ? 1 : 1.05 }}
              whileTap={{ scale: effectiveIsUploading ? 1 : 0.98 }}
            >
              <AnimatePresence>
                {isDragOver && (
                  <>
                    {[...Array(6)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-2 h-2 bg-blue-400 rounded-full"
                        initial={{
                          opacity: 0,
                          scale: 0,
                          x: Math.random() * 300 - 150,
                          y: Math.random() * 300 - 150,
                        }}
                        animate={{
                          opacity: [0, 1, 0],
                          scale: [0, 1, 0],
                          rotate: 360,
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                      >
                        <Sparkles className="w-2 h-2" />
                      </motion.div>
                    ))}
                  </>
                )}
              </AnimatePresence>

              <div className="flex flex-col items-center justify-center w-full h-full p-1">
                <motion.div
                  className="relative w-12 h-12 lg:w-16 lg:h-16 mb-2"
                  animate={{ y: isDragOver ? [0, -10, 0] : [0, -5, 0] }}
                  transition={{
                    duration: isDragOver ? 1.5 : 2.5,
                    repeat: Infinity,
                    repeatType: "reverse",
                  }}
                >
                  <div
                    className={`absolute inset-0 rounded-full backdrop-blur-md ${
                      isDragOver
                        ? "bg-blue-300/50 dark:bg-blue-500/30"
                        : "bg-cyan-200/50 dark:bg-cyan-500/30"
                    }`}
                  ></div>
                  <div className="absolute inset-2 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      {effectiveIsUploading ? (
                        <motion.div
                          key="loading"
                          initial={{ opacity: 0, rotate: 0 }}
                          animate={{ opacity: 1, rotate: 360 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            rotate: {
                              duration: 1,
                              repeat: Infinity,
                              ease: "linear",
                            },
                          }}
                        >
                          <Loader2 className="w-6 h-6 lg:w-8 lg:h-8 text-cyan-500 dark:text-cyan-300" />
                        </motion.div>
                      ) : isDragOver ? (
                        <motion.div
                          key="upload"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                        >
                          <Upload className="w-6 h-6 lg:w-8 lg:h-8 text-blue-500 dark:text-blue-300" />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="cloud"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                        >
                          <CloudUpload className="w-6 h-6 lg:w-8 lg:h-8 text-cyan-500 dark:text-cyan-300" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>

                <motion.h3
                  className={`text-xs font-semibold mb-2 text-center ${
                    isDragOver
                      ? "text-blue-700 dark:text-blue-200"
                      : "text-cyan-700 dark:text-cyan-100"
                  }`}
                  animate={{ scale: isDragOver ? [1, 1.05, 1] : [1, 1.02, 1] }}
                  transition={{
                    duration: isDragOver ? 1.5 : 2.5,
                    repeat: Infinity,
                    repeatType: "reverse",
                  }}
                >
                  {effectiveIsUploading
                    ? "Processing your files..."
                    : isDragOver
                      ? "Drop files here!"
                      : "Drag & drop files here"}
                </motion.h3>

                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <button
                    onClick={handleClick}
                    disabled={effectiveIsUploading}
                    className={`flex items-center text-xs font-semibold px-4 py-1 rounded-lg transition-all ${
                      isDragOver
                        ? "bg-blue-600 hover:bg-blue-700"
                        : "bg-cyan-600 hover:bg-cyan-700"
                    } text-white disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <CloudUpload className="w-4 h-4 mr-1" />
                    {effectiveIsUploading ? "Processing..." : "Browse Files"}
                  </button>
                </motion.div>
              </div>
            </motion.div>

            {/* <AnimatePresence>
              {errorMessage && (
                <motion.p
                  className="text-xs text-red-500 mt-2 p-1 bg-red-50 dark:bg-red-900/20 rounded-lg"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  {errorMessage}
                </motion.p>
              )}
            </AnimatePresence> */}

            <motion.div
              className="mt-4 text-center text-gray-600 dark:text-gray-300 max-w-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-xs p-2 bg-white/60 dark:bg-slate-800/60 rounded-lg backdrop-blur">
                Intelligent AI-powered assistance to organize, analyze, and
                unlock insights from your documents effortlessly.
              </p>

              <div className="flex flex-wrap justify-center gap-2 mt-3">
                <span className="text-xs px-2 py-1 bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300 rounded-full">
                  Smart Auto-Tagging
                </span>
                <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full">
                  Context-Aware Search
                </span>
                <span className="text-xs px-2 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-full">
                  Actionable Insights
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Right Section: Selected Files Actions */}
        <AnimatePresence>
          {selectedFiles && !effectiveIsUploading && (
            <motion.div
              className="w-full lg:w-1/2 flex flex-col items-center p-1 mt-4 lg:mt-0"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.5 }}
            >
              {/* Selected Files Display */}
              <motion.div
                className="w-full max-w-md mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                  {fileList.map(({ file, icon, color, index }) => (
                    <motion.div
                      key={`${file.name}-${index}`}
                      className={`flex items-center justify-between rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-2`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex items-center min-w-0 flex-1">
                        {icon}
                        <div className="ml-2 min-w-0 flex-1">
                          <p className="text-xs font-medium truncate">
                            {file.name}
                          </p>
                          <p className="text-xs opacity-70">
                            {(file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <motion.button
                        onClick={() => removeFile(index)}
                        className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <X className="w-3 h-3" />
                      </motion.button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Success Message */}
              <motion.div
                className="mb-4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                <span className="text-xs p-1 bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300 rounded-full">
                  <CheckCircle className="w-4 h-4 inline mr-1" />
                  Document{selectedFiles.length > 1 ? "s" : ""} ready for
                  processing!
                </span>
              </motion.div>

              {/* Action Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="w-full max-w-md"
              >
                <div className="p-1 transition-all">
                  <h4 className="text-xs font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600 mb-2">
                    What would you like to do?
                  </h4>
                  <div className="space-y-2">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <button
                        onClick={handleAnalyzeDocument}
                        disabled={effectiveIsUploading}
                        className="w-full text-xs p-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {effectiveIsUploading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin inline mr-1" />
                            Analyzing Document...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 inline mr-1" />
                            Analyze{" "}
                            {selectedFiles.length > 1
                              ? "Documents"
                              : "Document"}
                          </>
                        )}
                      </button>
                    </motion.div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-gray-200 dark:border-gray-600" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="">or</span>
                      </div>
                    </div>

                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <button
                        onClick={handleAddToLibrary}
                        disabled={effectiveIsUploading}
                        className="w-full text-xs p-2 border-2 border-cyan-500 text-cyan-600 dark:text-cyan-400 rounded-lg hover:bg-cyan-50 dark:hover:bg-cyan-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <BookPlus className="w-4 h-4 inline mr-1" />
                        Add to Document Library
                      </button>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Document Form Modal */}
      <DocumentFormModal
        formModalRef={formModalRef}
        onUploadSuccess={handleFormSubmitSuccess}
        setResponseRefNo={setResponseRefNo}
        setResponseRefNoTrue={setResponseRefNoTrue}
      />

      {/* Success Dialog */}
      <SuccessDialog
        isOpen={showSuccessDialog}
        onClose={handleSuccessDialogClose}
        refNo={successData.refNo}
        fileName={selectedFiles?.[0]?.name}
        fileCount={successData.fileCount}
      />

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.1);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.5);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.7);
        }
      `}</style>
    </div>
  );
}
