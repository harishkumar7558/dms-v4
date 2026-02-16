import { callSoapService } from "@/api/callSoapService";
import { convertDataModelToStringData } from "@/utils/dataModelConverter";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { stripMarkdownCodeBlock } from "../utils/stripMarkdownCodeBlock";

const API_URL = import.meta.env.VITE_AI_API_BASE_URL;
const API_URI = import.meta.env.VITE_AI_END_POINT;
export const removeLocalQuestion = (question) => ({
  type: "REMOVE_LOCAL_QUESTION",
  payload: question,
});

export const setSessionId = (sessionId) => ({
  type: "SET_SESSION_ID",
  payload: sessionId,
});

export const setDetectedDocumentType = (documentType) => ({
  type: "SET_DETECTED_DOCUMENT_TYPE",
  payload: documentType,
});

export const setExtractedDocumentData = (documentData) => ({
  type: "SET_EXTRACTED_DOCUMENT_DATA",
  payload: documentData,
});

export const setReferenceNo = (referenceNo) => ({
  type: "SET_REFERENCE_NO",
  payload: referenceNo,
});

export const setDocumentId = (documentId) => ({
  type: "SET_DOCUMENT_ID",
  payload: documentId,
});

// Update the handleDeleteItem function in your component
const handleDeleteItem = (index) => {
  const itemToDelete = analysisSummary[index];

  // Remove from analysis summary
  const updatedSummary = analysisSummary.filter((_, i) => i !== index);
  dispatch(setAnalysisSummary(updatedSummary));

  // Also remove from localQuestions if it exists there
  if (localQuestions.some((q) => q.question === itemToDelete.question)) {
    dispatch(removeLocalQuestion(itemToDelete.question));
  }

  openDialog({
    title: "Question Removed",
    description: "The question has been removed from the analysis summary.",
    destructive: false,
  });
};

export const formatNormalDate = (date) => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}${mm}${dd}`;
};

export const formatNormalTime = (date) => {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}${mm}${ss}`;
};

export const getSessionID = async () => {
  const now = new Date();
  const date = formatNormalDate(now);
  const time = formatNormalTime(now);
  return date + time;
};

// Add this to your Redux actions if you want individual file progress tracking
export const setFileUploadProgress = (fileProgress) => ({
  type: "SET_FILE_UPLOAD_PROGRESS",
  payload: fileProgress,
});

export const setDocumentAnalysis = (analysis) => ({
  type: "SET_DOCUMENT_ANALYSIS",
  payload: analysis,
});

export const setJsonQuestions = (jsonQuestions) => ({
  type: "JSON_EXTRACTED_FOR_AI_QUESTIONS",
  payload: jsonQuestions,
});

export const CLEAR_MESSAGES = "CLEAR_MESSAGES";

export const clearMessages = () => ({
  type: CLEAR_MESSAGES,
});

export const setAnalysisComplete = (isComplete) => ({
  type: "SET_ANALYSIS_COMPLETE",
  payload: isComplete,
});

export const addMessage = (message) => ({
  type: "ADD_MESSAGE",
  payload: message,
});

export const addLocalQuestion = (questionData) => ({
  type: "ADD_LOCAL_QUESTION",
  payload: questionData,
});

export const setAnalysisSummary = (summary) => ({
  type: "SET_ANALYSIS_SUMMARY",
  payload: summary,
});

export const appendAnalysisSummary = (summary) => ({
  type: "APPEND_ANALYSIS_SUMMARY",
  payload: summary,
});

export const setSelectedType = (type) => ({
  type: "SET_SELECTED_TYPE",
  payload: type,
});

export const setLoading = (isLoading) => ({
  type: "SET_LOADING",
  payload: isLoading,
});

export const setError = (error) => ({
  type: "SET_ERROR",
  payload: error,
});

export const setSuccessMessage = (message) => ({
  type: "SET_SUCCESS_MESSAGE",
  payload: message,
});

export const setFetchedDocument = (document) => ({
  type: "SET_FETCHED_DOCUMENT",
  payload: document,
});

export const clearLocalQuestions = () => ({
  type: "CLEAR_LOCAL_QUESTIONS",
});

export const navigateNextTab = (file) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const formData = new FormData();
    formData.append("File", file);
    dispatch({ type: "SET_FILE", payload: file });
  } catch (error) {
    dispatch(setError("Error uploading file"));
    console.error("Error uploading file:", error);
  } finally {
    dispatch(setLoading(false));
  }
};

export const setS3Key = (s3Key) => ({
  type: "SET_S3_KEY",
  payload: s3Key,
});

// export const extractDocumentData =
//   (file, userEmail, clientURL, domain) => async (dispatch, getState) => {
//     let refSeqNo = null;
//     let session_id = null;
//     let document_id = null;
//     let s3_key = null;

//     try {
//       debugger;
//       // 1. Create document metadata in SYNM_DMS_MASTER
//       const documentData = {
//         REF_SEQ_NO: -1,
//         DOC_RELATED_CATEGORY: "",
//         USER_NAME: userEmail,
//         ENT_DATE: "",
//       };

//       console.log("documentData", documentData);

//       const payload = {
//         UserName: userEmail,
//         DModelData: convertDataModelToStringData(
//           "SYNM_DMS_MASTER",
//           documentData,
//         ),
//       };

//       console.log("payload of synm_dms_master", payload);

//       const masterResponse = await callSoapService(
//         clientURL,
//         "DataModel_SaveData",
//         payload,
//       );
//       debugger;

//       refSeqNo = masterResponse.match(/'(\d+)'/)?.[1] || "";
//       if (!refSeqNo) {
//         throw new Error("Failed to get reference number from master response");
//       }

//       console.log("refSeqNo", refSeqNo);

//       dispatch(setReferenceNo(refSeqNo));

//       // 2. Validate primary document rules
//       const existingDocsPayload = {
//         DataModelName: "SYNM_DMS_DETAILS",
//         WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
//         Orderby: "",
//       };

//       const existingDocsResponse = await callSoapService(
//         clientURL,
//         "DataModel_GetData",
//         existingDocsPayload,
//       );

//       console.log("existingDocsResponse", existingDocsResponse);

//       const existingDocs = Array.isArray(existingDocsResponse)
//         ? existingDocsResponse
//         : existingDocsResponse?.Data || [];

//       console.log("existingDocs", existingDocs);

//       const existingPrimaryCount = existingDocs.filter(
//         (doc) => doc.IS_PRIMARY_DOCUMENT === "T",
//       ).length;

//       console.log("existingPrimaryCount", existingPrimaryCount);

//       if (existingPrimaryCount > 0) {
//         dispatch(
//           setError(
//             "A primary document already exists. You can only upload supporting documents.",
//           ),
//         );

//         // Clean up master record since we're not proceeding
//         await cleanupMasterRecord(refSeqNo, clientURL);
//         return;
//       }

//       const isPrimaryDocument = existingPrimaryCount === 0;

//       console.log("isPrimaryDocument", isPrimaryDocument);

//       const payloadData = {
//         user_id: userEmail,
//         organization_id: domain,
//       };
//       // Create session
//       const sessionResponse = await axios.post(
//         `${API_URI}/v1/session/create`,
//         payloadData,
//         {
//           headers: {
//             // "user-id": userEmail,
//             // "client-id": domain,
//             "ngrok-skip-browser-warning": "true",
//           },
//         },
//       );

//       console.log("sessionResponse", sessionResponse.data.session_id);
//       session_id = sessionResponse.data.session_id;
//       dispatch(setSessionId(session_id));

//       // Upload file
//       const formData = new FormData();
//       formData.append("user_id", userEmail);
//       formData.append("organization_id", domain);
//       formData.append("upload_session_id", session_id);
//       formData.append("file", file);
//       formData.append("ref_seq_no", refSeqNo);
//       formData.append("doc_type", "");
//       formData.append("product", "iStreams");
//       formData.append("module", "dms");
//       formData.append("form", "upload");
//       formData.append("year", new Date().getFullYear());
//       debugger;

//       const uploadResponse = await axios.post(
//         `${API_URI}/v1/documents/upload`,
//         formData,
//         {
//           headers: {
//             "ngrok-skip-browser-warning": "true",
//           },
//         },
//       );
//       debugger;
//       console.log("uploadResponse", uploadResponse.data);
//       document_id = uploadResponse.data.document_id;
//       s3_key = uploadResponse.data.s3_key;
//       const document_type = uploadResponse.data.detected_document_type;

//       dispatch(setDocumentId(document_id));

//       dispatch(setS3Key(s3_key));

//       // await extractInfo(userEmail, domain);
//       await dispatch(extractInfo(userEmail, domain, document_id));
//     } catch (error) {
//       debugger;
//       console.error("Error in extractDocumentData:", error);

//       // Clean up all created records if they exist
//       try {
//         await cleanupAllRecords(refSeqNo, clientURL);
//       } catch (cleanupError) {
//         console.error("Error during cleanup:", cleanupError);
//       }

//       dispatch(setError("Error uploading file: " + error.message));
//     }
//   };

export const extractDocumentData =
  (file, userEmail, clientURL, domain) => async (dispatch, getState) => {
    let refSeqNo = null;
    let session_id = null;
    let document_id = null;
    let s3_key = null;

    try {
      // 1. Create document metadata in SYNM_DMS_MASTER
      const documentData = {
        REF_SEQ_NO: -1,
        DOC_RELATED_CATEGORY: "",
        USER_NAME: userEmail,
        ENT_DATE: "",
      };

      const payload = {
        UserName: userEmail,
        DModelData: convertDataModelToStringData(
          "SYNM_DMS_MASTER",
          documentData,
        ),
      };

      const masterResponse = await callSoapService(
        clientURL,
        "DataModel_SaveData",
        payload,
      );

      refSeqNo = masterResponse.match(/'(\d+)'/)?.[1] || "";
      if (!refSeqNo) {
        throw new Error("Failed to get reference number from master response");
      }

      dispatch(setReferenceNo(refSeqNo));

      // 2. Validate primary document rules
      const existingDocsPayload = {
        DataModelName: "SYNM_DMS_DETAILS",
        WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
        Orderby: "",
      };

      const existingDocsResponse = await callSoapService(
        clientURL,
        "DataModel_GetData",
        existingDocsPayload,
      );

      const existingDocs = Array.isArray(existingDocsResponse)
        ? existingDocsResponse
        : existingDocsResponse?.Data || [];

      const existingPrimaryCount = existingDocs.filter(
        (doc) => doc.IS_PRIMARY_DOCUMENT === "T",
      ).length;

      if (existingPrimaryCount > 0) {
        dispatch(
          setError(
            "A primary document already exists. You can only upload supporting documents.",
          ),
        );
        await cleanupMasterRecord(refSeqNo, clientURL);
        return;
      }

      const isPrimaryDocument = existingPrimaryCount === 0;

      const payloadData = {
        user_id: userEmail,
        organization_id: domain,
      };

      // Create session
      const sessionResponse = await axios.post(
        `${API_URI}/v1/session/create`,
        payloadData,
        {
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      session_id = sessionResponse.data.session_id;
      dispatch(setSessionId(session_id));

      // Upload file
      const formData = new FormData();
      formData.append("user_id", userEmail);
      formData.append("organization_id", domain);
      formData.append("upload_session_id", session_id);
      formData.append("file", file);
      formData.append("ref_seq_no", refSeqNo);
      formData.append("doc_type", "");
      formData.append("product", "iStreams");
      formData.append("module", "dms");
      formData.append("form", "upload");
      formData.append("year", new Date().getFullYear());

      const uploadResponse = await axios.post(
        `${API_URI}/v1/documents/upload`,
        formData,
        {
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      document_id = uploadResponse.data.document_id;
      s3_key = uploadResponse.data.s3_key;
      const document_type = uploadResponse.data.detected_document_type;

      dispatch(setDocumentId(document_id));
      dispatch(setS3Key(s3_key));

      // FIX: Pass document_id to extractInfo and await it properly
      await dispatch(extractInfo(userEmail, domain, document_id));
    } catch (error) {
      console.error("Error in extractDocumentData:", error);

      try {
        await cleanupAllRecords(refSeqNo, clientURL);
      } catch (cleanupError) {
        console.error("Error during cleanup:", cleanupError);
      }

      dispatch(setError("Error uploading file: " + error.message));
    }
  };

export const extractInfo =
  (userEmail, domain, document_id) => async (dispatch, getState) => {
    // FIX: Return a promise properly
    return new Promise((resolve, reject) => {
      setTimeout(async () => {
        try {
          debugger;
          const extractResponse = await axios.get(
            `${API_URI}/v1/documents/${document_id}/content`,
            {
              params: {
                user_id: userEmail,
                organization_id: domain,
              },
              headers: {
                "ngrok-skip-browser-warning": "true",
              },
            },
          );

          console.log("extractResponse", extractResponse.data);

          const extractedData = extractResponse.data.extracted_text || "";
          const document_type = extractResponse.data.doc_type;

          dispatch(setDetectedDocumentType(document_type || ""));
          dispatch(setExtractedDocumentData(extractedData));

          // FIX: Format the response properly
          const formatResponse = (data) => {
            if (typeof data === "string") {
              const lines = data
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean);
              return lines.length > 1
                ? lines.map((line) => `• ${line}`).join("\n")
                : data;
            }
            return JSON.stringify(data, null, 2);
          };

          const formattedData = formatResponse(extractedData);
          resolve(formattedData);
        } catch (error) {
          console.error("Error extracting document:", error);
          dispatch(setError("Error extracting document: " + error.message));
          reject(error);
        }
      }, 5000); // 5 second delay
    });
  };

// export const extractDocumentData =
//   (file, userEmail, clientURL, domain) => async (dispatch, getState) => {
//     let refSeqNo = null;
//     let session_id = null;
//     let document_id = null;
//     let s3_key = null;

//     try {
//       debugger;
//       // 1. Create document metadata in SYNM_DMS_MASTER
//       const documentData = {
//         REF_SEQ_NO: -1,
//         DOC_RELATED_CATEGORY: "",
//         USER_NAME: userEmail,
//         ENT_DATE: "",
//       };

//       console.log("documentData", documentData);

//       const payload = {
//         UserName: userEmail,
//         DModelData: convertDataModelToStringData(
//           "SYNM_DMS_MASTER",
//           documentData,
//         ),
//       };

//       console.log("payload of synm_dms_master", payload);

//       const masterResponse = await callSoapService(
//         clientURL,
//         "DataModel_SaveData",
//         payload,
//       );
//       debugger;

//       refSeqNo = masterResponse.match(/'(\d+)'/)?.[1] || "";
//       if (!refSeqNo) {
//         throw new Error("Failed to get reference number from master response");
//       }

//       console.log("refSeqNo", refSeqNo);

//       dispatch(setReferenceNo(refSeqNo));

//       // 2. Validate primary document rules
//       const existingDocsPayload = {
//         DataModelName: "SYNM_DMS_DETAILS",
//         WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
//         Orderby: "",
//       };

//       const existingDocsResponse = await callSoapService(
//         clientURL,
//         "DataModel_GetData",
//         existingDocsPayload,
//       );

//       console.log("existingDocsResponse", existingDocsResponse);

//       const existingDocs = Array.isArray(existingDocsResponse)
//         ? existingDocsResponse
//         : existingDocsResponse?.Data || [];

//       console.log("existingDocs", existingDocs);

//       const existingPrimaryCount = existingDocs.filter(
//         (doc) => doc.IS_PRIMARY_DOCUMENT === "T",
//       ).length;

//       console.log("existingPrimaryCount", existingPrimaryCount);

//       if (existingPrimaryCount > 0) {
//         dispatch(
//           setError(
//             "A primary document already exists. You can only upload supporting documents.",
//           ),
//         );

//         // Clean up master record since we're not proceeding
//         await cleanupMasterRecord(refSeqNo, clientURL);
//         return;
//       }

//       const isPrimaryDocument = existingPrimaryCount === 0;

//       console.log("isPrimaryDocument", isPrimaryDocument);

//       const payloadData = {
//         user_id: userEmail,
//         organization_id: domain,
//       };
//       // Create session
//       const sessionResponse = await axios.post(
//         `${API_URI}/v1/session/create`,
//         payloadData,
//         {
//           headers: {
//             // "user-id": userEmail,
//             // "client-id": domain,
//             "ngrok-skip-browser-warning": "true",
//           },
//         },
//       );

//       console.log("sessionResponse", sessionResponse.data.session_id);
//       session_id = sessionResponse.data.session_id;
//       dispatch(setSessionId(session_id));

//       // Upload file
//       const formData = new FormData();
//       formData.append("user_id", userEmail);
//       formData.append("organization_id", domain);
//       formData.append("upload_session_id", session_id);
//       formData.append("file", file);
//       formData.append("ref_seq_no", refSeqNo);
//       formData.append("doc_type", "");
//       formData.append("product", "iStreams");
//       formData.append("module", "dms");
//       formData.append("form", "upload");
//       formData.append("year", new Date().getFullYear());
//       debugger;

//       const uploadResponse = await axios.post(
//         `${API_URI}/v1/documents/upload`,
//         formData,
//         {
//           headers: {
//             "ngrok-skip-browser-warning": "true",
//           },
//         },
//       );
//       debugger;
//       console.log("uploadResponse", uploadResponse.data);
//       document_id = uploadResponse.data.document_id;
//       s3_key = uploadResponse.data.s3_key;
//       const document_type = uploadResponse.data.detected_document_type;

//       dispatch(setDocumentId(document_id));

//       dispatch(setS3Key(s3_key));

//       // Extract data after 5 seconds with proper error handling
//       const extractDataAfterDelay = () => {
//         return new Promise((resolve, reject) => {
//           setTimeout(async () => {
//             try {
//               debugger;
//               const extractResponse = await axios.get(
//                 `${API_URI}/v1/documents/${document_id}/content`,
//                 {
//                   params: {
//                     user_id: userEmail,
//                     organization_id: domain,
//                   },
//                   headers: {
//                     "ngrok-skip-browser-warning": "true",
//                   },
//                 },
//               );

//               console.log("extractResponse", extractResponse.data.text);

//               const extractedData = extractResponse.data.extracted_text || "";
//               const document_type = extractResponse.data.doc_type;

//               dispatch(setDetectedDocumentType(document_type || ""));
//               dispatch(setExtractedDocumentData(extractedData));
//               resolve(extractedData);

//               const formatResponse = (extractedData) => {
//                 if (
//                   typeof extractedData === "object" &&
//                   extractedData.extracted_text
//                 ) {
//                   const lines = extractedData.extracted_text
//                     .split("\n")
//                     .map((line) => line.trim())
//                     .filter(Boolean);

//                   return lines.length > 1
//                     ? lines.map((line) => `• ${line}`).join("\n")
//                     : extractedData.extracted_text;
//                 }

//                 if (typeof extractedData === "string") return extractedData;

//                 return JSON.stringify(extractedData, null, 2);
//               };
//             } catch (error) {
//               console.error("Error extracting document:", error);
//               dispatch(setError("Error extracting document: " + error.message));
//               // Resolve with null instead of rejecting to handle extraction error gracefully
//               resolve(null);
//             }
//           }, 5000); // 5 seconds delay
//         });
//       };

//       // Start extraction process - but don't let failures affect the main flow
//       extractDataAfterDelay()
//         .then((result) => {
//           // Extraction completed (either success or failure with null)
//           console.log("Extraction process completed", result);
//         })
//         .catch((error) => {
//           // This catch should never be hit now since we're resolving with null in the error case
//           console.error("Unexpected error in extraction process:", error);
//         });

//       // Always return document_id regardless of extraction success/failure
//       return document_id;
//     } catch (error) {
//       debugger;
//       console.error("Error in extractDocumentData:", error);

//       // Only clean up if document_id wasn't created
//       if (!document_id) {
//         // Clean up all created records if they exist
//         try {
//           await cleanupAllRecords(refSeqNo, clientURL);
//         } catch (cleanupError) {
//           console.error("Error during cleanup:", cleanupError);
//         }
//       }

//       dispatch(setError("Error uploading file: " + error.message));

//       // Return whatever we have (could be document_id if it was created)
//       return document_id || null;
//     }
//   };

// export const extractInfo =
//   (userEmail, domain) => async (dispatch, getState) => {
//     // Extract data after 10 seconds with proper error handling
//     debugger;
//     const extractDataAfterDelay = () => {
//       return new Promise((resolve, reject) => {
//         setTimeout(async () => {
//           try {
//             debugger;
//             const extractResponse = await axios.get(
//               `${API_URI}/v1/documents/${document_id}/content`,

//               {
//                 params: {
//                   user_id: userEmail,
//                   organization_id: domain,
//                 },
//                 headers: {
//                   "ngrok-skip-browser-warning": "true",
//                 },
//               },
//             );

//             console.log("extractResponse", extractResponse.data.text);

//             const extractedData = extractResponse.data.extracted_text || "";
//             const document_type = extractResponse.data.doc_type;

//             dispatch(setDetectedDocumentType(document_type || ""));
//             dispatch(setExtractedDocumentData(extractedData));
//             resolve(extractedData);
//             const formatResponse = (extractedData) => {
//               if (
//                 typeof extractedData === "object" &&
//                 extractedData.extracted_text
//               ) {
//                 const lines = extractedData.extracted_text
//                   .split("\n")
//                   .map((line) => line.trim())
//                   .filter(Boolean);

//                 return lines.length > 1
//                   ? lines.map((line) => `• ${line}`).join("\n")
//                   : extractedData.extracted_text;
//               }

//               if (typeof extractedData === "string") return extractedData;

//               return JSON.stringify(extractedData, null, 2);
//             };

//             return formatResponse(extractedData);
//           } catch (error) {
//             console.error("Error extracting document:", error);
//             dispatch(setError("Error extracting document: " + error.message));
//             reject(error);
//           }
//         }, 5000); // 1 second delay
//       });
//     };

//     // Start extraction process

//     try {
//       await extractDataAfterDelay();
//     } catch (error) {
//       return document_id;
//     }
//   };

// Helper function to clean up master record
export const cleanupMasterRecord = async (refSeqNo, clientURL) => {
  if (!refSeqNo) return;

  try {
    const deletePayload = {
      DataModelName: "SYNM_DMS_MASTER",
      WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
      Orderby: "",
    };
    await callSoapService(clientURL, "DataModel_DeleteData", deletePayload);
    console.log("Master record cleaned up successfully");
  } catch (error) {
    console.error("Error cleaning up master record:", error);
  }
};

// Helper function to clean up all records
export const cleanupAllRecords = async (refSeqNo, clientURL) => {
  if (!refSeqNo) return;

  try {
    // Clean up details first (due to foreign key constraints)
    const deleteDetailsPayload = {
      DataModelName: "SYNM_DMS_DETAILS",
      WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
      Orderby: "",
    };
    const responseDeleteDetails = await callSoapService(
      clientURL,
      "DataModel_DeleteData",
      deleteDetailsPayload,
    );
    console.log("Details records cleaned up successfully");
  } catch (error) {
    console.error("Error cleaning up details records:", error);
  }

  try {
    // Clean up master
    await cleanupMasterRecord(refSeqNo, clientURL);
  } catch (error) {
    console.error("Error cleaning up master record:", error);
  }
};

export const uploadFile = (file) => async (dispatch, getState) => {
  dispatch(setLoading(true));
  dispatch(setAnalysisComplete(false));
  debugger;
  try {
    const { detectedDocumentType, extractedDocumentData } = getState();
    dispatch(setDocumentAnalysis(extractedDocumentData));
    // dispatch(setSelectedType(detectedDocumentType || ""));
    dispatch({ type: "SET_FILE", payload: file });
  } catch (error) {
    dispatch(setError("Error uploading file: " + error.message));
    console.error("Error uploading file:", error);
  } finally {
    dispatch(setLoading(false));
  }
};

export const reExtract = (userEmail, domain) => async (dispatch, getState) => {
  try {
    debugger;
    const { documentId } = getState();
    const extractResponse = await axios.get(
      `${API_URI}/v1/documents/${documentId}/content`,

      {
        params: {
          user_id: userEmail,
          organization_id: domain,
        },
        headers: {
          "ngrok-skip-browser-warning": "true",
        },
      },
    );

    console.log("extractResponse", extractResponse.data.extracted_text);

    const extractedData = extractResponse.data.extracted_text || "";
    const document_type = extractResponse.data.doc_type;

    dispatch(setDetectedDocumentType(document_type || ""));
    dispatch(setExtractedDocumentData(extractedData));

    const formatResponse = (extractedData) => {
      if (typeof extractedData === "object" && extractedData.extracted_text) {
        const lines = extractedData.extracted_text
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);

        return lines.length > 1
          ? lines.map((line) => `• ${line}`).join("\n")
          : extractedData.extracted_text;
      }

      if (typeof extractedData === "string") return extractedData;

      return JSON.stringify(extractedData, null, 2);
    };

    return formatResponse(extractedData);
  } catch (error) {
    console.error("Error re-extracting document:", error);
  }
};

//arun api
export const askQuestion =
  (file, question, extractedText, translatedText, userEmail, domain) =>
  async (dispatch, getState) => {
    if (!file || !question.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: question,
      sender: "user",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    dispatch(addMessage(userMessage));
    dispatch(setLoading(true));
    debugger;
    try {
      const { sessionId } = getState();
      const { referenceNo } = getState();
      let response;

      // const res = await axios.get(
      //   `${API_URI}/api/v1/session/search`,
      //   {},
      //   {
      //     params: {
      //       query: question,
      //       session_id: sessionId,
      //       limit: 20,
      //       use_llm: true,
      //     },
      //     headers: {
      //       "user-id": "harish@demo.com",
      //       "client-id": "demo.com",
      //       "ngrok-skip-browser-warning": "true",
      //     },
      //   },
      // );
      const formData = {
        user_id: userEmail,

        organization_id: domain,

        session_id: sessionId,

        document_scope: "session",

        document_session_id: sessionId,

        search_method: "dense",

        query: question,

        top_k: 12,
      };

      const res = await axios.post(`${API_URI}/v1/query`, formData, {
        headers: {
          "ngrok-skip-browser-warning": "true",
        },
      });
      debugger;
      const answer = res?.data?.answer?.trim() || res?.data?.trim();

      const aiMessage = {
        id: Date.now() + 1,
        text: answer,
        sender: "ai",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      dispatch(addMessage(aiMessage));
    } catch (error) {
      console.error("Error asking question:", error);
      dispatch(
        addMessage({
          id: Date.now() + 1,
          text: "Sorry, I couldn't process your request. Please try again.",
          sender: "ai",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }),
      );
      dispatch(setError("Error asking question"));
    } finally {
      dispatch(setLoading(false));
    }
  };

export const JsonQuestionsAsk =
  (file, question, extractedText, translatedText, userEmail, domain) =>
  async (dispatch, getState) => {
    // Guard clause
    debugger;
    if (!file || !question?.trim()) return;

    dispatch(setLoading(true));

    try {
      const { sessionId } = getState();
      const documentId = getState();
      const response = await axios.post(
        `${API_URI}/v1/documents/${documentId.documentId}/extract-qa`,
        {
          user_id: userEmail,
          organization_id: domain,
        },
        {
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      const rawAnswer = response.data.items;

      // ---- Clean and parse the JSON response ----
      let parsedData = [];
      try {
        parsedData = rawAnswer;
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        dispatch(setError("Invalid response format from AI"));
        return;
      }

      // ---- Transform into the required shape ----
      const jsonQuestions = parsedData.map((item) => ({
        label: item.label || "",
        question: item.question || "",
        text: item.text || "",
      }));

      // ---- Dispatch the correctly-typed action ----
      dispatch(setJsonQuestions(jsonQuestions));
      dispatch(appendAnalysisSummary(jsonQuestions));
      dispatch(
        setSuccessMessage(
          `AI Generated ${jsonQuestions.length} Question-Answer Pairs Click Analysis Summary Tab to view`,
        ),
      );

      console.log("Extracted Q&A Array:", jsonQuestions);
    } catch (error) {
      console.error("Error in JsonQuestionsAsk:", error);
      dispatch(setError("Failed to extract Q&A"));
    } finally {
      dispatch(setLoading(false));
    }
  };

//arun api
export const fetchQuestionsAndGenerateSummary =
  (category, file, clientURL, llmProvider, setLlmProvider, userEmail, domain) =>
  async (dispatch, getState) => {
    debugger;
    if (!category || !file) {
      dispatch(setError("Category and file are required"));
      return;
    }

    const { sessionId } = getState();
    const { documentId } = getState();
    dispatch(setLoading(true));
    dispatch(setAnalysisComplete(false));
    try {
      const qaResponse = await callSoapService(clientURL, "DataModel_GetData", {
        DataModelName: "SYNM_DMS_DOC_CATG_QA",
        WhereCondition: `CATEGORY_NAME = '${category}'`,
        Orderby: "",
      });

      if (
        !qaResponse ||
        !Array.isArray(qaResponse) ||
        qaResponse.length === 0
      ) {
        // dispatch(
        //   setError(`No questions found for document type "${category}"`),
        // );
        dispatch(setAnalysisSummary([]));
        return;
      }

      const questions = [
        ...new Set(
          qaResponse
            .map((item) => item.QUESTION_FOR_AI?.trim().toLowerCase())
            .filter(Boolean),
        ),
      ];

      const questionsMap = {};
      qaResponse.forEach((item) => {
        const normalizedKey = item.QUESTION_FOR_AI?.trim().toLowerCase();
        if (item.REF_KEY && normalizedKey && !questionsMap[normalizedKey]) {
          questionsMap[normalizedKey] = item.REF_KEY;
        }
      });

      const summary = [];

      const formData = {
        user_id: userEmail,
        organization_id: domain,
        session_id: sessionId,
        questions: questions,
        search_method: "dense",
        top_k: 8,
        filters: {
          document_id: documentId,
        },
      };

      const res = await axios.post(
        `${API_URI}/v1/query/simple-batch`,
        formData,
        // {
        //   // params: {
        //   //   query: question,
        //   //   session_id: sessionId,
        //   //   limit: 20,
        //   // },
        //   // headers: {
        //   //   // "user-id": userEmail,
        //   //   // "client-id": domain,
        //   //   "ngrok-skip-browser-warning": "true",
        //   // },
        // },
      );

      const answers = res.data.results;

      questions.forEach((question, index) => {
        // const answer =
        //   answers[index]?.answer || answers[index] || "No answer found";

        const answerRaw =
          answers[index]?.answer ?? answers[index] ?? "No answer found";

        const answer =
          typeof answerRaw === "string"
            ? answerRaw
            : typeof answerRaw === "object"
              ? JSON.stringify(answerRaw)
              : String(answerRaw);

        const label = questionsMap[question] || question;

        summary.push({
          text: answer,
          label,
          question,
        });
      });

      dispatch(setAnalysisSummary(summary));
      dispatch(setAnalysisComplete(true));
    } catch (error) {
      dispatch(
        setError(
          `Failed to fetch questions or generate summary: ${error.message}`,
        ),
      );
      console.error("Error generating summary:", error);
    } finally {
      dispatch(setLoading(false));
    }
  };

export const fetchQuestionsAndGenerateSummaryWithExtractedText =
  (category, file, clientURL, extractedText) => async (dispatch) => {
    debugger;
    if (!category || !file) {
      dispatch(setError("Category and file are required"));
      return;
    }

    const fileName = file.name.toLowerCase();
    const mimeType = file.type;
    const shouldUsePlainTextAPI =
      extractedText &&
      (fileName.endsWith(".xlsx") ||
        fileName.endsWith(".xls") ||
        fileName.endsWith(".csv") ||
        mimeType ===
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        mimeType === "application/vnd.ms-excel" ||
        mimeType === "text/csv");

    dispatch(setLoading(true));
    dispatch(setAnalysisComplete(false));

    try {
      const qaResponse = await callSoapService(clientURL, "DataModel_GetData", {
        DataModelName: "SYNM_DMS_DOC_CATG_QA",
        WhereCondition: `CATEGORY_NAME = '${category}'`,
        Orderby: "",
      });

      if (
        !qaResponse ||
        !Array.isArray(qaResponse) ||
        qaResponse.length === 0
      ) {
        // dispatch(
        //   setError(`No questions found for document type "${category}"`),
        // );
        dispatch(setAnalysisSummary([]));
        return;
      }

      const questions = [
        ...new Set(
          qaResponse
            .map((item) => item.QUESTION_FOR_AI?.trim().toLowerCase())
            .filter(Boolean),
        ),
      ];

      const questionsMap = {};
      qaResponse.forEach((item) => {
        const normalizedKey = item.QUESTION_FOR_AI?.trim().toLowerCase();
        if (item.REF_KEY && normalizedKey && !questionsMap[normalizedKey]) {
          questionsMap[normalizedKey] = item.REF_KEY;
        }
      });

      const summary = [];

      for (const question of questions) {
        try {
          let answer;

          if (shouldUsePlainTextAPI) {
            const sessionId = await getSessionID();
            const response = await axios.post(
              "https://apps.istreams-erp.com:5515/api/PlainText/ask",
              { sessionId, text: extractedText, question },
              {
                headers: { "Content-Type": "application/json" },
              },
            );
            answer = response.data.trim();
          } else {
            const formData = new FormData();
            formData.append("File", file);
            formData.append("Question", question);

            const res = await axios.post(API_URL, formData, {
              headers: { "Content-Type": "multipart/form-data" },
            });
            answer = res.data.trim();
          }

          const label = questionsMap[question] || question;

          summary.push({
            text: answer,
            label,
            question,
          });
        } catch (error) {
          console.error(
            `Error processing question "${question}":`,
            error.response?.data || error.message,
          );
          summary.push({
            text: "Failed to get answer",
            label: questionsMap[question] || question,
            question,
            error: true,
          });
        }
      }

      dispatch(setAnalysisSummary(summary));
      dispatch(setAnalysisComplete(true));
    } catch (error) {
      console.error(
        "Error generating summary:",
        error.response?.data || error.message,
      );
      dispatch(
        setError(
          `Failed to fetch questions or generate summary: ${
            error.response?.data?.message || error.message
          }`,
        ),
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

export const setTranslatedText = (text) => ({
  type: "SET_TRANSLATED_TEXT",
  payload: text,
});

export const fetchQuestionsAndGenerateTranslatedSummary =
  (category, file, clientURL, translatedText) => async (dispatch) => {
    debugger;
    if (!category || !file) {
      dispatch(setError("Category and file are required"));
      return;
    }

    if (!translatedText) {
      dispatch(setError("Translated text is required for analysis"));
      return;
    }

    dispatch(setLoading(true));
    dispatch(setAnalysisComplete(false));
    try {
      const qaResponse = await callSoapService(clientURL, "DataModel_GetData", {
        DataModelName: "SYNM_DMS_DOC_CATG_QA",
        WhereCondition: `CATEGORY_NAME = '${category}'`,
        Orderby: "",
      });

      if (
        !qaResponse ||
        !Array.isArray(qaResponse) ||
        qaResponse.length === 0
      ) {
        dispatch();
        // setError(`No questions found for document type "${category}"`),
        dispatch(setAnalysisSummary([]));
        return;
      }

      const questions = [
        ...new Set(
          qaResponse
            .map((item) => item.QUESTION_FOR_AI?.trim().toLowerCase())
            .filter(Boolean),
        ),
      ];

      const questionsMap = {};
      qaResponse.forEach((item) => {
        const normalizedKey = item.QUESTION_FOR_AI?.trim().toLowerCase();
        if (item.REF_KEY && normalizedKey && !questionsMap[normalizedKey]) {
          questionsMap[normalizedKey] = item.REF_KEY;
        }
      });

      const summary = [];
      const sessionId = await getSessionID();

      for (const question of questions) {
        try {
          const response = await axios.post(
            "https://apps.istreams-erp.com:5515/api/PlainText/ask",
            { sessionId, text: translatedText, question },
            {
              headers: { "Content-Type": "application/json" },
            },
          );
          const answer =
            typeof response.data.answer === "string"
              ? response.data.answer.trim()
              : "";
          const label = questionsMap[question] || question;

          summary.push({
            text: answer,
            label,
            question,
          });
        } catch (error) {
          console.error(`Error processing question "${question}":`, error);
          summary.push({
            text: "Failed to get answer",
            label: questionsMap[question] || question,
            question,
            error: true,
          });
        }
      }

      dispatch(setAnalysisSummary(summary));
      dispatch(setAnalysisComplete(true));
    } catch (error) {
      dispatch(
        setError(
          `Failed to fetch questions or generate summary: ${error.message}`,
        ),
      );
      console.error("Error generating summary:", error);
    } finally {
      dispatch(setLoading(false));
    }
  };

export const createDocumentWithResponseRefNo =
  (
    files, // Now accepts array of files
    selectedType,
    analysisSummary,
    localQuestions,
    clientURL,
    userEmail,
    domain,
    responseRefNo,
    primaryFileIndex = 0, // Index of primary file in the files array
  ) =>
  async (dispatch) => {
    debugger;
    dispatch(setLoading(true));
    try {
      // 1. Create document metadata in SYNM_DMS_MASTER (only once)
      const documentData = {
        REF_SEQ_NO: responseRefNo || -1,
        DOC_RELATED_CATEGORY: selectedType,
        USER_NAME: userEmail,
        ENT_DATE: "",
      };
      // console.log("file",file);
      console.log("documentData", documentData);

      const payload = {
        UserName: userEmail,
        DModelData: convertDataModelToStringData(
          "SYNM_DMS_MASTER",
          documentData,
        ),
      };

      const masterResponse = !responseRefNo
        ? await callSoapService(clientURL, "DataModel_SaveData", payload)
        : null;

      const refSeqNo = !responseRefNo
        ? masterResponse.match(/'(\d+)'/)?.[1] || ""
        : responseRefNo;

      console.log("refSeqNo", refSeqNo, "Files count:", files.length);

      // 2. Validate primary document rules
      const existingDocsPayload = {
        DataModelName: "SYNM_DMS_DETAILS",
        WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
        Orderby: "",
      };

      const existingDocsResponse = await callSoapService(
        clientURL,
        "DataModel_GetData",
        existingDocsPayload,
      );

      const existingDocs = Array.isArray(existingDocsResponse)
        ? existingDocsResponse
        : existingDocsResponse?.Data || [];

      const existingPrimaryCount = existingDocs.filter(
        (doc) => doc.IS_PRIMARY_DOCUMENT === "T",
      ).length;

      // Check if we're trying to upload multiple primary documents
      const primaryFilesInUpload = files.filter(
        (_, index) => index === primaryFileIndex,
      );
      if (existingPrimaryCount > 0 && primaryFilesInUpload.length > 0) {
        dispatch(
          setError(
            "A primary document already exists. You can only upload supporting documents.",
          ),
        );
        return;
      }

      const uploadResults = [];
      let serialNo =
        existingDocs.length > 0
          ? Math.max(
              ...existingDocs.map((doc) => parseInt(doc.SERIAL_NO) || 0),
            ) + 1
          : 1;

      // 3. Upload all files sequentially
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isPrimary = i === primaryFileIndex;

        try {
          console.log(
            `Uploading file ${i + 1}/${files.length}:`,
            file.name,
            "Primary:",
            isPrimary,
          );

          const payload = {
            DataModelName: "SYNM_DMS_MASTER",
            WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
            OrderBy: "",
          };

          const masterResponse = await callSoapService(
            clientURL,
            "DataModel_GetData",
            payload,
          );

          const DocumentType = masterResponse[0].DOC_RELATED_CATEGORY;

          const formData = {
            user_id: userEmail,
            organization_id: domain,
            filename: file.name,
            ref_seq_no: String(refSeqNo),
            doc_type: DocumentType,
            product: "iStreams",
            module: "dms",
            form: "upload",
            year: 0,
          };
          debugger;
          const uploadResponse = await axios.post(
            `${API_URI}/v1/documents/upload/init`,
            formData,
            {
              headers: {
                "ngrok-skip-browser-warning": "true",
                "Content-Type": "application/json", // Add this for consistency
                accept: "application/json", // Add this for consistency
              },
            },
          );
          debugger;
          try {
            const document_id = uploadResponse.data.document_id;
            const s3UploadData = uploadResponse.data.upload;

            console.log("Document initialized with ID:", document_id);
            console.log("S3 Upload URL:", s3UploadData.url);

            // ==================== STEP 2: UPLOAD FILE TO S3 ====================
            console.log("Step 2: Uploading file to storage...");

            // Prepare FormData for S3 upload
            const s3FormData = new FormData();

            // Add all S3 required fields
            Object.entries(s3UploadData.fields).forEach(([key, value]) => {
              s3FormData.append(key, value);
            });

            // Add the actual file (must be last)
            s3FormData.append("file", file);

            console.log("S3 Upload Data:", s3UploadData);
            console.log(
              "S3 Fields:",
              JSON.stringify(s3UploadData.fields, null, 2),
            );

            // Try direct S3 upload with FETCH
            console.log("Attempting direct S3 upload...");
            debugger;
            const s3Res = await fetch(s3UploadData.url, {
              method: s3UploadData.method || "POST",
              body: s3FormData,
            });

            console.log("S3 Response:", s3Res);

            if (!s3Res.ok) {
              const errorText = await s3Res.text(); // S3 sends XML error
              console.error("S3 Upload Error Response:", errorText);
              throw new Error(`S3 upload failed with status ${s3Res.status}`);
            }
            debugger;
            const uploadComplete = await axios.post(
              `${API_URI}/v1/documents/upload/complete`,
              {
                user_id: userEmail,
                organization_id: domain,
                document_id: uploadResponse.data.document_id,
              },
              {
                headers: {
                  "ngrok-skip-browser-warning": "true",
                },
              },
            );

            console.log("S3 Upload Complete Response:", uploadComplete);

            console.log("✅ File uploaded to S3 successfully");

            console.log("Upload successful 🎉");
          } catch (err) {
            console.error("S3 Upload Failed:", err);
          }

          const filePayload = {
            REF_SEQ_NO: refSeqNo,
            SERIAL_NO: serialNo,
            DOCUMENT_NO: "",
            DOCUMENT_DESCRIPTION: "",
            DOC_SOURCE_FROM: "",
            DOC_RELATED_TO: "",
            DOC_RELATED_CATEGORY: selectedType,
            DOC_REF_VALUE: "",
            USER_NAME: userEmail,
            COMMENTS: "",
            DOC_TAGS: "",
            FOR_THE_USERS: "",
            EXPIRY_DATE: "",
            DOC_NAME: file.name,
            FILE_PATH: uploadResponse.data.filePath || "", // Use actual file path from response
            IsPrimaryDocument: isPrimary,
          };

          await callSoapService(
            clientURL,
            "DMS_CreateAndSave_DMS_Details",
            filePayload,
          );

          uploadResults.push({
            fileName: file.name,
            success: true,
            serialNo,
            isPrimary,
          });

          serialNo++; // Increment serial number for next file
        } catch (fileError) {
          console.error(`Error uploading file ${file.name}:`, fileError);
          uploadResults.push({
            fileName: file.name,
            success: false,
            error: fileError.message,
          });
        }
      }

      // 5. Save questions and answers (only for primary document or all documents as needed)
      // This part remains the same as before, but we only do it once
      if (primaryFileIndex >= 0 && primaryFileIndex < files.length) {
        const allQuestions = [...analysisSummary, ...localQuestions];
        let serialCounter = 1;

        for (const item of allQuestions) {
          const questionData = {
            REF_SERIAL_NO: -1,
            CATEGORY_NAME: selectedType,
            QUESTION_FOR_AI: item.question,
            REF_KEY: item.refKey || item.label,
            IS_MANDATORY: item.isMandatory || "F",
          };

          const questionPayload = {
            UserName: userEmail,
            DModelData: convertDataModelToStringData(
              "SYNM_DMS_DOC_CATG_QA",
              questionData,
            ),
          };

          await callSoapService(
            clientURL,
            "DataModel_SaveData",
            questionPayload,
          );

          const answerData = {
            REF_SEQ_NO: refSeqNo,
            SERIAL_NO: serialCounter++,
            CATEGORY_NAME: selectedType,
            REF_KEY: item.refKey || item.label,
            REF_VALUE: item.text,
            ANSWER_FROM_AI: item.text,
          };

          console.log("Saving answerData:", answerData);

          const answerPayload = {
            UserName: userEmail,
            DModelData: convertDataModelToStringData(
              "SYNM_DMS_DOC_VALUES",
              answerData,
            ),
          };
          console.log("answerPayload:", answerPayload);

          const result = await callSoapService(
            clientURL,
            "DataModel_SaveData",
            answerPayload,
          );

          console.log("Answer save result:", result);
        }
      }

      // 6. Fetch the created document
      const fetchedDocument = await dispatch(
        fetchDocsMaster(refSeqNo, clientURL),
      );

      // 7. Update recent uploads
      const recentUploads = JSON.parse(
        localStorage.getItem("recentUploads") || "[]",
      );

      const primaryFile = files[primaryFileIndex];
      const newUpload = {
        id: uuidv4(),
        fileName: primaryFile.name,
        fileExtension: primaryFile.name.split(".").pop(),
        refNo: refSeqNo,
        description: documentData.DOCUMENT_DESCRIPTION || "",
        isPrimary: true,
        timestamp: new Date().toISOString(),
        totalFiles: files.length,
        uploadedFiles: uploadResults.filter((r) => r.success).length,
      };

      const updatedUploads = [newUpload, ...recentUploads].slice(0, 20);
      localStorage.setItem("recentUploads", JSON.stringify(updatedUploads));

      // 8. Clear state and dispatch success
      dispatch(clearLocalQuestions());
      dispatch(setAnalysisSummary([]));

      const successCount = uploadResults.filter((r) => r.success).length;

      return {
        refSeqNo,
        fetchedDocument,
        uploadResults,
        totalFiles: files.length,
        successfulUploads: successCount,
      };
    } catch (error) {
      console.error("Error creating document:", error);
      dispatch(setError(`Failed to create document: ${error.message}`));
    } finally {
      dispatch(setLoading(false));
    }
  };

//arun api
export const createDocument =
  (
    file,
    selectedType,
    analysisSummary,
    localQuestions,
    clientURL,
    userEmail,
    responseRefNo,
    domain,
    // navigatePage,
  ) =>
  async (dispatch, getstate) => {
    // Validate inputs
    debugger;
    // if (!file || !selectedType) {
    //   dispatch(
    //     setError(
    //       "Please select a file and a document type before creating a document"
    //     )
    //   );
    //   return;
    // }

    dispatch(setLoading(true));
    try {
      const referenceNo = getstate().referenceNo;
      const document_id = getstate().documentId;
      const s3_key = getstate().s3Key;
      const selectedTypeFromRedux = getstate().selectedType;
      console.log("Reference No:", referenceNo);
      // 1. Create document metadata in SYNM_DMS_MASTER
      const documentData = {
        REF_SEQ_NO: referenceNo || responseRefNo || -1,
        DOC_RELATED_CATEGORY: selectedType,
        USER_NAME: userEmail,
        ENT_DATE: "",
      };

      console.log("documentData", documentData);

      const payload = {
        UserName: userEmail,
        DModelData: convertDataModelToStringData(
          "SYNM_DMS_MASTER",
          documentData,
        ),
      };

      console.log("payload of synm_dms_master", payload);

      const masterResponse = responseRefNo
        ? responseRefNo
        : await callSoapService(clientURL, "DataModel_SaveData", payload);

      // const masterResponse = await callSoapService(
      //   clientURL,
      //   "DataModel_SaveData",
      //   payload
      // );
      let refSeqNo = null;
      if (referenceNo) {
        refSeqNo = referenceNo;
      } else {
        refSeqNo = responseRefNo
          ? responseRefNo
          : masterResponse.match(/'(\d+)'/)?.[1] || "";
      }

      console.log("refSeqNo", refSeqNo);
      debugger;

      // 2. Validate primary document rules
      // Fetch existing documents to check for primary documents
      const existingDocsPayload = {
        DataModelName: "SYNM_DMS_DETAILS",
        WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
        Orderby: "",
      };

      const existingDocsResponse = await callSoapService(
        clientURL,
        "DataModel_GetData",
        existingDocsPayload,
      );
      debugger;
      console.log("existingDocsResponse", existingDocsResponse);

      const existingDocs = Array.isArray(existingDocsResponse)
        ? existingDocsResponse
        : existingDocsResponse?.Data || [];

      console.log("existingDocs", existingDocs);

      const existingPrimaryCount = existingDocs.filter(
        (doc) => doc.IS_PRIMARY_DOCUMENT === "T",
      ).length;

      console.log("existingPrimaryCount", existingPrimaryCount);

      const isPrimaryDocument = existingPrimaryCount === 0; // Set the new file as primary if no primary exists

      console.log("isPrimaryDocument", isPrimaryDocument);
      debugger;

      if (existingPrimaryCount > 0) {
        dispatch(
          setError(
            "A primary document already exists. You can only upload supporting documents.",
          ),
        );
        return;
      }
      debugger;

      // 4. Save file metadata to SYNM_DMS_DETAILS
      const filePayload = {
        REF_SEQ_NO: refSeqNo,
        SERIAL_NO: 1, // Assuming single file upload; increment for multiple files
        DOCUMENT_NO: "",
        DOCUMENT_DESCRIPTION: "",
        DOC_SOURCE_FROM: "",
        DOC_RELATED_TO: "",
        DOC_RELATED_CATEGORY: selectedType,
        DOC_REF_VALUE: "",
        USER_NAME: userEmail,
        COMMENTS: "",
        DOC_TAGS: "",
        FOR_THE_USERS: "",
        EXPIRY_DATE: "",
        DOC_NAME: file.name,
        FILE_PATH: "", // Update if the API returns a file path
        IsPrimaryDocument: isPrimaryDocument,
      };
      debugger;

      await callSoapService(
        clientURL,
        "DMS_CreateAndSave_DMS_Details",
        filePayload,
      );
      debugger;

      console.log("DMS_CreateAndSave_DMS_Details", filePayload);

      // 5. Save questions and answers
      const allQuestions = [...analysisSummary, ...localQuestions];
      let serialCounter = 1;

      for (const item of allQuestions) {
        const questionData = {
          REF_SERIAL_NO: -1,
          CATEGORY_NAME: selectedType,
          QUESTION_FOR_AI: item.question,
          REF_KEY: item.refKey || item.label,
          IS_MANDATORY: item.isMandatory || "F",
        };

        const questionPayload = {
          UserName: userEmail,
          DModelData: convertDataModelToStringData(
            "SYNM_DMS_DOC_CATG_QA",
            questionData,
          ),
        };

        await callSoapService(clientURL, "DataModel_SaveData", questionPayload);

        const answerData = {
          REF_SEQ_NO: refSeqNo,
          SERIAL_NO: serialCounter++,
          CATEGORY_NAME: selectedType,
          REF_KEY: item.refKey || item.label,
          REF_VALUE: item.text,
          ANSWER_FROM_AI: item.text,
        };

        console.log("answerData", answerData);

        const answerPayload = {
          UserName: userEmail,
          DModelData: convertDataModelToStringData(
            "SYNM_DMS_DOC_VALUES",
            answerData,
          ),
        };

        console.log("answerPayload", answerPayload);

        const answerResponse = await callSoapService(
          clientURL,
          "DataModel_SaveData",
          answerPayload,
        );

        console.log("answerResponse", answerResponse);
      }
      debugger;
      if (responseRefNo) {
        const payload = {
          DataModelName: "SYNM_DMS_MASTER",
          WhereCondition: `REF_SEQ_NO = ${responseRefNo}`,
          OrderBy: "",
        };

        const masterResponse = await callSoapService(
          clientURL,
          "DataModel_GetData",
          payload,
        );

        const DocumentType = masterResponse[0].DOC_RELATED_CATEGORY;

        const formData = {
          user_id: userEmail,
          organization_id: domain,
          filename: file.name,
          ref_seq_no: String(responseRefNo),
          doc_type: DocumentType,
          product: "iStreams",
          module: "dms",
          form: "upload",
          year: 0,
        };
        debugger;
        const uploadResponse = await axios.post(
          `${API_URI}/v1/documents/upload/init`,
          formData,
          {
            headers: {
              "ngrok-skip-browser-warning": "true",
              "Content-Type": "application/json", // Add this for consistency
              accept: "application/json", // Add this for consistency
            },
          },
        );
        debugger;
        try {
          const document_id = uploadResponse.data.document_id;
          const s3UploadData = uploadResponse.data.upload;

          console.log("Document initialized with ID:", document_id);
          console.log("S3 Upload URL:", s3UploadData.url);

          // ==================== STEP 2: UPLOAD FILE TO S3 ====================
          console.log("Step 2: Uploading file to storage...");

          // Prepare FormData for S3 upload
          const s3FormData = new FormData();

          // Add all S3 required fields
          Object.entries(s3UploadData.fields).forEach(([key, value]) => {
            s3FormData.append(key, value);
          });

          // Add the actual file (must be last)
          s3FormData.append("file", file);

          console.log("S3 Upload Data:", s3UploadData);
          console.log(
            "S3 Fields:",
            JSON.stringify(s3UploadData.fields, null, 2),
          );

          // Try direct S3 upload with FETCH
          console.log("Attempting direct S3 upload...");
          debugger;
          const s3Res = await fetch(s3UploadData.url, {
            method: s3UploadData.method || "POST",
            body: s3FormData,
          });

          console.log("S3 Response:", s3Res);

          if (!s3Res.ok) {
            const errorText = await s3Res.text(); // S3 sends XML error
            console.error("S3 Upload Error Response:", errorText);
            throw new Error(`S3 upload failed with status ${s3Res.status}`);
          }
          debugger;
          const uploadComplete = await axios.post(
            `${API_URI}/v1/documents/upload/complete`,
            {
              user_id: userEmail,
              organization_id: domain,
              document_id: uploadResponse.data.document_id,
            },
            {
              headers: {
                "ngrok-skip-browser-warning": "true",
              },
            },
          );

          console.log("S3 Upload Complete Response:", uploadComplete);

          console.log("✅ File uploaded to S3 successfully");

          console.log("Upload successful 🎉");
        } catch (err) {
          console.error("S3 Upload Failed:", err);
        }
      }

      debugger; // 6. Fetch the created document
      const fetchedDocument = await dispatch(
        fetchDocsMaster(refSeqNo, clientURL),
      );

      // 7. Update recent uploads
      const recentUploads = JSON.parse(
        localStorage.getItem("recentUploads") || "[]",
      );
      const newUpload = {
        id: uuidv4(),
        fileName: file.name,
        fileExtension: file.name.split(".").pop(),
        refNo: refSeqNo,
        description: documentData.DOCUMENT_DESCRIPTION || "",
        isPrimary: isPrimaryDocument,
        timestamp: new Date().toISOString(),
      };

      const updatedUploads = [newUpload, ...recentUploads].slice(0, 20);
      localStorage.setItem("recentUploads", JSON.stringify(updatedUploads));

      // if (!responseRefNo) {
      //   const { sessionId } = getstate();
      //   console.log("sessionId", sessionId);
      //   debugger;

      //   const endsession = await axios.delete(`${API_URI}/api/v1/session/end`, {
      //     params: {
      //       session_id: sessionId,
      //     },
      //     headers: {
      //       "user-id": userEmail,
      //       "client-id": domain,
      //       "ngrok-skip-browser-warning": "true",
      //     },
      //   });
      //   // navigatePage;
      //   console.log("endsession");
      // }

      // 8. Clear state and dispatch success
      dispatch(clearLocalQuestions());
      dispatch(setAnalysisSummary([]));

      // dispatch(setSuccessMessage("Document created successfully"));
      return { refSeqNo, fetchedDocument };
    } catch (error) {
      console.error("Error creating document:", error);
      dispatch(setError(`Failed to create document: ${error.message}`));
    } finally {
      dispatch(setLoading(false));
    }
  };

export const fetchDocsMaster = (refSeqNo, clientURL) => async (dispatch) => {
  debugger;
  try {
    const response = await callSoapService(clientURL, "DataModel_GetData", {
      DataModelName: "SYNM_DMS_MASTER",
      WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
      Orderby: "",
    });

    dispatch(setFetchedDocument(response[0] || null));
    return response[0] || null;
  } catch (error) {
    dispatch(setError("Failed to fetch docs master"));
    console.error("Error fetching docs master:", error);
    throw error;
  }
};

export const setFile = (file) => ({
  type: "SET_FILE",
  payload: file,
});

export const generateAnalysisSummary =
  (questions, mode, file, clientURL) => async (dispatch) => {
    dispatch(setLoading(true));
    debugger;
    try {
      const formData = new FormData();
      formData.append("File", file);

      formData.append("Question", `${questions.join(", ")}`);

      const res = await axios.post(API_URL, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const answerLines = res.data
        .split("\n")
        .filter((line) => line.trim() !== "")
        .map((line) => line.replace(/^- /, "").trim());

      const summary = answerLines.map((line, index) => {
        const question = questions[index];
        return { text: line, label: question, question };
      });

      if (mode === "append") {
        dispatch(appendAnalysisSummary(summary));
      } else {
        dispatch(setAnalysisSummary(summary));
      }
    } catch (error) {
      dispatch(setError("Failed to generate analysis summary"));
      console.error("Error generating analysis summary:", error);
    } finally {
      dispatch(setLoading(false));
    }
  };
