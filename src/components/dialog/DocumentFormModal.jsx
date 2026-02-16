import { callSoapService } from "@/api/callSoapService";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/useToast";
import { convertDataModelToStringData } from "@/utils/dataModelConverter";
import { getFileIcon } from "@/utils/getFileIcon";
import {
  CalendarDays,
  CircleCheckBig,
  Clock3,
  FileQuestion,
  FileText,
  Folder,
  Hash,
  IdCard,
  Link,
  Loader,
  Loader2,
  LocateFixed,
  MessageSquare,
  UserRound,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { convertServiceDate } from "../../utils/dateUtils";
import DocumentPreview from "../DocumentPreview";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import RejectModal from "./RejectModal";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import axios from "axios";
import { Badge } from "../ui";

const DocumentFormModal = ({
  formModalRef,
  selectedDocument,
  docMode,
  onSuccess,
  onUploadSuccess,
  setResponseRefNo,
  setResponseRefNoTrue,
  setNextTabToAnalysisView,
}) => {
  const { userData } = useAuth();
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const rejectModalRef = useRef(null);

  const initialFormState = {
    REF_SEQ_NO: -1,
    DOCUMENT_NO: "",
    DOCUMENT_DESCRIPTION: "",
    DOC_SOURCE_FROM: "",
    DOC_RELATED_TO: "",
    DOC_RELATED_CATEGORY: "",
    DOC_REF_VALUE: "",
    DOC_TAGS: "",
    COMMENTS: "",
    EXPIRY_DATE: "", // ← Safe empty string
    ENT_DATE: new Date().toISOString().split("T")[0],
    REF_TASK_ID: 0,
    FOR_THE_USERS: "",
    USER_NAME: userData.userName,
  };

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categoryList, setCategoryList] = useState([]);
  const [existingDocs, setExistingDocs] = useState([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [dynamicFields, setDynamicFields] = useState([]);
  const [AIGeneratedQuestions, setAIGeneratedQuestions] = useState(false);
  const [isLoadingDynamicFields, setIsLoadingDynamicFields] = useState(false);
  const [currentPreviewUrl, setCurrentPreviewUrl] = useState(null);
  const [openDocs, setOpenDocs] = useState(false);
  const API_URI = import.meta.env.VITE_AI_END_POINT;
  // --------------------------------------------------------------------- //
  // READ-ONLY LOGIC
  // --------------------------------------------------------------------- //
  useEffect(() => {
    setIsReadOnly(docMode === "view" || docMode === "verify");
  }, [docMode]);

  useEffect(() => {
    if (selectedDocument) {
      setOpenDocs(false);
    }
  }, [selectedDocument]);

  // --------------------------------------------------------------------- //
  // POPULATE FORM WITH SELECTED DOCUMENT (FIXED EXPIRY DATE)
  // --------------------------------------------------------------------- //
  useEffect(() => {
    if (selectedDocument && selectedDocument.REF_SEQ_NO !== -1) {
      // ---- Convert EXPIRY_DATE from DD-MMM-YYYY to YYYY-MM-DD ----
      let convertedExpiryDate = "";
      const rawDate = selectedDocument.EXPIRY_DATE?.trim();

      if (rawDate) {
        const parts = rawDate.split("-");
        if (parts.length === 3) {
          const day = parts[0].padStart(2, "0");
          const monthMap = {
            Jan: "01",
            Feb: "02",
            Mar: "03",
            Apr: "04",
            May: "05",
            Jun: "06",
            Jul: "07",
            Aug: "08",
            Sep: "09",
            Oct: "10",
            Nov: "11",
            Dec: "12",
          };
          const monthAbbr = parts[1];
          const month = monthMap[monthAbbr];
          const year = parts[2];

          if (month && year && year.length === 4) {
            convertedExpiryDate = `${year}-${month}-${day}`;
          }
        }
      }

      setFormData((prev) => ({
        ...prev,
        ...initialFormState,
        ...selectedDocument,
        EXPIRY_DATE: convertedExpiryDate, // ← Always valid or empty
      }));
    } else {
      setFormData(initialFormState);
    }
  }, [selectedDocument, userData.userName]);

  // --------------------------------------------------------------------- //
  // FETCH CATEGORIES
  // --------------------------------------------------------------------- //
  useEffect(() => {
    // const fetchCategoryList = async () => {
    //   debugger;
    //   try {
    //     const payload = { UserName: userData.userName };
    //     const response = await callSoapService(
    //       userData.clientURL,
    //       "DMS_Get_Allowed_DocCategories",
    //       payload,
    //     );
    //     const uniqueCategories = Array.from(
    //       new Map(
    //         Array.isArray(response) &&
    //           response.map((item) => [item.CATEGORY_NAME, item]),
    //       ).values(),
    //     );

    //     setCategoryList(uniqueCategories || []);
    //     console.log("categoryList", uniqueCategories);
    //   } catch (err) {
    //     openDialog({
    //       title: "Failed to load categories.",
    //       description: err.message || "Error",
    //       destructive: true,
    //     });
    //   }
    // };

    fetchCategoryList();
  }, [userData.userName, userData.clientURL]);

  const fetchCategoryList = async () => {
    try {
      const payload = { UserName: userData.userName };

      const response = await callSoapService(
        userData.clientURL,
        "DMS_Get_Allowed_DocCategories",
        payload,
      );

      console.log("RAW SOAP RESPONSE 👉", response);

      // ❗ Handle SOAP boolean failure
      if (!response || response === false) {
        throw new Error("Service returned no categories or access denied.");
      }

      if (!Array.isArray(response)) {
        throw new Error("Unexpected response format from server.");
      }

      const uniqueCategories = Array.from(
        new Map(response.map((item) => [item.CATEGORY_NAME, item])).values(),
      );

      setCategoryList(uniqueCategories);
      console.log("categoryList", uniqueCategories);
    } catch (err) {
      console.error("CATEGORY FETCH ERROR ❌", err);

      openDialog({
        title: "Failed to load categories",
        description: err.message || "Server returned an invalid response.",
        destructive: true,
      });
    }
  };

  // --------------------------------------------------------------------- //
  // AUTO-FILL RELATED TO FROM CATEGORY
  // --------------------------------------------------------------------- //
  useEffect(() => {
    if (!formData.DOC_RELATED_CATEGORY) {
      setFormData((prev) => ({ ...prev, DOC_RELATED_TO: "" }));
      return;
    }

    const selectedCat = Array.isArray(categoryList)
      ? categoryList.find(
          (cat) => cat.CATEGORY_NAME === formData.DOC_RELATED_CATEGORY,
        )
      : null;

    if (selectedCat) {
      const moduleName =
        selectedCat.MODULE_NAME || selectedCat.CATEGORY_NAME || "";
      setFormData((prev) => ({ ...prev, DOC_RELATED_TO: moduleName }));
    }
    console.log("formData", formData);
  }, [formData.DOC_RELATED_CATEGORY, categoryList]);

  // --------------------------------------------------------------------- //
  // FETCH EXISTING DOCS (for view/verify)
  // --------------------------------------------------------------------- //
  useEffect(() => {
    const fetchExistingDocument = async () => {
      if (!selectedDocument?.REF_SEQ_NO) return;
      try {
        setIsLoadingDocs(true);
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
        setExistingDocs(response || []);
      } catch (err) {
        openDialog({
          title: "Failed to fetch existing documents.",
          description: err.message || "Error",
          destructive: true,
        });
      } finally {
        setIsLoadingDocs(false);
      }
    };
    fetchExistingDocument();
  }, [selectedDocument?.REF_SEQ_NO, userData.clientURL]);

  // --------------------------------------------------------------------- //
  // FETCH DYNAMIC FIELDS (SYNM_DMS_DOC_CATG_QA) + SAVED VALUES
  // --------------------------------------------------------------------- //
  useEffect(() => {
    let cancelled = false;

    const fetchDynamicFields = async () => {
      if (cancelled) return;
      if (!formData.DOC_RELATED_CATEGORY?.trim()) {
        setDynamicFields([]);
        setIsLoadingDynamicFields(false);
        return;
      }

      setIsLoadingDynamicFields(true);
      try {
        // ---- 1. Get field definitions ----
        const qaPayload = {
          SQLQuery: `SELECT REF_SERIAL_NO, CATEGORY_NAME, QUESTION_FOR_AI, REF_KEY, IS_MANDATORY, QUERY_FOR_VALIDATION, QUERY_FOR_LIST, FIELD_TYPE 
                     FROM SYNM_DMS_DOC_CATG_QA 
                     WHERE TRIM(UPPER(CATEGORY_NAME)) = '${formData.DOC_RELATED_CATEGORY.trim().toUpperCase()}'`,
        };
        const qaResponse = await callSoapService(
          userData.clientURL,
          "DataModel_GetDataFrom_Query",
          qaPayload,
        );

        if (cancelled) return;
        if (!Array.isArray(qaResponse) || qaResponse.length === 0) {
          setDynamicFields([]);
          return;
        }

        // ---- 2. Get saved values (if editing) ----
        let savedValues = [];
        if (
          selectedDocument?.REF_SEQ_NO &&
          selectedDocument.REF_SEQ_NO !== -1
        ) {
          const valuesPayload = {
            SQLQuery: `SELECT REF_KEY, REF_VALUE 
                       FROM SYNM_DMS_DOC_VALUES 
                       WHERE TRIM(UPPER(CATEGORY_NAME)) = '${formData.DOC_RELATED_CATEGORY.trim().toUpperCase()}' 
                       AND REF_SEQ_NO = ${selectedDocument.REF_SEQ_NO}`,
          };
          const valuesResponse = await callSoapService(
            userData.clientURL,
            "DataModel_GetDataFrom_Query",
            valuesPayload,
          );
          savedValues = Array.isArray(valuesResponse) ? valuesResponse : [];
        }

        // ---- 3. Deduplicate REF_KEY ----
        const uniqueMap = new Map();
        qaResponse.forEach((item) => {
          if (item.REF_KEY && !uniqueMap.has(item.REF_KEY)) {
            uniqueMap.set(item.REF_KEY, item);
          }
        });
        const uniqueQa = Array.from(uniqueMap.values());

        // ---- 4. Build final field objects (incl. dropdowns) ----
        const fields = await Promise.all(
          uniqueQa.map(async (item) => {
            let dropdownOptions = [];
            if (item.FIELD_TYPE?.toLowerCase() === "list") {
              if (item.QUERY_FOR_LIST) {
                dropdownOptions = item.QUERY_FOR_LIST.split(",").map((v) => ({
                  value: v.trim(),
                  label: v.trim(),
                }));
              } else if (item.QUERY_FOR_VALIDATION) {
                const dropPayload = { SQLQuery: item.QUERY_FOR_VALIDATION };
                const dropResp = await callSoapService(
                  userData.clientURL,
                  "DataModel_GetDataFrom_Query",
                  dropPayload,
                );
                if (Array.isArray(dropResp)) {
                  dropdownOptions = dropResp.map((r) => {
                    const val = Object.values(r)[0];
                    return { value: val, label: val };
                  });
                }
              }
            }

            const saved =
              savedValues.find((v) => v.REF_KEY === item.REF_KEY)?.REF_VALUE ||
              "";

            return {
              id: item.REF_SERIAL_NO,
              COLUMN_NAME: item.REF_KEY,
              COLUMN_LABEL:
                item.QUESTION_FOR_AI ||
                item.REF_KEY.replace(/_/g, " ").replace(/\b\w/g, (c) =>
                  c.toUpperCase(),
                ),
              INPUT_TYPE: item.FIELD_TYPE?.toLowerCase() || "text",
              REQUIRED:
                item.IS_MANDATORY === "T" ||
                item.IS_MANDATORY === "Y" ||
                item.IS_MANDATORY === true,
              DROPDOWN_OPTIONS: dropdownOptions,
              VALUE: selectedDocument?.REF_SEQ_NO === -1 ? "" : saved,
            };
          }),
        );

        if (cancelled) return;
        const filtered = fields.filter((f) => f !== null);
        setDynamicFields(filtered);

        setFormData((prev) => ({
          ...prev,
          ...filtered.reduce(
            (acc, f) => ({ ...acc, [f.COLUMN_NAME]: f.VALUE || "" }),
            {},
          ),
        }));
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          setDynamicFields([]);
          openDialog({
            title: "Dynamic fields",
            description: err.message || "Failed to load dynamic fields.",
            destructive: true,
          });
        }
      } finally {
        if (!cancelled) setIsLoadingDynamicFields(false);
      }
    };

    fetchDynamicFields();
    return () => {
      cancelled = true;
      setIsLoadingDynamicFields(false);
    };
  }, [formData.DOC_RELATED_CATEGORY, selectedDocument, userData.clientURL]);

  // --------------------------------------------------------------------- //
  // HANDLERS
  // --------------------------------------------------------------------- //
  const handleCategoryChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setFormData((prev) => ({ ...prev, [name]: value }));
  //   setErrors((prev) => ({ ...prev, [name]: "" }));
  // };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate static fields
    if (!formData.DOCUMENT_NO?.trim())
      newErrors.DOCUMENT_NO = "Document Ref No is required";
    if (!formData.DOCUMENT_DESCRIPTION?.trim())
      newErrors.DOCUMENT_DESCRIPTION = "Document Name is required";
    if (!formData.DOC_RELATED_TO?.trim())
      newErrors.DOC_RELATED_TO = "Related To is required";
    if (!formData.DOC_RELATED_CATEGORY?.trim())
      newErrors.DOC_RELATED_CATEGORY = "Related Category is required";
    if (!formData.DOC_REF_VALUE?.trim())
      newErrors.DOC_REF_VALUE = "Document Ref Value is required";
    if (!formData.DOC_TAGS?.trim())
      newErrors.DOC_TAGS = "Document Tags is required";

    // Validate dynamic fields
    dynamicFields.forEach((f) => {
      const fieldValue = formData[f.COLUMN_NAME];
      if (f.REQUIRED && (!fieldValue || fieldValue.toString().trim() === "")) {
        newErrors[f.COLUMN_NAME] = `${f.COLUMN_LABEL} is required`;
      }
    });

    return newErrors;
  };

  // const validateForm = () => {
  //   const newErrors = {};
  //   if (!formData.DOCUMENT_NO.trim())
  //     newErrors.DOCUMENT_NO = "Document Ref No is required";
  //   if (!formData.DOCUMENT_DESCRIPTION.trim())
  //     newErrors.DOCUMENT_DESCRIPTION = "Document Name is required";
  //   if (!formData.DOC_RELATED_TO.trim())
  //     newErrors.DOC_RELATED_TO = "Related To is required";
  //   if (!formData.DOC_RELATED_CATEGORY.trim())
  //     newErrors.DOC_RELATED_CATEGORY = "Related Category is required";
  //   if (!formData.DOC_REF_VALUE.trim())
  //     newErrors.DOC_REF_VALUE = "Document Ref Value is required";
  //   if (!formData.DOC_TAGS.trim())
  //     newErrors.DOC_TAGS = "Document Tags is required";

  //   dynamicFields.forEach((f) => {
  //     if (f.REQUIRED && !formData[f.COLUMN_NAME]?.trim())
  //       newErrors[f.COLUMN_NAME] = `${f.COLUMN_LABEL} is required`;
  //   });
  //   return newErrors;
  // };

  const canCurrentUserEdit = (doc) => {
    if (!doc) return "";
    if (doc?.USER_NAME !== userData.userName)
      return "Access Denied: This document is created by another user.";
    const status = doc?.DOCUMENT_STATUS?.toUpperCase();
    if (status === "VERIFIED")
      return "Access Denied: Document is verified and approved.";
    if (status === "AWAITING FOR USER ACCEPTANCE")
      return `Access Denied: Document is assigned to ${doc.ASSIGNED_USER}.`;
    if (status === "IN PROGRESS")
      return "Access Denied: Document is in progress.";
    if (status === "COMPLETED")
      return "Access Denied: Document has been completed.";
    return "";
  };

  // --------------------------------------------------------------------- //
  // SUBMIT – MASTER + DYNAMIC VALUES
  // --------------------------------------------------------------------- //
  const handleSubmit = async (e) => {
    e.preventDefault();
    debugger;
    const editError = canCurrentUserEdit(selectedDocument);
    if (editError) {
      alert(editError);
      return;
    }

    const formErrors = validateForm();
    if (Object.keys(formErrors).length) {
      setErrors(formErrors);
      return;
    }

    setIsSubmitting(true);
    let newRefSeqNo = formData.REF_SEQ_NO;

    try {
      const staticFields = {
        REF_SEQ_NO: formData.REF_SEQ_NO,
        DOCUMENT_NO: formData.DOCUMENT_NO,
        DOCUMENT_DESCRIPTION: formData.DOCUMENT_DESCRIPTION,
        DOC_SOURCE_FROM: formData.DOC_SOURCE_FROM || "",
        DOC_RELATED_TO: formData.DOC_RELATED_TO,
        DOC_RELATED_CATEGORY: formData.DOC_RELATED_CATEGORY,
        DOC_REF_VALUE: formData.DOC_REF_VALUE,
        DOC_TAGS: formData.DOC_TAGS,
        COMMENTS: formData.COMMENTS || "",
        EXPIRY_DATE: formData.EXPIRY_DATE || "", // ← Send empty if not set
        ENT_DATE: formData.ENT_DATE,
        REF_TASK_ID: formData.REF_TASK_ID || 0,
        FOR_THE_USERS: formData.FOR_THE_USERS || "",
        USER_NAME: userData.userEmail,
      };

      const masterDataModel = convertDataModelToStringData(
        "SYNM_DMS_MASTER",
        staticFields,
      );
      const masterPayload = {
        UserName: userData.userEmail,
        DModelData: masterDataModel,
      };

      const masterResponse = await callSoapService(
        userData.clientURL,
        "DataModel_SaveData",
        masterPayload,
      );

      if (masterResponse && masterResponse.trim() !== "") {
        const match = masterResponse.match(/'(\d+)'/);
        if (!match) throw new Error("Failed to parse REF_SEQ_NO from server.");
        newRefSeqNo = parseInt(match[1], 10);
        setResponseRefNo(newRefSeqNo);
        setResponseRefNoTrue(true);
      }

      const saveResults = [];
      for (let i = 0; i < dynamicFields.length; i++) {
        const field = dynamicFields[i];
        const fieldValue = formData[field.COLUMN_NAME] ?? "";

        const dynRecord = {
          REF_SEQ_NO: newRefSeqNo,
          SERIAL_NO: i + 1,
          CATEGORY_NAME: formData.DOC_RELATED_CATEGORY,
          REF_KEY: field.COLUMN_NAME,
          REF_VALUE: fieldValue.toString(),
        };

        const dynModel = convertDataModelToStringData(
          "SYNM_DMS_DOC_VALUES",
          dynRecord,
        );
        const dynPayload = {
          UserName: userData.userEmail,
          DModelData: dynModel,
        };

        try {
          const dynResp = await callSoapService(
            userData.clientURL,
            "DataModel_SaveData",
            dynPayload,
          );
          saveResults.push({
            success: true,
            field: field.COLUMN_NAME,
            response: dynResp,
          });
        } catch (dynErr) {
          saveResults.push({
            success: false,
            field: field.COLUMN_NAME,
            error: dynErr.message,
          });
        }
      }

      const failed = saveResults.filter((r) => !r.success);
      if (failed.length === 0) {
        // openDialog({
        //   title: "Success",
        //   description: "Document and all fields saved.",
        // });
      } else {
        openDialog({
          title: "Partial Success",
          description: `${failed.length} dynamic field(s) failed to save.`,
          destructive: true,
        });
      }

      if (onUploadSuccess) onUploadSuccess();
      formModalRef.current?.close();
      setFormData(initialFormState);
      if (setNextTabToAnalysisView) {
        setNextTabToAnalysisView(false);
      }
      // window.location.reload();
    } catch (err) {
      console.error(err);
      openDialog({
        title: `${err || "Failed to save document."}`,
        description: err.message || "Failed to save document.",
        destructive: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // --------------------------------------------------------------------- //
  // PREVIEW / DOWNLOAD
  // --------------------------------------------------------------------- //
  const handleViewDocs = async (doc) => {
    try {
      debugger;
      const payload = {
        DataModelName: "SYNM_DMS_DETAILS",
        WhereCondition: `REF_SEQ_NO = ${doc.REF_SEQ_NO} AND SERIAL_NO = ${doc.SERIAL_NO}`,
        Orderby: "",
      };
      const responseMaster = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );
      if (!responseMaster?.length) throw new Error("No documents found.");
      const docData = responseMaster[0];

      const response = await axios.get(`${API_URI}/v1/documents`, {
        params: {
          user_id: userData.userEmail,
          ref_seq_no: docData.REF_SEQ_NO,
        },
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
        (item) => item == docData.DOC_NAME,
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
            REF_SEQ_NO: doc.REF_SEQ_NO,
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
        doc.DOC_NAME || `document_${doc.REF_SEQ_NO}.pdf`,
      );

      document.body.appendChild(link);
      link.click();
      link.remove();

      // const downloadUrl = res.data.download_url;

      // const link = document.createElement("a");
      // link.href = downloadUrl;
      // link.setAttribute(
      //   "download",
      //   selectedDocs.DOC_NAME || `document_${selectedDocs.REF_SEQ_NO}.pdf`,
      // );

      // document.body.appendChild(link);
      // link.click();
      // link.remove();

      // if (Array.isArray(doc.DOC_DATA)) {
      //   const blob = new Blob([new Uint8Array(doc.DOC_DATA)], {
      //     type: "application/octet-stream",
      //   });
      //   const url = URL.createObjectURL(blob);
      //   const a = document.createElement("a");
      //   a.href = url;
      //   a.download = doc.DOC_NAME || `doc_${selectedDocs.REF_SEQ_NO}.bin`;
      //   a.click();
      //   URL.revokeObjectURL(url);
      // }
    } catch (err) {
      openDialog({
        title: `${err || "Failed to download document."}`,
        description: "Failed to download document.",
        destructive: true,
      });
    }
  };

  const handlePreview = useCallback(async (doc) => {
    debugger;
    console.log("doc", doc);

    const response = await axios.get(`${API_URI}/api/v1/s3_ref/documents`, {
      params: {
        REF_SEQ_NO: doc.REF_SEQ_NO,
      },
      headers: {
        "user-id": userData.userEmail,
        "ngrok-skip-browser-warning": "true",
      },
    });

    console.log(response.data);
    let filenames = [];
    response.data.forEach((item) => {
      filenames.push(item.file_name);
    });

    const filterfileName = filenames.filter((item) => item == doc.DOC_NAME);

    const filterfile = response.data.filter(
      (item) => item.file_name == filterfileName[0],
    );

    console.log("filterfile handleDelete", filterfile[0].document_id);

    const document_id = filterfile[0].document_id;

    const res = await axios.get(
      `${API_URI}/api/v1/s3_ref/download/${document_id}`,
      {
        params: {
          REF_SEQ_NO: doc.REF_SEQ_NO,
        },
        headers: {
          "user-id": userData.userEmail,
          "ngrok-skip-browser-warning": "true",
        },
      },
    );

    const downloadUrl = res.data.download_url;

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.setAttribute(
      "download",
      doc.DOC_NAME || `document_${doc.REF_SEQ_NO}.pdf`,
    );

    document.body.appendChild(link);
    link.click();
    link.remove();

    // setCurrentPreviewUrl(downloadUrl);
  }, []);

  // const link = document.createElement("a");
  // link.href = downloadUrl;
  // link.setAttribute(
  //   "download",
  //   selectedDocs.DOC_NAME || `document_${selectedDocs.REF_SEQ_NO}.pdf`,
  // );

  // document.body.appendChild(link);
  // link.click();
  // link.remove();
  // const byteArray = new Uint8Array(doc.DOC_DATA);
  // const mimeMap = {
  //   pdf: "application/pdf",
  //   jpg: "image/jpeg",
  //   jpeg: "image/jpeg",
  //   png: "image/png",
  //   pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  //   ppt: "application/vnd.ms-powerpoint",
  //   xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //   xls: "application/vnd.ms-excel",
  //   docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  //   doc: "application/msword",
  //   webp: "image/webp",
  // };
  // const mime =
  //   mimeMap[doc.DOC_EXT.toLowerCase()] || "application/octet-stream";
  // const blob = new Blob([byteArray], { type: mime });
  // const url = URL.createObjectURL(blob);

  // const DetailItem = ({ icon, label, value }) => (
  //   <div className="flex flex-col items-start bg-gray-100 dark:bg-gray-900 rounded-xl justify-between gap-2  px-5 py-2 ">
  //     <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 min-w-[160px]">
  //       {icon}
  //       <span className="text-sm">{label}</span>
  //     </div>

  //     <div className="text-sm font-medium text-left text-slate-700 dark:text-slate-200 break-words">
  //       {value || "-"}
  //     </div>
  //   </div>
  // );
  const DetailItem = ({ icon, label, value }) => (
    <div
      className="group flex items-center justify-between gap-3 
                  bg-white dark:bg-slate-900 
                  border border-slate-200 dark:border-slate-700
                  rounded-lg px-3 py-2 
                  hover:shadow-sm hover:border-blue-300 
                  dark:hover:border-blue-600
                  transition-all duration-200"
    >
      {/* Left Section */}
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
        <div
          className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 
                      group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 
                      transition"
        >
          {icon}
        </div>
        <span className="text-xs font-medium tracking-wide">{label}</span>
      </div>

      {/* Right Section */}
      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 text-right break-words">
        {value || "-"}
      </div>
    </div>
  );

  const handleVerifyApprove = async () => {
    try {
      const payload = {
        USER_NAME: userData.userName,
        REF_SEQ_NO: selectedDocument.REF_SEQ_NO,
      };
      const resp = await callSoapService(
        userData.clientURL,
        "DMS_Update_VerifiedBy",
        payload,
      );

      console.log("is approved category", resp);
      if (resp === "SUCCESS") {
        onSuccess(selectedDocument.REF_SEQ_NO, userData.userName);
      }
    } catch (err) {
      openDialog({
        title: `${err || "Verification."}`,
        description: "Verification failed.",
        destructive: true,
      });
    }
  };

  const handleReject = () => setShowRejectModal(true);
  useEffect(() => {
    if (showRejectModal && rejectModalRef.current) {
      rejectModalRef.current.showModal();
    }
  }, [showRejectModal]);

  // --------------------------------------------------------------------- //
  // RENDER
  // --------------------------------------------------------------------- //
  return (
    <>
      <dialog ref={formModalRef} className="relative ">
        <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-2 z-50">
          <div
            className={`bg-white dark:bg-slate-950  w-[90vw] h-[${isReadOnly ? "85vh" : "94vh"}] max-h-[99vh]   text-gray-900 dark:text-gray-100 p-4 rounded-lg  overflow-y-auto`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold">
                  <span className=" px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                    Reference ID :{" "}
                    {formData.REF_SEQ_NO === -1 ? "(New)" : formData.REF_SEQ_NO}
                  </span>
                </h3>
                {isReadOnly && <Badge className="ml-2">View Mode</Badge>}
              </div>

              <button
                type="button"
                onClick={() => formModalRef.current?.close()}
                className="text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <Separator className="my-2" />

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
                {/* LEFT – STATIC FIELDS */}
                <div className="col-span-3 lg:col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Document Ref No */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <IdCard className="h-4 w-4 text-blue-900 dark:text-blue-100 font-mono font-semibold " />
                        <Label
                          htmlFor="DOCUMENT_NO"
                          className="text-blue-900 dark:text-blue-100 font-semibold"
                        >
                          Document Ref No
                        </Label>
                      </div>
                      <Input
                        name="DOCUMENT_NO"
                        value={formData.DOCUMENT_NO}
                        onChange={handleChange}
                        readOnly={isReadOnly}
                        className="
  bg-gray-100
  border-0
  !border-0
  shadow-none
  !shadow-none
  outline-none
  focus:outline-none
  focus:ring-0
  focus-visible:ring-0
  focus:border-0
  hover:border-0
  
"
                      />
                      {errors.DOCUMENT_NO && (
                        <p className="text-red-500 text-sm">
                          {errors.DOCUMENT_NO}
                        </p>
                      )}
                    </div>

                    {/* Document Name */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <FileText className="h-4 w-4 text-blue-900 dark:text-blue-100" />
                        <Label
                          htmlFor="DOCUMENT_DESCRIPTION"
                          className="text-blue-900 dark:text-blue-100 font-semibold"
                        >
                          Document Name
                        </Label>
                      </div>
                      <Input
                        name="DOCUMENT_DESCRIPTION"
                        value={formData.DOCUMENT_DESCRIPTION}
                        onChange={handleChange}
                        readOnly={isReadOnly}
                        className="bg-gray-100 border-none focus-none focus:ring-0 hover:focus:ring-0 "
                      />
                      {errors.DOCUMENT_DESCRIPTION && (
                        <p className="text-red-500 text-sm">
                          {errors.DOCUMENT_DESCRIPTION}
                        </p>
                      )}
                    </div>

                    {/* Related Category */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm mt-1">
                        <Folder className="h-4 w-4 text-blue-900 dark:text-blue-100" />
                        <Label
                          htmlFor="DOC_RELATED_CATEGORY"
                          className="text-blue-900 dark:text-blue-100 font-semibold"
                        >
                          Document Category
                        </Label>
                      </div>
                      <select
                        name="DOC_RELATED_CATEGORY"
                        value={formData.DOC_RELATED_CATEGORY}
                        onChange={handleCategoryChange}
                        disabled={isReadOnly || categoryList.length === 0}
                        className={
                          categoryList.length === 0
                            ? "pointer-events-none border text-red-500 border-red-500 w-full rounded-md p-1 text-sm focus:ring-2 focus:ring-blue-500"
                            : "w-full rounded-md border border-gray-300 p-1 text-sm focus:ring-2 focus:ring-blue-500 bg-gray-100 border-none focus-none focus:ring-0 hover:focus:ring-0 dark:bg-slate-900 dark:border-slate-600"
                        }
                      >
                        <option className="text-red-500" value="" disabled>
                          {categoryList.length === 0 &&
                            `No categories assigned for ${userData.userName}`}
                        </option>
                        <optgroup label="Categories">
                          {categoryList.length === 0 ? (
                            <option disabled>No categories assigned</option>
                          ) : (
                            Array.isArray(categoryList) &&
                            categoryList.map((cat, idx) => (
                              <option
                                key={`${cat.CATEGORY_NAME}-${idx}`}
                                value={cat.CATEGORY_NAME}
                              >
                                {cat.CATEGORY_NAME}
                              </option>
                            ))
                          )}
                        </optgroup>
                      </select>
                      {/* {categoryList.length === 0 && (
                        <p className="text-xs text-red-500 ">
                          (No categories assigned for {userData.userName})
                        </p>
                      )} */}
                      {errors.DOC_RELATED_CATEGORY && (
                        <p className="text-red-500 text-sm">
                          {errors.DOC_RELATED_CATEGORY}
                        </p>
                      )}
                    </div>

                    {/* Related To (READ-ONLY) */}
                    <div className="space-y-2 mt-1">
                      <div className="flex items-center gap-2 text-sm">
                        <Link className="h-4 w-4 text-blue-900 dark:text-blue-100" />
                        <Label
                          htmlFor="DOC_RELATED_TO"
                          className="text-blue-900 dark:text-blue-100 font-semibold"
                        >
                          Related To
                        </Label>
                      </div>
                      <Input
                        name="DOC_RELATED_TO"
                        value={formData.DOC_RELATED_TO}
                        readOnly
                        className="
  bg-gray-100
  border-0
  !border-0
  shadow-none
  !shadow-none
  outline-none
  focus:outline-none
  focus:ring-0
  focus-visible:ring-0
  focus:border-0
  hover:border-0
"
                      />
                      {errors.DOC_RELATED_TO && (
                        <p className="text-red-500 text-sm">
                          {errors.DOC_RELATED_TO}
                        </p>
                      )}
                    </div>

                    {/* Expiry Date */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <CalendarDays className="h-4 w-4 text-blue-900 dark:text-blue-100" />
                        <Label
                          htmlFor="EXPIRY_DATE"
                          className="text-blue-900 dark:text-blue-100 font-semibold"
                        >
                          Expiry Date
                        </Label>
                      </div>
                      <Input
                        type="date"
                        name="EXPIRY_DATE"
                        value={formData.EXPIRY_DATE || ""}
                        onChange={handleChange}
                        readOnly={isReadOnly}
                        className="w-full bg-gray-100 border-none focus-none focus:ring-0 hover:focus:ring-0 "
                      />
                      {!formData.EXPIRY_DATE && !isReadOnly && (
                        <p className="text-xs text-gray-500">
                          Optional: Leave empty if no expiry
                        </p>
                      )}
                    </div>

                    {/* Document Reference For */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <LocateFixed className="h-4 w-4 text-blue-900 dark:text-blue-100" />
                        <Label
                          htmlFor="DOC_REF_VALUE"
                          className="text-blue-900 dark:text-blue-100 font-semibold"
                        >
                          Document Reference For
                        </Label>
                      </div>
                      <Input
                        name="DOC_REF_VALUE"
                        placeholder="ex: emp no, project no etc."
                        value={formData.DOC_REF_VALUE}
                        onChange={handleChange}
                        readOnly={isReadOnly}
                        className="bg-gray-100 border-none focus-none focus:ring-0 hover:focus:ring-0 "
                      />
                      {errors.DOC_REF_VALUE && (
                        <p className="text-red-500 text-sm">
                          {errors.DOC_REF_VALUE}
                        </p>
                      )}
                    </div>

                    {/* Document Tags */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <LocateFixed className="h-4 w-4 text-blue-900 dark:text-blue-100" />
                        <Label
                          htmlFor="DOC_TAGS"
                          className="text-blue-900 dark:text-blue-100 font-semibold"
                        >
                          Document Tags For Filter
                        </Label>
                      </div>
                      <Input
                        name="DOC_TAGS"
                        placeholder="Enter docs ref no"
                        value={formData.DOC_TAGS}
                        onChange={handleChange}
                        readOnly={isReadOnly}
                        className="bg-gray-100 border-none focus-none focus:ring-0 hover:focus:ring-0 "
                      />
                      {errors.DOC_TAGS && (
                        <p className="text-red-500 text-sm">
                          {errors.DOC_TAGS}
                        </p>
                      )}

                      {(docMode === "view" || docMode === "verify") && (
                        <div className="flex items-center gap-2 w-full">
                          {/* <Button
                            variant={"outline"}
                            className="rounded-sm w-full"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            View All Documents{" "}
                            <Badge variant="secondary" className="rounded-full">
                              {existingDocs.length}
                            </Badge>
                          </Button> */}
                          {/* <Button
                            type="button"
                            variant="outline"
                            className="rounded-sm w-full"
                            href="#viewDocs"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (openDocs) {
                                setOpenDocs(false);
                              } else {
                                setOpenDocs(true);
                              }
                            }}
                          >
                            View All Documents{" "}
                            <Badge variant="secondary" className="rounded-full">
                              {existingDocs.length}
                            </Badge>
                          </Button> */}
                          <Button
                            type="button"
                            variant="outline"
                            className="rounded-sm w-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (openDocs) {
                                setOpenDocs(false);
                              } else {
                                setOpenDocs(true);
                              }

                              setTimeout(() => {
                                document
                                  .getElementById("viewDocs")
                                  ?.scrollIntoView({ behavior: "smooth" });
                              }, 100);
                            }}
                          >
                            View Documents{" "}
                            <Badge variant="secondary" className="rounded-full">
                              {existingDocs.length}
                            </Badge>
                          </Button>

                          {/* <Button className="w-full">View All Documents</Button> */}
                        </div>
                      )}
                    </div>

                    {/* Remarks */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <MessageSquare className="h-4 w-4 text-blue-900 dark:text-blue-100" />
                        <Label
                          htmlFor="COMMENTS"
                          className="text-blue-900 dark:text-blue-100 font-semibold"
                        >
                          Remarks
                        </Label>
                      </div>
                      <Textarea
                        name="COMMENTS"
                        value={formData.COMMENTS}
                        onChange={handleChange}
                        readOnly={isReadOnly}
                        className="h-18 line-clamp-3 bg-gray-100 border-none focus-none focus:ring-0 hover:focus:ring-0 "
                      />
                      {errors.COMMENTS && (
                        <p className="text-red-500 text-sm">
                          {errors.COMMENTS}
                        </p>
                      )}
                    </div>

                    {/* Other Details */}
                    <div className="col-span-2 rounded-xl">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ">
                        {/* Uploader */}
                        <DetailItem
                          icon={<UserRound className="h-4 w-4" />}
                          label="Uploader Name"
                          value={
                            formData.REF_SEQ_NO === -1
                              ? userData.userName
                              : selectedDocument.USER_NAME
                          }
                        />

                        {/* Verified By */}
                        <DetailItem
                          icon={<UserRound className="h-4 w-4" />}
                          label="Verified By"
                          value={formData.VERIFIED_BY}
                        />

                        {/* Verified Date */}
                        <DetailItem
                          icon={<Clock3 className="h-4 w-4" />}
                          label="Verified Date"
                          value={convertServiceDate(formData.VERIFIED_DATE)}
                        />

                        {/* Status */}
                        <DetailItem
                          icon={<Loader className="h-4 w-4" />}
                          label="Document Status"
                          value={
                            formData.DOCUMENT_STATUS ? (
                              <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                {formData.DOCUMENT_STATUS}
                              </span>
                            ) : (
                              "-"
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT – DYNAMIC FIELDS */}
                {/* RIGHT – DYNAMIC FIELDS */}
                <div className="col-span-3 lg:col-span-1 h-[calc(100vh-28vh)] overflow-y-auto bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-2 rounded-xl space-y-2">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                    <h2 className="text-sm font-semibold text-blue-900 dark:text-blue-100 tracking-wide">
                      Dynamic Fields
                    </h2>

                    {dynamicFields.length > 0 && (
                      // <Button
                      //   type="button"
                      //   variant="ghost"
                      //   size="sm"
                      //   onClick={(e) => {
                      //     e.stopPropagation();
                      //     setAIGeneratedQuestions((prev) => !prev);
                      //   }}
                      //   className="text-xs h-7 px-3"
                      // >
                      //   {AIGeneratedQuestions ? "Hide" : "Show"} AI Questions
                      // </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          // setAIGeneratedQuestions((prev) => !prev);
                        }}
                        className="text-xs h-7 px-3 hover:scale-105 rounded-full transition-all duration-100 text-white ease-in-out animate-pulse bg-gradient-to-r from-indigo-500 via-indigo-600 to-indigo-700"
                      >
                        Get AI Assistant
                      </Button>
                    )}
                  </div>

                  {/* Loading */}
                  {isLoadingDynamicFields ? (
                    <div className="flex items-center gap-2 text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <p className="text-sm">Loading dynamic fields...</p>
                    </div>
                  ) : dynamicFields.length > 0 ? (
                    dynamicFields.map((field) => (
                      <div
                        key={field.id}
                        className="space-y-1 p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm"
                      >
                        {/* Label */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                            <FileText className="h-4 w-4 text-slate-500" />
                            <Label
                              htmlFor={field.COLUMN_NAME}
                              className="font-medium text-xs"
                            >
                              {field.COLUMN_NAME}
                              {field.REQUIRED && (
                                <span className="text-red-500 ml-1">*</span>
                              )}
                            </Label>
                          </div>
                        </div>

                        {/* AI Question */}
                        {/* {AIGeneratedQuestions && field.COLUMN_LABEL && (
                          <div className="text-xs font-medium bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                            {field.COLUMN_LABEL}
                          </div>
                        )} */}

                        {/* Input Types */}
                        {field.INPUT_TYPE === "textarea" ? (
                          <Textarea
                            name={field.COLUMN_NAME}
                            placeholder={`Enter ${field.COLUMN_LABEL}`}
                            value={formData[field.COLUMN_NAME] ?? ""}
                            onChange={handleChange}
                            readOnly={isReadOnly}
                            required={field.REQUIRED}
                            className="min-h-[80px] text-xs"
                          />
                        ) : field.INPUT_TYPE === "checkbox" ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              name={field.COLUMN_NAME}
                              checked={
                                formData[field.COLUMN_NAME] === "Y" ||
                                formData[field.COLUMN_NAME] === true
                              }
                              onChange={(e) =>
                                handleChange({
                                  target: {
                                    name: field.COLUMN_NAME,
                                    value: e.target.checked ? "Y" : "N",
                                  },
                                })
                              }
                              disabled={isReadOnly}
                              className="h-4 w-4 text-blue-600 rounded"
                            />
                            <span className="text-xs text-slate-600 dark:text-slate-300">
                              Yes / No
                            </span>
                          </div>
                        ) : field.INPUT_TYPE === "list" ? (
                          <select
                            name={field.COLUMN_NAME}
                            value={formData[field.COLUMN_NAME] ?? ""}
                            onChange={handleChange}
                            disabled={isReadOnly}
                            required={field.REQUIRED}
                            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          >
                            <option value="" disabled>
                              Select {field.COLUMN_LABEL}
                            </option>
                            {field.DROPDOWN_OPTIONS.map((opt, i) => (
                              <option
                                key={`${field.COLUMN_NAME}-${i}`}
                                value={opt.value}
                              >
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : field.INPUT_TYPE === "date" ? (
                          <Input
                            type="date"
                            name={field.COLUMN_NAME}
                            value={formData[field.COLUMN_NAME] ?? ""}
                            onChange={handleChange}
                            readOnly={isReadOnly}
                            required={field.REQUIRED}
                            className="text-xs"
                          />
                        ) : (
                          <Input
                            type="text"
                            name={field.COLUMN_NAME}
                            placeholder={`Enter ${field.COLUMN_LABEL}`}
                            value={formData[field.COLUMN_NAME] ?? ""}
                            onChange={handleChange}
                            readOnly={isReadOnly}
                            required={field.REQUIRED}
                            className="text-xs"
                          />
                        )}

                        {/* Error */}
                        {errors[field.COLUMN_NAME] && (
                          <p className="text-red-500 text-xs">
                            {errors[field.COLUMN_NAME]}
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-slate-500 text-center py-6">
                      No dynamic fields available <br />
                      <span className="text-xs">
                        (category: {formData.DOC_RELATED_CATEGORY || "none"})
                      </span>
                    </div>
                  )}

                  {/* Verify / Reject Buttons */}
                  {docMode === "verify" && (
                    <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                      {/* <Button
                        type="button"
                        onClick={handleVerifyApprove}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white hover:bg-green-700"
                      >
                        <CircleCheckBig size={16} />
                        Verify & Approve
                      </Button>

                      <Button
                        type="button"
                        onClick={handleReject}
                        variant="outline"
                        className="flex-1 flex items-center justify-center gap-2 border-red-600 text-red-600 hover:bg-red-50"
                      >
                        <X size={16} />
                        Reject
                      </Button> */}
                      <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleViewDocs(doc);
                        }}
                      >
                        Preview
                      </Button>

                      <Button
                        size="sm"
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleViewDocs(doc);
                        }}
                      >
                        Download
                      </Button>
                    </div>
                  )}
                </div>

                {/* EXISTING DOCS (view/verify)
                {(docMode === "view" || docMode === "verify") && (
                  <>
                    {isLoadingDocs ? (
                      <div className="col-span-3">
                        <p className="text-sm">Loading documents...</p>
                      </div>
                    ) : existingDocs.length > 0 ? (
                      <div className="col-span-3">
                        <Separator className="my-4" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          {existingDocs.map((doc) => {
                            const docExtension =
                              doc.DOC_EXT ||
                              doc.DOC_NAME?.split(".").pop() ||
                              "";
                            return (
                              <div
                                key={`${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`}
                                className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-start gap-2 min-w-0">
                                    <img
                                      src={getFileIcon(docExtension)}
                                      alt={doc.DOC_NAME}
                                      className="w-8 h-8 flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <h5 className="text-sm font-medium truncate">
                                        {doc.DOC_NAME.length > 24
                                          ? `${doc.DOC_NAME.substring(0, 23)}...`
                                          : doc.DOC_NAME}
                                      </h5>
                                      <div className="text-xs text-gray-400">
                                        Type: {docExtension}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Button
                                      variant="outline"
                                      onClick={() => handlePreview(doc)}
                                      type="button"
                                    >
                                      Preview
                                    </Button>
                                    <Button
                                      onClick={() => handleViewDocs(doc)}
                                      type="button"
                                    >
                                      Download
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="col-span-3 text-center text-gray-500">
                        <Separator />
                        <p>No documents found for this reference.</p>
                      </div>
                    )}
                  </>
                )} */}

                {/* EXISTING DOCS (view/verify) */}
                {(docMode === "view" || docMode === "verify") && openDocs && (
                  <>
                    {isLoadingDocs ? (
                      <div className="col-span-3 flex items-center gap-2 text-slate-500">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <p className="text-sm">Loading documents...</p>
                      </div>
                    ) : existingDocs.length > 0 ? (
                      <div className="col-span-3">
                        <Separator className="my-4" />

                        {/* Section Header */}
                        <div className="flex  items-center justify-between mb-4">
                          <h3
                            id="viewDocs"
                            name="viewDocs"
                            className="text-sm font-semibold text-slate-700 dark:text-slate-300"
                          >
                            Attached Documents
                          </h3>

                          <Badge
                            variant="secondary"
                            className="rounded-full px-3 py-1"
                          >
                            {existingDocs.length} Files
                          </Badge>
                        </div>

                        {/* Document Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {existingDocs.map((doc) => {
                            const docExtension =
                              doc.DOC_EXT ||
                              doc.DOC_NAME?.split(".").pop() ||
                              "";

                            return (
                              <div
                                key={`${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`}
                                className="
                  group
                  relative
                  bg-white dark:bg-slate-900
                  border border-slate-200 dark:border-slate-700
                  rounded-xl
                  p-4
                  shadow-sm
                  hover:shadow-md
                  hover:border-blue-400
                  transition-all
                  duration-200
                "
                              >
                                {/* File Info */}
                                <div className="flex items-start gap-3">
                                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                                    <img
                                      src={getFileIcon(docExtension)}
                                      alt={doc.DOC_NAME}
                                      className="w-8 h-8"
                                    />
                                  </div>

                                  <div className="flex-1 min-w-0">
                                    <h5 className="text-sm font-semibold truncate text-slate-700 dark:text-slate-200">
                                      {doc.DOC_NAME}
                                    </h5>

                                    <div className="flex items-center gap-2 mt-1">
                                      <Badge
                                        variant="outline"
                                        className="text-xs uppercase"
                                      >
                                        {docExtension}
                                      </Badge>

                                      <span className="text-xs text-slate-400">
                                        #{doc.SERIAL_NO}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* Divider */}
                                <div className="my-3 border-t border-slate-200 dark:border-slate-700" />

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault(); // Prevent form submission
                                      e.stopPropagation(); // Stop event bubbling
                                      handleViewDocs(doc); // Call preview
                                    }}
                                    className="flex-1 cursor-pointer"
                                  >
                                    Preview
                                  </Button>

                                  <Button
                                    size="sm"
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault(); // Prevent form submission
                                      e.stopPropagation(); // Stop event bubbling
                                      handleViewDocs(doc); // Call preview
                                    }}
                                    className="flex-1 cursor-pointer bg-blue-600 hover:bg-blue-700 text-white"
                                  >
                                    Download
                                  </Button>
                                </div>

                                {/* Hover Glow Effect */}
                                <div
                                  className="
                   absolute inset-0 rounded-xl 
    bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 
    opacity-0 group-hover:opacity-100 
    transition-opacity duration-300
    pointer-events-none
                "
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="col-span-3 text-center text-slate-500">
                        <Separator />
                        <div className="py-8 flex flex-col items-center gap-2">
                          <FileQuestion className="h-8 w-8 text-slate-400" />
                          <p className="text-sm font-medium">
                            No documents found for this reference
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* PREVIEW MODAL */}
                {/* {currentPreviewUrl && (
                  <div className="col-span-3 mt-4">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-lg font-semibold">Preview</h3>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setCurrentPreviewUrl(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                   
                  </div>
                )} */}
              </div>

              {/* <DocumentPreview
                      previewUrl={currentPreviewUrl}
                      className="h-96"
                    /> */}

              {/* SUBMIT BUTTON */}
              {/* {!docMode && (
                <div className=" flex justify-end mt-1">
                  <Button type="submit" disabled={isSubmitting}>
                    {formData.REF_SEQ_NO === -1
                      ? "Create Document"
                      : "Save Changes"}
                    {isSubmitting && (
                      <div className="ml-2 animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    )}
                  </Button>
                </div>
              )} */}
              {!docMode && (
                <div className="flex justify-end  border-slate-200 dark:border-slate-800">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="
        relative
        min-w-[170px]
        h-8
        rounded-full
        px-6
        text-sm
        font-medium
        hover:scale-105
        bg-gradient-to-r from-blue-600 to-indigo-600
        hover:from-blue-700 hover:to-indigo-700
        text-white
        shadow-md
        transition-all
        duration-200
        disabled:opacity-70
        disabled:cursor-not-allowed
        flex
        items-center
        justify-center
        gap-2
        mt-1
      "
                  >
                    {isSubmitting && (
                      <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    )}

                    {formData.REF_SEQ_NO === -1
                      ? "Create Document"
                      : "Save Changes"}
                  </Button>
                </div>
              )}
            </form>
          </div>
        </div>
      </dialog>

      {/* REJECT MODAL */}
      {showRejectModal && (
        <RejectModal
          rejectModalRef={rejectModalRef}
          selectedDocument={selectedDocument}
          onClose={() => setShowRejectModal(false)}
        />
      )}
    </>
  );
};

export default DocumentFormModal;
