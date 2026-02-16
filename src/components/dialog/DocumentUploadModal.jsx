import { callSoapService } from "@/api/callSoapService";
import axios from "axios";
import { Eye, X, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useAuth } from "../../contexts/AuthContext";
import { getFileIcon } from "../../utils/getFileIcon";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { v4 as uuidv4 } from "uuid";
import { useToast } from "@/hooks/use-toast";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

const DocumentUploadModal = ({
  uploadModalRef,
  selectedDocument,
  onUploadSuccess,
  onUploadProgress,
}) => {
  const { userData } = useAuth();

  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const [existingDocs, setExistingDocs] = useState([]);
  const API_URI = import.meta.env.VITE_AI_END_POINT;
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [files, setFiles] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentOperation, setCurrentOperation] = useState("");
  // Add state to track loading for individual files
  const [fileLoadingStates, setFileLoadingStates] = useState({});
  const [userViewRights, setUserViewRights] = useState("");

  // Fetch existing documents and categories
  useEffect(() => {
    fetchData();
    fetchUserViewRights();
  }, [selectedDocument?.REF_SEQ_NO, userData.userEmail]);

  const fetchData = async () => {
    if (!selectedDocument?.REF_SEQ_NO) return;

    setIsLoadingDocs(true);
    setFetchError("");

    try {
      // Fetch existing documents
      const payload = {
        DataModelName: "synmview_dms_details_all",
        WhereCondition: `REF_SEQ_NO = ${selectedDocument.REF_SEQ_NO}`,
        Orderby: "",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      // Handle different response formats
      const receivedDocs = Array.isArray(response)
        ? response
        : response?.Data || [];

      console.log("Received docs:", receivedDocs);

      setExistingDocs(receivedDocs);
    } catch (err) {
      console.error("Fetch existing docs error:", err);
      setFetchError("Failed to load existing documents");
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const fetchUserViewRights = async () => {
    try {
      const userType = userData.isAdmin ? "ADMINISTRATOR" : "USER";
      const payload = {
        UserName: userData.userName,
        FormName: "DMS-DOCUMENTLISTVIEWALL",
        FormDescription: "View Rights For All Documents",
        UserType: userType,
      };

      const response = await callSoapService(
        userData.clientURL,
        "DMS_CheckRights_ForTheUser",
        payload,
      );

      setUserViewRights(response);
    } catch (error) {
      console.error("Failed to fetch user rights:", error);

      openDialog({
        title: "Permission Error",
        description: error.message || "Failed to check document permissions.",
        destructive: true,
      });
    }
  };

  const allowedMimeTypes = {
    "image/*": [],
    "application/pdf": [],
    "application/vnd.ms-excel": [],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [],
  };

  const disallowedExtensions = ["exe", "bat", "sh", "msi", "js"];

  const { getRootProps, getInputProps } = useDropzone({
    accept: allowedMimeTypes,
    multiple: true,
    onDrop: (acceptedFiles) => {
      setFiles((prev) => [
        ...prev,
        ...acceptedFiles.map((file) => {
          const ext = file.name.split(".").pop().toLowerCase();
          return {
            file,
            name: file.name,
            size: (file.size / 1024).toFixed(2) + " KB",
            docExtension: ext,
            isPrimaryDocument: false,
          };
        }),
      ]);
    },
    onDropRejected: (fileRejections) => {
      fileRejections.forEach((rejection) => {
        const file = rejection.file;
        const ext = file.name.split(".").pop().toLowerCase();
        if (disallowedExtensions.includes(ext)) {
          alert(`"${ext}" File format is not allowed.`);
        } else {
          alert(
            `File "${file.name}" was rejected due to MIME type restrictions.`,
          );
        }
      });
    },
  });

  const handleSetPrimary = (index) => {
    setFiles((prevFiles) => {
      // First, uncheck all other files
      const updatedFiles = prevFiles.map((file, i) => ({
        ...file,
        isPrimaryDocument: i === index ? !file.isPrimaryDocument : false,
      }));

      // If the clicked file was already primary and we're unchecking it,
      // make sure at least one file remains primary if there are existing files
      if (
        updatedFiles[index].isPrimaryDocument === false &&
        existingDocs.filter((doc) => doc.IS_PRIMARY_DOCUMENT === "T").length ===
          0
      ) {
        // Find the first file that can be primary
        const firstFileIndex = updatedFiles.findIndex((_, i) => i !== index);
        if (firstFileIndex !== -1) {
          updatedFiles[firstFileIndex].isPrimaryDocument = true;
        }
      }

      return updatedFiles;
    });
  };

  const refreshDocuments = async () => {
    try {
      const payload = {
        DataModelName: "SYNM_DMS_DETAILS",
        WhereCondition: `REF_SEQ_NO = ${selectedDocument.REF_SEQ_NO}`,
        Orderby: "",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      const updatedDocs = Array.isArray(response)
        ? response
        : response?.Data || [];
      setExistingDocs(updatedDocs);
    } catch (err) {
      console.error("Refresh error:", err);
    }
  };

  const canCurrentUserEdit = () => {
    if (selectedDocument?.USER_NAME !== userData.userName)
      return "Access Denied: This document is created by another user.";

    const STATUS = selectedDocument?.DOCUMENT_STATUS?.toUpperCase();

    if (STATUS === "VERIFIED")
      return "Access Denied: Document is verified and approved.";
    if (STATUS === "AWAITING FOR USER ACCEPTANCE")
      return `Access Denied: Document is assigned to ${selectedDocument.ASSIGNED_USER}.`;
    if (STATUS === "IN PROGRESS")
      return "Access Denied: Document is in progress.";
    if (STATUS === "COMPLETED")
      return "Access Denied: Document has been completed.";
    return "";
  };

  const handleViewDocs = async (selectedDocs) => {
    debugger;
    console.log("selectedDocs", selectedDocs);
    const hasAccess = String(userViewRights)?.toLowerCase() === "allowed";

    if (!hasAccess) {
      alert("You don't have permission to view documents.");
      return;
    }

    const fileKey = `${selectedDocs.REF_SEQ_NO}-${selectedDocs.SERIAL_NO}`;

    setFileLoadingStates((prev) => ({
      ...prev,
      [fileKey]: "view",
    }));

    try {
      debugger;

      const formData = {
        user_id: userData.userEmail,
        organization_id: userData.domain,
        ref_seq_no: selectedDocs.REF_SEQ_NO,
        status: "ready",
        doc_types: selectedDocs.DOC_RELATED_CATEGORY,
      };

      const response = await axios.get(`${API_URI}/v1/documents`, {
        params: formData,
        headers: {
          "ngrok-skip-browser-warning": "true",
        },
      });

      console.log(response.data);
      let filenames = [];
      response.data.items.forEach((item) => {
        filenames.push(item.source_filename);
      });

      const filterfileName = filenames.filter(
        (item) => item == selectedDocs.DOC_NAME,
      );

      const filterfile = response.data.items.filter(
        (item) => item.source_filename == filterfileName[0],
      );

      console.log("filterfile handleDelete", filterfile[0].document_id);

      const document_id = filterfile[0].document_id;

      const res = await axios.get(
        `${API_URI}/v1/documents/${document_id}/download`,
        {
          params: {
            REF_SEQ_NO: selectedDocs.REF_SEQ_NO,
            user_id: userData.userEmail,
          },
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      const downloadUrl = res.data.download_url;

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute(
        "download",
        selectedDocs.DOC_NAME || `document_${selectedDocs.REF_SEQ_NO}.pdf`,
      );

      document.body.appendChild(link);
      link.click();
      link.remove();

      // const downloadUrl = res.data.download_url;

      // const link = document.createElement("a");
      // link.href = downloadUrl;
      // link.download =
      //   selectedDocs.DOC_NAME || `document_${selectedDocs.REF_SEQ_NO}.pdf`;

      // document.body.appendChild(link);
      // link.click();
      // link.remove();

      // const downloadUrl = `https://apps.istreams-erp.com:6640/api/megacloud/download?email=${encodeURIComponent(userData.userEmail)}&refNo=${encodeURIComponent(selectedDocs.REF_SEQ_NO)}&fileName=${selectedDocs.DOC_NAME}`;
      // const downloadUrl = res.data.download_url;

      // const fileResponse = await axios.get(downloadUrl, {
      //   responseType: "blob",
      // });

      // const blob = new Blob([downloadUrl], {
      //   type: "application/pdf",
      // });

      // const url = window.URL.createObjectURL(blob);

      // const link = document.createElement("a");
      // link.href = url;
      // link.download =
      //   selectedDocs.DOC_NAME || `document_${selectedDocs.REF_SEQ_NO}.pdf`;

      // document.body.appendChild(link);
      // link.click();

      // link.remove();
      // window.URL.revokeObjectURL(url);

      // const link = document.createElement("a");
      // link.href = downloadUrl;
      // link.setAttribute(
      //   "download",
      //   selectedDocs.DOC_NAME || `document_${selectedDocs.REF_SEQ_NO}`,
      // );
      // document.body.appendChild(link);
      // link.click();
      // link.remove();

      // const response = await axios.get(downloadUrl, {
      //   responseType: "blob", // Important for handling binary/file data
      // });

      // Create a blob from the response data
      // const blob = new Blob([downloadUrl], {
      //   type: "application/octet-stream",
      // });
      // window.open(downloadUrl, "_blank");
      // Create a temporary URL and trigger download
      // const url = window.URL.createObjectURL(downloadUrl);
      // const link = document.createElement("a");
      // link.href = url;
      // link.setAttribute(
      //   "download",
      //   selectedDocs.DOC_NAME || `document_${selectedDocs.REF_SEQ_NO}`,
      // );
      // document.body.appendChild(link);
      // link.click();

      // // Cleanup
      // link.remove();
      // window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading document:", err);
      alert("Failed to download the document. Please try again.");
    } finally {
      setFileLoadingStates((prev) => {
        const newState = { ...prev };
        delete newState[fileKey];
        return newState;
      });
    }
  };

  const handleDelete = async (doc) => {
    debugger;
    const editError = canCurrentUserEdit(doc);
    if (editError) {
      openDialog({
        title: "Access Denied",
        description: editError,
        destructive: true,
      });
      return;
    }

    // if (!window.confirm(`Are you sure you want to delete "${doc.DOC_NAME}"?`))
    //   return;

    const fileKey = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
    setFileLoadingStates((prev) => ({
      ...prev,
      [fileKey]: "delete",
    }));

    try {
      openDialog({
        title: "Deleting Document",
        description: "Please wait while we delete your document...",
        destructive: false,
      });

      // const res = await axios.get(`${API_URI}/api/s3/ref/documents`, {
      //   params: {
      //     REF_SEQ_NO: doc.REF_SEQ_NO,
      //   },
      //   headers: {
      //     X_User_ID: "ak@demo.com",
      //     "ngrok-skip-browser-warning": "true",
      //   },
      // });

      // const res = await axios.get(`${API_URI}/api/v1/s3_ref/documents`, {
      //   params: {
      //     REF_SEQ_NO: doc.REF_SEQ_NO,
      //   },
      //   headers: {
      //     "user-id": userData.userEmail,
      //     "ngrok-skip-browser-warning": "true",
      //   },
      // });

      // console.log(res.data);
      // let filenames = [];
      // res.data.forEach((item) => {
      //   filenames.push(item.file_name);
      // });

      // const filterfileName = filenames.filter((item) => item == doc.DOC_NAME);

      // const filterfile = res.data.filter(
      //   (item) => item.file_name == filterfileName[0],
      // );

      // console.log("filterfile handleDelete", filterfile[0].document_id);

      // const document_id = filterfile[0].document_id;

      const formData = {
        user_id: userData.userEmail,
        organization_id: userData.domain,
        ref_seq_no: doc.REF_SEQ_NO,
        status: "ready",
        doc_types: doc.DOC_RELATED_CATEGORY,
      };

      const response = await axios.get(`${API_URI}/v1/documents`, {
        params: formData,
        headers: {
          "ngrok-skip-browser-warning": "true",
        },
      });

      console.log(response.data);
      let filenames = [];
      response.data.items.forEach((item) => {
        filenames.push(item.source_filename);
      });

      const filterfileName = filenames.filter((item) => item == doc.DOC_NAME);

      const filterfile = response.data.items.filter(
        (item) => item.source_filename == filterfileName[0],
      );

      console.log("filterfile handleDelete", filterfile[0].document_id);

      const document_id = filterfile[0].document_id;

      const deleteResponse = await axios.delete(`${API_URI}/v1/documents`, {
        params: {
          user_id: userData.userEmail,
          document_id: document_id,
          organization_id: userData.domain,
        },
        headers: {
          "ngrok-skip-browser-warning": "true",
        },
      });

      if (deleteResponse.status !== 200) {
        throw new Error(deleteResponse.data?.message || "File deletion failed");
      }

      const payload = {
        USER_NAME: userData.userName,
        REF_SEQ_NO: doc.REF_SEQ_NO,
        SERIAL_NO: doc.SERIAL_NO,
      };

      const soapResponse = await callSoapService(
        userData.clientURL,
        "DMS_Delete_DMS_Detail",
        payload,
      );

      openDialog({
        title: "Success",
        description: "Document deleted successfully",
        destructive: false,
      });

      await refreshDocuments();
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      console.error("Delete error:", err);

      openDialog({
        title: "Delete Failed",
        description: err?.message || "Failed to delete document",
        destructive: true,
      });
    } finally {
      setFileLoadingStates((prev) => {
        const newState = { ...prev };
        delete newState[fileKey];
        return newState;
      });
    }
  };

  const handleUpload = async () => {
    debugger;
    if (files.length === 0) {
      alert("Please select at least one document to upload.");
      return;
    }

    const editError = canCurrentUserEdit(selectedDocument);

    if (editError) {
      openDialog({
        title: "Access Denied",
        description: editError,
        destructive: true,
      });
      return;
    }

    // 2. Count primaries
    const existingPrimaryCount = existingDocs.filter(
      (doc) => doc.IS_PRIMARY_DOCUMENT === "T",
    ).length;

    const newPrimaryCount = files.filter(
      (file) => file.isPrimaryDocument,
    ).length;

    //3. Enforce exactly one primary across all documents

    // If there's already a primary document, don't allow uploading another primary
    if (existingPrimaryCount > 0 && newPrimaryCount > 0) {
      alert(
        "A primary document already exists. You can only upload supporting documents.",
      );
      return;
    }

    // If there's no existing primary, ensure exactly one primary is selected in new uploads
    if (existingPrimaryCount === 0 && newPrimaryCount === 0) {
      alert("You must select one primary document before uploading.");
      return;
    }

    // Don't allow multiple primaries in a single upload
    if (newPrimaryCount > 1) {
      alert("You can only select one primary document at a time.");
      return;
    }

    // 4. Ready to upload

    setErrorMsg("");
    setIsSubmitting(true);
    setIsLoading(true);
    setCurrentOperation("upload");

    try {
      if (onUploadProgress) onUploadProgress(0);

      const email = userData.userEmail;
      const refNo = selectedDocument.REF_SEQ_NO;
      const totalSize = files.reduce((sum, file) => sum + file.file.size, 0);
      let uploadedSize = 0;

      // Calculate next serial number
      const maxSerial = existingDocs.reduce(
        (max, doc) => Math.max(max, doc.SERIAL_NO || 0),
        0,
      );

      let currentSerial = maxSerial;

      for (const [index, file] of files.entries()) {
        currentSerial += 1;

        // const formData = new FormData();
        // formData.append("file", file.file);

        // const uploadResponse = await axios.post(
        //   `${API_URI}/api/v1/ingestion/permanent`,
        //   formData,
        //   {
        //     headers: {
        //       "ref-seq-no": refNo,
        //       "user-id": userData.userEmail,
        //       "client-id": userData.domain,
        //       product: "iStreams",
        //       module: "dms",
        //       form: "upload",
        //       "ngrok-skip-browser-warning": "true",
        //     },
        //   },
        // );

        // if (uploadResponse.status !== 200) {
        //   throw new Error(
        //     `File upload failed with status ${uploadResponse.status}`,
        //   );
        // }

        // const uploadResult = uploadResponse.data.message;

        // const base64Data = await readFileAsBase64(file.file);

        // const getPayload = {
        //   DataModelName: "SYNM_DMS_MASTER",
        //   WhereCondition: `REF_SEQ_NO = ${refNo}`,
        //   OrderBy: "",
        // };

        // const masterResponse = await callSoapService(
        //   clientURL,
        //   "DataModel_GetData",
        //   getPayload,
        // );

        const DocumentType = selectedDocument.DOC_RELATED_CATEGORY;

        const formData = {
          user_id: userData.userEmail,
          organization_id: userData.domain,
          filename: file.name,
          ref_seq_no: String(refNo),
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
              user_id: userData.userEmail,
              organization_id: userData.domain,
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

        const payload = {
          REF_SEQ_NO: selectedDocument.REF_SEQ_NO,
          SERIAL_NO: currentSerial,
          DOCUMENT_NO: selectedDocument.DOCUMENT_NO || "",
          DOCUMENT_DESCRIPTION: selectedDocument.DOCUMENT_DESCRIPTION || "",
          DOC_SOURCE_FROM: selectedDocument.DOC_SOURCE_FROM || "",
          DOC_RELATED_TO: selectedDocument.DOC_RELATED_TO || "",
          DOC_RELATED_CATEGORY: file.DOC_RELATED_CATEGORY || "",
          DOC_REF_VALUE: selectedDocument.DOC_REF_VALUE || "",
          USER_NAME: userData.userName,
          COMMENTS: selectedDocument.COMMENTS || "",
          DOC_TAGS: selectedDocument.DOC_TAGS || "",
          FOR_THE_USERS: selectedDocument.FOR_THE_USERS || "",
          EXPIRY_DATE: file.EXPIRY_DATE || "",
          // DOC_DATA: base64Data,
          DOC_NAME: file.name,
          // DOC_EXT: file.name.split(".").pop(),
          FILE_PATH: "",
          IsPrimaryDocument: file.isPrimaryDocument,
        };

        const response = await callSoapService(
          userData.clientURL,
          "DMS_CreateAndSave_DMS_Details",
          payload,
        );
      }

      const recentUploads = addToRecentUploads(files, selectedDocument);
      if (onUploadProgress) onUploadProgress(100);
      onUploadSuccess();

      await refreshDocuments();
      setFiles([]);
      uploadModalRef.current?.close();
      onUploadSuccess();
    } catch (error) {
      if (onUploadProgress) onUploadProgress(null);

      openDialog({
        title: "Upload Failed",
        description:
          error?.message || "An error occurred while uploading files.",
        destructive: true,
      });
    } finally {
      setIsSubmitting(false);
      setIsLoading(false);
      setCurrentOperation("");
    }
  };

  // Inside the DocumentUploadModal component, add this function:
  const addToRecentUploads = (uploadedFiles, documentInfo) => {
    debugger;
    const recentUploads = JSON.parse(
      localStorage.getItem("recentUploads") || "[]",
    );

    const newUploads = uploadedFiles.map((file) => ({
      id: uuidv4(),
      fileName: file.name,
      fileExtension: file.name.split(".").pop(),
      refNo: documentInfo.REF_SEQ_NO,
      description: documentInfo.DOCUMENT_DESCRIPTION,
      isPrimary: file.isPrimaryDocument,
      timestamp: new Date().toISOString(),
    }));

    // Add new uploads to beginning of array
    const updatedUploads = [...newUploads, ...recentUploads];

    // Keep only the last 20 uploads
    const limitedUploads = updatedUploads.slice(0, 20);

    localStorage.setItem("recentUploads", JSON.stringify(limitedUploads));
    return limitedUploads;
  };

  {
    isLoading && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl flex flex-col items-center">
          <svg
            className="animate-spin h-8 w-8 text-blue-500 mb-2"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <p className="text-gray-700 dark:text-gray-300">
            {currentOperation === "upload" && "Uploading files..."}
            {currentOperation === "delete" && "Deleting document..."}
            {currentOperation === "view" && "Preparing download..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <dialog
      ref={uploadModalRef}
      id="document-upload-form"
      name="document-upload-form"
      className="relative"
    >
      <div
        className="fixed inset-0 bg-black/50 flex items-center justify-center"
        aria-hidden="true"
        style={{ isolation: "isolate" }}
      >
        <div className="flex flex-col justify-between h-[80%] p-4 w-full max-w-5xl rounded-xl bg-white shadow-xl dark:bg-slate-950 text-gray-900 dark:text-gray-100 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex justify-between items-center w-full text-sm gap-2">
                <span className="flex items-center gap-2 font-semibold">
                  Reference No:
                  <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full text-sm">
                    {selectedDocument?.REF_SEQ_NO}
                  </span>
                </span>
                <span className="flex items-center gap-2 font-semibold">
                  <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full text-xs">
                    {selectedDocument?.DOCUMENT_DESCRIPTION} |{" "}
                    {existingDocs.length} files
                  </span>
                </span>
              </div>
              <button
                className="text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                onClick={() => uploadModalRef.current?.close()}
                type="button"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <Separator className="my-4" />
            {fetchError && (
              <div className="alert alert-error mb-1">
                <span>{fetchError}</span>
              </div>
            )}

            <div
              className="bg-gray-100 dark:bg-gray-700 rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              {...getRootProps()}
            >
              <input {...getInputProps()} />
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Drag & drop files or click to select
              </p>
            </div>

            {isLoadingDocs ? (
              <p>Loading...</p>
            ) : existingDocs.length > 0 ? (
              <div className="flex flex-wrap gap-2 mt-4">
                {existingDocs.map((doc) => {
                  console.log("doc", doc);
                  const fileKey = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
                  const isFileLoading = fileLoadingStates[fileKey];
                  const docExtension =
                    doc.DOC_EXT || doc.DOC_NAME?.split(".").pop() || "";

                  return (
                    <div key={fileKey} className="w-72">
                      <div className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                        <div className="card-body p-4">
                          <div className="flex justify-between items-start gap-3">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <div className="p-2 bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 rounded-lg">
                                <img
                                  src={getFileIcon(docExtension)}
                                  alt="Document"
                                  className="w-6 h-6"
                                />
                              </div>
                              <div className="min-w-0 flex-1 overflow-hidden">
                                <h5
                                  className="text-sm font-semibold truncate text-gray-800 dark:text-gray-300"
                                  title={doc.DOC_NAME}
                                >
                                  {doc.DOC_NAME.length > 24
                                    ? doc.DOC_NAME.slice(0, 24) + "..."
                                    : doc.DOC_NAME}
                                </h5>
                                <div className="text-xs mt-1 flex items-center gap-2">
                                  <span className="text-gray-500 dark:text-gray-400">
                                    {docExtension.toUpperCase() || "Unknown"}
                                  </span>
                                  {doc.IS_PRIMARY_DOCUMENT === "T" && (
                                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                                      Primary
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-1 items-center">
                              <button
                                onClick={() => handleViewDocs(doc)}
                                title="View"
                                disabled={isFileLoading}
                                className="p-1.5 rounded-full text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700 dark:hover:text-blue-400"
                              >
                                {isFileLoading === "view" ? (
                                  <svg
                                    className="animate-spin h-4 w-4"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                  >
                                    <circle
                                      className="opacity-25"
                                      cx="12"
                                      cy="12"
                                      r="10"
                                      stroke="currentColor"
                                      strokeWidth="4"
                                    ></circle>
                                    <path
                                      className="opacity-75"
                                      fill="currentColor"
                                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    ></path>
                                  </svg>
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}{" "}
                              </button>
                              <button
                                onClick={() => handleDelete(doc)}
                                title="Delete"
                                disabled={isFileLoading}
                                className="p-1.5 rounded-full text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-gray-700 dark:hover:text-red-400"
                              >
                                {isFileLoading === "delete" ? (
                                  <svg
                                    className="animate-spin h-4 w-4"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                  >
                                    <circle
                                      className="opacity-25"
                                      cx="12"
                                      cy="12"
                                      r="10"
                                      stroke="currentColor"
                                      strokeWidth="4"
                                    ></circle>
                                    <path
                                      className="opacity-75"
                                      fill="currentColor"
                                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    ></path>
                                  </svg>
                                ) : (
                                  <XIcon className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-center text-gray-500 my-4">
                No documents found for this reference
              </div>
            )}

            {files.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {files.map((file, index) => (
                  <div key={index} className="w-72 m-1 p-2">
                    <div className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm">
                      <div className="card-body p-3">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex gap-3 items-center">
                            <img
                              src={getFileIcon(file.docExtension)}
                              alt={file.name}
                              className="w-8 h-8 object-contain rounded"
                            />
                            <div className="min-w-0">
                              <p
                                className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate block max-w-[180px]"
                                title={file.name}
                              >
                                {file.name.length > 24
                                  ? file.name.slice(0, 24) + "..."
                                  : file.name}
                              </p>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {file.size}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              setFiles((f) => f.filter((_, i) => i !== index))
                            }
                            className="btn btn-sm btn-circle btn-ghost p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 pt-2 flex justify-between items-center border-t border-gray-100 dark:border-gray-700">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <div className="relative">
                              <input
                                type="checkbox"
                                name="primaryDoc"
                                className="sr-only peer"
                                checked={file.isPrimaryDocument}
                                onChange={() => handleSetPrimary(index)}
                                disabled={existingDocs.some(
                                  (doc) => doc.IS_PRIMARY_DOCUMENT === "T",
                                )}
                              />
                              <div className="w-5 h-5 flex items-center justify-center rounded-full border-2 border-gray-300 dark:border-gray-600 peer-checked:border-blue-500 transition-all">
                                {file.isPrimaryDocument && (
                                  <svg
                                    className="w-3 h-3 text-white"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                )}{" "}
                              </div>
                            </div>
                            <span
                              className={`text-sm ${existingDocs.some((doc) => doc.IS_PRIMARY_DOCUMENT === "T") ? "text-gray-400 dark:text-gray-500" : "text-gray-700 dark:text-gray-300"}`}
                            >
                              Primary Document
                            </span>
                          </label>
                          {file.isPrimaryDocument && (
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full">
                              Selected
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 w-full mt-5">
            <Button
              variant="outline"
              onClick={() => uploadModalRef.current?.close()}
            >
              Cancel
            </Button>
            <Button onClick={handleUpload}>
              {isSubmitting ? (
                <>Uploading...</>
              ) : (
                `Upload ${files.length} File${files.length !== 1 ? "s" : ""}`
              )}
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default DocumentUploadModal;
