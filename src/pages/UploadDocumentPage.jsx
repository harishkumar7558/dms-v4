

import {
  clearLocalQuestions,
  clearMessages,
  navigateNextTab,
  setAnalysisComplete,
  setAnalysisSummary,
  setDocumentAnalysis,
  setError,
  setSelectedType,
} from "@/app/actions";
import AnalysisView from "@/components/AnalysisView";
import PageHeader from "@/components/PageHeader";
import UploadArea from "@/components/UploadArea";
import { useTheme } from "@/contexts/ThemeProvider";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useOutletContext } from "react-router-dom";

export const UploadDocumentPage = () => {
  const { uploadRef } = useOutletContext();
  const { theme } = useTheme();
  const dispatch = useDispatch();
  const location = useLocation();
  const isAnalysisComplete = useSelector((state) => state.isAnalysisComplete);
  const documentTypes = useSelector((state) => state.selectedType);
  const docData = useSelector((state) => state.documentAnalysis);
  // 
  // const extractedDocument = useSelector((state) => state.extractedDocumentData);

  const documentAnalysis = {
    documentType: documentTypes,
    documentData: docData,
  };
  console.log("documentAnalysis from UploadDocumentPage", documentAnalysis);
  const isLoading = useSelector((state) => state.isLoading);
  const error = useSelector((state) => state.error);
  const file = useSelector((state) => state.file);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [nextTabToAnalysisView, setNextTabToAnalysisView] = useState(false);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  const handleFileUpload = (files) => {
    if (!files || files.length === 0 || !(files[0] instanceof File)) {
      dispatch(setError("Please select a valid file"));
      return;
    }
    dispatch(clearMessages());
    dispatch(navigateNextTab(files[0]));
  };

  const handleReset = () => {
    dispatch(setAnalysisComplete(false));
    dispatch(setDocumentAnalysis(null));
    dispatch(setSelectedType(""));
    dispatch(setAnalysisSummary([]));
    dispatch(clearLocalQuestions());
    dispatch(setError(""));
    setPreviewUrl(null);
    dispatch(clearMessages());
    setIsChatOpen(false);
    setNextTabToAnalysisView(false);
  };

  useEffect(() => {
    if (uploadRef) {
      uploadRef.current = { reset: handleReset };
    }
  }, [uploadRef]);

  return (
    <div className="w-full  bg-white dark:bg-slate-900 min-h-[calc(100vh-3rem)] overflow-auto">
      <div className="">
        {!nextTabToAnalysisView ? (
          <UploadArea
            theme={theme}
            isUploading={isLoading}
            handleFileUpload={handleFileUpload}
            setNextTabToAnalysisView={setNextTabToAnalysisView}
            errorMessage={error}
          />
        ) : (
          <AnalysisView
            file={file}
            previewUrl={previewUrl}
            documentAnalysis={documentAnalysis}
            isLoadingTranslation={isLoading}
            isChatOpen={isChatOpen}
            setIsChatOpen={setIsChatOpen}
            setNextTabToAnalysisView={setNextTabToAnalysisView}
          />
        )}
      </div>
    </div>
  );
};
