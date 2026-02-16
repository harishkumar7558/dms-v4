import { createDocumentWithResponseRefNo } from "@/app/actions";
import DocumentFormModal from "@/components/dialog/DocumentFormModal";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, FolderPlus, Star, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

// Dialog Components (make sure to import these or create them)
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import { callSoapService } from "@/api/callSoapService";

// Define allowed file types (customize as needed)
const ALLOWED_FILE_TYPES = [
  "image/",

  "video/",
  "audio/",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

const UploadFiles = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [primaryFileId, setPrimaryFileId] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const formModalRef = useRef(null);
  const dispatch = useDispatch();
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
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
  const [categoryList, setCategoryList] = useState([]);

  useEffect(() => {
    if (responseRefNo) {
      handleUploadFileApi();
    }
  }, [responseRefNo]);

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

  // Handle drag over event
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  // Handle drag leave event
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  // Handle file input change
  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
  };

  // Process uploaded files
  const handleFiles = (files) => {
    // Validate files
    // const validFiles = files.filter((file) =>
    //   ALLOWED_FILE_TYPES.some(
    //     (type) => file.type.startsWith(type) || file.type.includes(type),
    //   ),
    // );
    const validFiles = files;
    if (files.length === 0) {
      openDialog({
        title: "No Files Selected",
        description: "Please select at least one file to upload.",
        destructive: true,
      });
      return;
    }

    if (validFiles.length === 0) {
      openDialog({
        title: `No Valid Files Selected`,
        description:
          "No valid files selected. Please upload supported file types.",
        destructive: true,
      });
      return;
    }

    setIsUploading(true);
    const newFiles = validFiles.map((file, index) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      file: file,
      progress: 100,
      isPrimary: false,
    }));

    // Simulate upload delay
    setTimeout(() => {
      setUploadedFiles((prev) => {
        const updated = [...prev, ...newFiles];
        // Auto-set first file as primary if no primary exists
        if (!primaryFileId && updated.length > 0) {
          setPrimaryFileId(updated[0].id);
        }
        return updated;
      });
      setIsUploading(false);

      // openDialog({
      //   title: "Success",
      //   description: `${validFiles.length} file(s) uploaded successfully.`,
      // })
    }, 1000);
  };

  // Remove a file from the uploaded list
  const removeFile = (id) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== id));

    // If removing primary file, set a new primary
    if (primaryFileId === id) {
      const remainingFiles = uploadedFiles.filter((file) => file.id !== id);
      setPrimaryFileId(remainingFiles.length > 0 ? remainingFiles[0].id : null);
    }
  };

  // Set primary file
  const setPrimaryFile = (id, e) => {
    e.stopPropagation();
    setPrimaryFileId(id);

    openDialog({
      title: "Primary File Set",
      description: `${
        uploadedFiles.find((f) => f.id === id)?.name
      } is now the primary file.`,
    });
  };

  // Add all files to library
  const handleAddToLibrary = () => {
    if (categoryList.length === 0) {
      openDialog({
        title: "Access Denied",
        description:
          "Category list is empty. Please contact your administrator.",
        destructive: true,
      });
      return;
    }
    if (uploadedFiles.length === 0) {
      openDialog({
        title: "Least One File Required",
        description: "Please upload at least one file to add to the library.",
        destructive: true,
      });
      return;
    }

    if (!primaryFileId) {
      openDialog({
        title: "Set Primary File",
        description: "Please set a primary file before adding to library.",
        destructive: true,
      });
      return;
    }

    // Open the DocumentFormModal
    if (formModalRef.current) {
      formModalRef.current.showModal();
    }
  };

  // Handle successful form submission
  const handleFormSubmitSuccess = async () => {
    setIsProcessing(true);
  };

  const handleUploadFileApi = async () => {
    console.log("🚀 Starting handleUploadFileApi");
    console.log("📋 Response Ref No:", responseRefNo);
    console.log("📁 Total Uploaded Files:", uploadedFiles.length);
    console.log("⭐ Primary File ID:", primaryFileId);

    try {
      if (responseRefNo) {
        // Use all uploaded files
        const filesToAdd = [...uploadedFiles];

        console.log("📦 Files to Add:", filesToAdd.length);

        // Sort files: primary file first, then others
        const sortedFiles = filesToAdd.sort((a, b) => {
          if (a.id === primaryFileId) return -1;
          if (b.id === primaryFileId) return 1;
          return 0;
        });

        // Find primary file index
        const primaryFileIndex = sortedFiles.findIndex(
          (file) => file.id === primaryFileId,
        );

        console.log(
          "🔄 Sorted Files Order:",
          sortedFiles.map((f) => f.name),
        );
        console.log("⭐ Primary File Index:", primaryFileIndex);

        // Extract File objects from the sorted files
        const fileObjects = sortedFiles.map((file) => file.file);

        // Call createDocument with ALL files at once
        const result = await dispatch(
          createDocumentWithResponseRefNo(
            fileObjects, // Pass array of files
            selectedType || "",
            analysisSummary || [],
            localQuestions || [],
            userData.clientURL,
            userData.userEmail,
            userData.domain,
            responseRefNo,
            primaryFileIndex, // Pass primary file index
          ),
        );

        console.log("📊 UPLOAD RESULT:", result);

        if (result && result.successfulUploads > 0) {
          // Clear all uploaded files
          setUploadedFiles([]);
          setPrimaryFileId(null);

          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }

          if (result.successfulUploads === result.totalFiles) {
            console.log("✅ ALL FILES UPLOADED SUCCESSFULLY!");
            // Show success dialog instead of toast
            setShowSuccessDialog(true);
          } else {
            console.warn("⚠️ SOME FILES FAILED TO UPLOAD");

            openDialog({
              title: "Partial Success",
              description: `${result.successfulUploads} of ${result.totalFiles} files uploaded successfully.`,
            });
          }
        } else {
          throw new Error("No files were uploaded successfully");
        }
      } else {
        console.error("❌ No responseRefNo available");

        openDialog({
          title: "No Reference Number",
          description: "No reference number available for upload.",
          destructive: true,
        });
      }
    } catch (error) {
      console.error("❌ CRITICAL ERROR in handleUploadFileApi:", error);
      console.error("Error Stack:", error.stack);

      openDialog({
        title: "Critical Error",
        description: `Failed to add files to library: ${error.message}`,
        destructive: true,
      });
    } finally {
      console.log("🏁 Finished handleUploadFileApi");
      setIsProcessing(false);
    }
  };

  // Format file size for display
  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Get file icon based on type
  const getFileIcon = (type) => {
    if (type.startsWith("image/")) return "🖼️";
    if (type.startsWith("video/")) return "🎥";
    if (type.startsWith("audio/")) return "🎵";
    if (type.includes("pdf")) return "📄";
    if (type.includes("word") || type.includes("document")) return "📝";
    if (type.includes("sheet") || type.includes("excel")) return "📊";
    return "📎";
  };

  return (
    <div className="h-[calc(100vh-18vh)] w-[calc(100vw-10vw)] px-3 relative">
      {/* Processing Dialog */}
      <Dialog open={isProcessing} onOpenChange={setIsProcessing}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Processing Files</DialogTitle>
            <DialogDescription className="text-center">
              Please wait while we add your files to the library
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center space-y-6 py-4">
            <motion.div
              className="relative w-24 h-24"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            >
              <div className="absolute inset-0 border-4 border-t-teal-500 border-r-amber-500 border-b-teal-500 border-l-amber-500 rounded-full" />
              <motion.div
                className="absolute inset-0 border-4 border-t-transparent border-r-transparent border-b-transparent border-l-transparent rounded-full"
                animate={{ rotate: -360 }}
                transition={{
                  repeat: Infinity,
                  duration: 1.5,
                  ease: "linear",
                }}
              />
            </motion.div>
            <motion.div
              className="text-xl font-semibold text-center"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              Processing Files...
            </motion.div>
            <motion.div
              className="text-sm text-center text-gray-600 space-y-2"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              Adding {uploadedFiles.length} file
              {uploadedFiles.length > 1 ? "s" : ""} to your library
              <span className="font-semibold">This may take a few seconds</span>
            </motion.div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-green-600">
              Success!
            </DialogTitle>
            <DialogDescription className="text-center">
              Your files have been successfully saved to the library
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center space-y-6 py-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 15,
              }}
            >
              <CheckCircle className="w-20 h-20 text-green-500" />
            </motion.div>
            <motion.div
              className="text-lg font-semibold text-center text-gray-700"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              Files Saved Successfully!
            </motion.div>
            <motion.div
              className="text-sm text-center text-gray-600"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <div className=" font-semibold">
                ---YOUR REF NO :
                <span className="font-semibold text-green-600">
                  [{responseRefNo}]
                </span>
                ---{" "}
              </div>
            </motion.div>
            <motion.button
              onClick={() => {
                setShowSuccessDialog(false);
                navigate("/document-list");
              }}
              className="w-full py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Continue
            </motion.button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Header */}
      <motion.div
        className="text-center mb-8 mt-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-extrabold text-teal-600 mb-3">
          File Upload Hub
        </h1>
        <div className="text-lg text-gray-600 max-w-md italic mx-auto">
          -- Securely upload and manage your files with ease --
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {uploadedFiles.length === 0 ? (
            // Centered Upload Area (Initial State)
            <motion.div
              key="centered-upload"
              className="flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5 }}
            >
              <div
                className={`
                  relative w-64 h-64 rounded-full 
                  transition-all duration-500 cursor-pointer shadow-2xl bg-teal-500/20
                  ${
                    isDragging
                      ? "border-teal-400 bg-teal-500/30 scale-105 shadow-teal-500/50"
                      : "border-teal-500/40 bg-teal-500/20 hover:border-teal-400/60 hover:shadow-teal-500/30"
                  }
                `}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <motion.div
                  className="absolute inset-0 flex flex-col items-center justify-center"
                  animate={isUploading ? { scale: [1, 1.05, 1] } : {}}
                  transition={{
                    repeat: isUploading ? Infinity : 0,
                    duration: 1,
                  }}
                >
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center 
                      mb-4 transition-transform duration-500 shadow-lg
                      ${
                        isDragging
                          ? "scale-110 shadow-teal-500/50"
                          : "hover:scale-110"
                      }
                      ${isUploading ? "animate-pulse" : ""}
                    `}
                  >
                    {isUploading ? (
                      <motion.div
                        className="w-5 h-5 border-4 border-t-transparent border-teal-500 rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{
                          repeat: Infinity,
                          duration: 1,
                          ease: "linear",
                        }}
                      />
                    ) : (
                      <Upload className="w-5 h-5 text-amber-500" />
                    )}
                  </div>
                  <div className="text-center px-6">
                    <div className="text-sm font-bold text-teal-600 mb-2">
                      {isUploading
                        ? "Uploading..."
                        : isDragging
                          ? "Drop to upload"
                          : "Upload Files"}
                    </div>
                    <div className="text-xs text-gray-600">
                      Drag & drop or click to select
                    </div>
                  </div>
                </motion.div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileInput}
                  multiple
                  // accept={ALLOWED_FILE_TYPES.join(",")}
                  className="hidden"
                />
              </div>
            </motion.div>
          ) : (
            // Left-Right Layout (After Upload)
            <motion.div
              key="split-layout"
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              {/* Left Side - Upload Area */}
              <motion.div
                className="flex items-center justify-center"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div
                  className={`
                    relative w-80 h-80 rounded-full 
                    transition-all duration-500 cursor-pointer shadow-2xl bg-teal-500/20 
                    ${
                      isDragging
                        ? "border-teal-400 bg-teal-500/30 scale-105 shadow-teal-500/50 shadow-xl"
                        : "border-teal-500/40 bg-teal-500/20 hover:border-teal-400/60 hover:shadow-teal-500/30 shadow-xl"
                    }
                  `}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <motion.div
                    className="absolute inset-0 flex flex-col items-center justify-center"
                    animate={isUploading ? { scale: [1, 1.05, 1] } : {}}
                    transition={{
                      repeat: isUploading ? Infinity : 0,
                      duration: 1,
                    }}
                  >
                    <div
                      className={`
                        w-20 h-20 rounded-full flex items-center justify-center 
                        mb-6 transition-transform duration-500 shadow-lg
                        ${
                          isDragging
                            ? "scale-110 shadow-teal-500/50"
                            : "hover:scale-110"
                        }
                        ${isUploading ? "animate-pulse" : ""}
                      `}
                    >
                      {isUploading ? (
                        <motion.div
                          className="w-10 h-10 border-4 border-t-transparent border-teal-500 rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{
                            repeat: Infinity,
                            duration: 1,
                            ease: "linear",
                          }}
                        />
                      ) : (
                        <Upload className="w-10 h-10 text-amber-500" />
                      )}
                    </div>
                    <div className="text-center px-6">
                      <div className="text-xl font-semibold text-teal-600 mb-2">
                        {isUploading
                          ? "Uploading..."
                          : isDragging
                            ? "Drop to upload"
                            : "Upload More"}
                      </div>
                      <div className="text-sm text-gray-600">
                        Drag & drop or click
                      </div>
                    </div>
                  </motion.div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileInput}
                    multiple
                    accept={ALLOWED_FILE_TYPES.join(",")}
                    className="hidden"
                  />
                </div>
              </motion.div>

              {/* Right Side - Uploaded Files List */}
              <motion.div
                className="space-y-6"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-md font-bold text-teal-600 flex items-center gap-3">
                    Files ({uploadedFiles.length})
                  </h3>
                  {primaryFileId && (
                    <span className="text-md text-amber-600 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-500" />
                      Primary file selected
                    </span>
                  )}
                </div>
                <motion.div
                  className="space-y-4 h-[calc(100vh-70vh)] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teal-500 scrollbar-track-gray-800"
                  initial="hidden"
                  animate="visible"
                >
                  <AnimatePresence>
                    {uploadedFiles.map((file, index) => (
                      <motion.div
                        key={file.id}
                        className={`
                          relative div-1 mt-2 p-2 rounded-lg border-2 transition-all duration-300 backdrop-blur-sm
                          ${
                            primaryFileId === file.id
                              ? "bg-amber-50 border-amber-300 dark:border-amber-600 dark:bg-slate-950 shadow-lg shadow-amber-500/30"
                              : "bg-gray-50 dark:bg-gray-950 border-gray-100"
                          }
                        `}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        layout
                      >
                        {primaryFileId === file.id && (
                          <div className="absolute -top-2 -right-2 z-10">
                            <motion.div
                              initial={{ scale: 0, rotate: -180 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{
                                type: "spring",
                                stiffness: 500,
                                damping: 30,
                              }}
                              className="bg-amber-500 p-2 rounded-full div-1 shadow-lg"
                            >
                              <Star className="w-4 h-4 text-white fill-white" />
                            </motion.div>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 flex-1 min-w-0">
                            <div className="text-2xl flex-shrink-0 text-amber-500">
                              {getFileIcon(file.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sm text-teal-600 truncate">
                                {file.name}
                                {primaryFileId === file.id && (
                                  <span className="ml-2 text-xs text-amber-600 font-normal">
                                    (Primary)
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-600">
                                {formatFileSize(file.size)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3 flex-shrink-0">
                            <motion.button
                              onClick={(e) => setPrimaryFile(file.id, e)}
                              className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ${
                                primaryFileId === file.id
                                  ? "bg-amber-500/20 border-2 border-amber-500"
                                  : "bg-gray-200/50 border-2 border-gray-300 hover:bg-amber-500/10 hover:border-amber-400"
                              }`}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              title="Set as primary"
                            >
                              <Star
                                className={`w-3 h-3 ${
                                  primaryFileId === file.id
                                    ? "text-amber-500 fill-amber-500"
                                    : "text-gray-400"
                                }`}
                              />
                            </motion.button>
                            <motion.button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFile(file.id);
                              }}
                              className="w-5 h-5 rounded-full  flex items-center justify-center transition-all duration-200"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <X className="w-3 h-3 text-red-600 hover:text-red-700 " />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
                <div className="relative group">
                  <motion.button
                    onClick={handleAddToLibrary}
                    disabled={
                      uploadedFiles.length === 0 ||
                      isProcessing ||
                      !primaryFileId
                    }
                    className={`
                      w-full py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-3
                      transition-all duration-300 bg-teal-500 text-white hover:shadow-2xl hover:shadow-teal-500/50
                      ${
                        uploadedFiles.length === 0 ||
                        isProcessing ||
                        !primaryFileId
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }
                    `}
                    whileHover={
                      uploadedFiles.length > 0 && !isProcessing && primaryFileId
                        ? { scale: 1.02 }
                        : {}
                    }
                    whileTap={
                      uploadedFiles.length > 0 && !isProcessing && primaryFileId
                        ? { scale: 0.98 }
                        : {}
                    }
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <FolderPlus className="w-4 h-4" />
                    Add All to Library ({uploadedFiles.length})
                  </motion.button>
                  {/* Tooltip */}
                  {(uploadedFiles.length === 0 || !primaryFileId) && (
                    <motion.div
                      className="
                        absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2
                        hidden group-hover:block
                        bg-teal-800 text-white text-xs font-medium
                        py-1 px-3 rounded-lg shadow-lg
                        border border-teal-500/30
                        whitespace-nowrap
                      "
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {!primaryFileId
                        ? "Please set a primary file (click star icon)"
                        : "Please upload files to add to the library"}
                      <div
                        className="
                        absolute top-full left-1/2 transform -translate-x-1/2
                        w-2 h-2 bg-teal-800 rotate-45
                        border-b border-r border-teal-500/30
                      "
                      />
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* DocumentFormModal */}
        <DocumentFormModal
          formModalRef={formModalRef}
          onUploadSuccess={handleFormSubmitSuccess}
          setResponseRefNo={setResponseRefNo}
          setResponseRefNoTrue={setResponseRefNoTrue}
        />
      </div>

      <style>{`
        .scrollbar-thin {
          scrollbar-width: thin;
        }
        .scrollbar-thumb-teal-500 {
          scrollbar-color: #2dd4bf #1e293b;
        }
        .scrollbar-track-gray-800 {
          scrollbar-track-color: #1e293b;
        }
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-thumb {
          background: #2dd4bf;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-track {
          background: #1e293b;
        }
      `}</style>
    </div>
  );
};

export default UploadFiles;
