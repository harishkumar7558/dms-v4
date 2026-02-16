// // import { callSoapService } from "@/api/callSoapService";
// // import { useAuth } from "@/contexts/AuthContext";
// // import { getFileIcon } from "@/utils/getFileIcon";
// // import axios from "axios";
// // import {
// //   ChevronDown,
// //   ChevronLeft,
// //   ChevronRight,
// //   Download,
// //   File,
// //   FileText,
// //   Folder,
// //   FolderOpen,
// //   Search,
// //   ShieldCheck,
// //   X,
// // } from "lucide-react";
// // import { useCallback, useEffect, useMemo, useState } from "react";
// // import { useLocation } from "react-router-dom";
// // import UserPermissionsDialog from "./dialog/UserPermissionDialog";
// // import { Badge } from "./ui/badge";
// // import { Button } from "./ui/button";
// // import { Input } from "./ui/input";
// // import {
// //   Select,
// //   SelectContent,
// //   SelectItem,
// //   SelectTrigger,
// //   SelectValue,
// // } from "./ui/select";

// // const TreeView = () => {
// //   const [expanded, setExpanded] = useState(new Set());
// //   const [modules, setModules] = useState([]);
// //   const [filteredModules, setFilteredModules] = useState([]);
// //   const [documents, setDocuments] = useState([]);
// //   const [selectedCategory, setSelectedCategory] = useState(null);
// //   const [selectedCategoryDocuments, setSelectedCategoryDocuments] = useState(
// //     [],
// //   );
// //   const [selectedDocument, setSelectedDocument] = useState(null);
// //   const [documentDetails, setDocumentDetails] = useState(null);
// //   const [loadingDocumentDetails, setLoadingDocumentDetails] = useState(false);
// //   const [fileLoadingStates, setFileLoadingStates] = useState({});
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState(null);
// //   const [searchTerm, setSearchTerm] = useState("");
// //   const [selectedModule, setSelectedModule] = useState("all");
// //   const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
// //   const [selectedDocumentForPermissions, setSelectedDocumentForPermissions] =
// //     useState(null);
// //   const location = useLocation();
// //   const { userData } = useAuth();
// //   const API_URI = import.meta.env.VITE_AI_END_POINT;
// //   useEffect(() => {
// //     fetchCategoryData();
// //   }, []);

// //   useEffect(() => {
// //     fetchAllDocuments();
// //   }, [userData]);

// //   useEffect(() => {
// //     filterData();
// //   }, [modules, searchTerm, selectedModule, documents]);

// //   useEffect(() => {
// //     setSearchTerm(
// //       location.state?.category ||
// //         location.state?.verified ||
// //         location.state?.assigned ||
// //         location.state?.inProgress ||
// //         location.state?.completed ||
// //         "",
// //     );
// //   }, [location.state]);

// //   useEffect(() => {
// //     if (selectedCategory) {
// //       const categoryDocs = getDocumentsForCategory(
// //         selectedCategory.originalData?.CATEGORY_NAME,
// //       );
// //       setSelectedCategoryDocuments(categoryDocs);
// //     }
// //   }, [selectedCategory, documents]);

// //   const fetchCategoryData = async () => {
// //     try {
// //       const payload = {
// //         DataModelName: "SYNM_DMS_DOC_CATEGORIES",
// //         WhereCondition: "",
// //         Orderby: "",
// //       };

// //       const response = await callSoapService(
// //         userData.clientURL,
// //         "DataModel_GetData",
// //         payload,
// //       );

// //       //console.log("Category API Response:", response);

// //       let categories = [];
// //       if (Array.isArray(response)) {
// //         categories = response;
// //       } else if (response && response.data && Array.isArray(response.data)) {
// //         categories = response.data;
// //       } else if (
// //         response &&
// //         response.result &&
// //         Array.isArray(response.result)
// //       ) {
// //         categories = response.result;
// //       } else if (response && typeof response === "object") {
// //         const possibleArrays = Object.values(response).filter((val) =>
// //           Array.isArray(val),
// //         );
// //         if (possibleArrays.length > 0) {
// //           categories = possibleArrays[0];
// //         }
// //       }

// //       if (!Array.isArray(categories) || categories.length === 0) {
// //         console.warn("No valid category data found in response:", response);
// //         setModules([]);
// //         return;
// //       }

// //       const moduleMap = {};
// //       const categoryCountMap = {};

// //       categories.forEach((category) => {
// //         const moduleName = category.MODULE_NAME || "Other Modules";
// //         const categoryName = category.CATEGORY_NAME;

// //         if (!categoryCountMap[categoryName]) {
// //           categoryCountMap[categoryName] = 0;
// //         }
// //         categoryCountMap[categoryName]++;

// //         if (!moduleMap[moduleName]) {
// //           moduleMap[moduleName] = {
// //             id: `module_${moduleName}`,
// //             name: moduleName,
// //             type: "folder",
// //             children: [],
// //             count: 0,
// //           };
// //         }

// //         const existingCategory = moduleMap[moduleName].children.find(
// //           (child) => child.originalData?.CATEGORY_NAME === categoryName,
// //         );

// //         if (!existingCategory) {
// //           moduleMap[moduleName].children.push({
// //             id: `category_${categoryName}_${moduleName}`,
// //             name: category.DISPLAY_NAME || categoryName,
// //             type: "folder",
// //             originalData: category,
// //             count: 0,
// //             children: [],
// //           });
// //           moduleMap[moduleName].count++;
// //         }
// //       });

// //       setModules(Object.values(moduleMap));
// //     } catch (error) {
// //       setError(error?.message || "Failed to fetch category data");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const fetchAllDocuments = useCallback(async () => {
// //     if (!userData || !userData.clientURL) {
// //       console.warn("User data not available yet.");
// //       return;
// //     }

// //     try {
// //       setError(null);

// //       const payload = {
// //         WhereCondition: "",
// //         Orderby: "REF_SEQ_NO DESC",
// //         IncludeEmpImage: false,
// //       };

// //       const response = await callSoapService(
// //         userData.clientURL,
// //         "DMS_GetDocMaster_List",
// //         payload,
// //       );

// //       //console.log("Documents Response:", response);

// //       let documentsData = [];
// //       if (Array.isArray(response)) {
// //         documentsData = response;
// //       } else if (response && response.data && Array.isArray(response.data)) {
// //         documentsData = response.data;
// //       } else if (
// //         response &&
// //         response.result &&
// //         Array.isArray(response.result)
// //       ) {
// //         documentsData = response.result;
// //       } else if (response && typeof response === "object") {
// //         const possibleArrays = Object.values(response).filter((val) =>
// //           Array.isArray(val),
// //         );
// //         if (possibleArrays.length > 0) {
// //           documentsData = possibleArrays[0];
// //         }
// //       }

// //       if (!Array.isArray(documentsData)) {
// //         console.warn("No valid documents data found in response:", response);
// //         setDocuments([]);
// //         return;
// //       }

// //       setDocuments(documentsData);
// //       //console.log("Fetched documents:", documentsData.length);
// //     } catch (err) {
// //       console.error("Error fetching documents:", err);
// //       setError(err.message || "Error fetching documents.");
// //     }
// //   }, [userData]);

// //   const fetchDocumentDetails = async (refSeqNo) => {
// //     if (!userData || !userData.clientURL) {
// //       console.warn("User data not available yet.");
// //       return;
// //     }

// //     try {
// //       setLoadingDocumentDetails(true);
// //       setError(null);

// //       const payload = {
// //         DataModelName: "synmview_dms_details_all",
// //         WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
// //         Orderby: "",
// //       };

// //       const response = await callSoapService(
// //         userData.clientURL,
// //         "DataModel_GetData",
// //         payload,
// //       );

// //       console.log("Document Details Response:", response);

// //       let detailsData = [];
// //       if (Array.isArray(response)) {
// //         detailsData = response;
// //       } else if (response && response.data && Array.isArray(response.data)) {
// //         detailsData = response.data;
// //       } else if (
// //         response &&
// //         response.result &&
// //         Array.isArray(response.result)
// //       ) {
// //         detailsData = response.result;
// //       } else if (response && typeof response === "object") {
// //         const possibleArrays = Object.values(response).filter((val) =>
// //           Array.isArray(val),
// //         );
// //         if (possibleArrays.length > 0) {
// //           detailsData = possibleArrays[0];
// //         }
// //       }

// //       if (Array.isArray(detailsData) && detailsData.length > 0) {
// //         // Set all documents instead of just the first one
// //         setDocumentDetails(detailsData);
// //         console.log("Document details fetched:", detailsData);
// //       } else {
// //         console.warn("No document details found for REF_SEQ_NO:", refSeqNo);
// //         setDocumentDetails(null);
// //       }
// //     } catch (err) {
// //       console.error("Error fetching document details:", err);
// //       setError(err.message || "Error fetching document details.");
// //       setDocumentDetails(null);
// //     } finally {
// //       setLoadingDocumentDetails(false);
// //     }
// //   };

// //   const getDocumentsForCategory = useCallback(
// //     (categoryName) => {
// //       return documents.filter(
// //         (doc) => doc.DOC_RELATED_CATEGORY === categoryName,
// //       );
// //     },
// //     [documents],
// //   );

// //   const buildModulesWithDocuments = useMemo(() => {
// //     return modules.map((module) => {
// //       // Calculate total documents for all categories in this module
// //       const totalDocuments = module.children.reduce((sum, category) => {
// //         const categoryDocs = getDocumentsForCategory(
// //           category.originalData?.CATEGORY_NAME || "",
// //         );
// //         return sum + categoryDocs.length;
// //       }, 0);

// //       return {
// //         ...module,
// //         count: totalDocuments, // Set module count to total documents of all its categories
// //         children: module.children.map((category) => {
// //           const categoryDocs = getDocumentsForCategory(
// //             category.originalData?.CATEGORY_NAME || "",
// //           );
// //           return {
// //             ...category,
// //             count: categoryDocs.length, // Keep category count as is
// //           };
// //         }),
// //       };
// //     });
// //   }, [modules, documents, getDocumentsForCategory]);

// //   const filterData = () => {
// //     let filtered = [...buildModulesWithDocuments];

// //     if (selectedModule !== "all") {
// //       filtered = filtered.filter((module) => module.name === selectedModule);
// //     }

// //     if (searchTerm.trim()) {
// //       const searchLower = searchTerm.toLowerCase();
// //       filtered = filtered
// //         .map((module) => {
// //           const filteredChildren = module.children.filter((category) => {
// //             const categoryMatches =
// //               category.name.toLowerCase().includes(searchLower) ||
// //               category.originalData?.CATEGORY_NAME?.toLowerCase().includes(
// //                 searchLower,
// //               );

// //             const documentsMatch = getDocumentsForCategory(
// //               category.originalData?.CATEGORY_NAME,
// //             ).some(
// //               (doc) =>
// //                 doc.DOCUMENT_NO?.toLowerCase().includes(searchLower) ||
// //                 doc.DOCUMENT_DESCRIPTION?.toLowerCase().includes(searchLower),
// //             );

// //             return categoryMatches || documentsMatch;
// //           });

// //           return {
// //             ...module,
// //             children: filteredChildren,
// //           };
// //         })
// //         .filter((module) => module.children.length > 0);
// //     }

// //     setFilteredModules(filtered);
// //   };

// //   // Updated toggle function for accordion behavior
// //   const toggle = (id) => {
// //     const newExpanded = new Set();

// //     if (!expanded.has(id)) {
// //       newExpanded.add(id);
// //     }

// //     setExpanded(newExpanded);

// //     // Close selected category when switching modules
// //     setSelectedCategory(null);
// //     setSelectedCategoryDocuments([]);
// //     setSelectedDocument(null);
// //     setDocumentDetails(null);
// //   };

// //   const clearSearch = () => {
// //     setSearchTerm("");
// //   };

// //   const getTotalCounts = () => {
// //     const totalModules = buildModulesWithDocuments.length;
// //     const totalCategories = buildModulesWithDocuments.reduce(
// //       (sum, module) => sum + module.children.length,
// //       0,
// //     );
// //     const totalDocuments = documents.length;
// //     return { totalModules, totalCategories, totalDocuments };
// //   };

// //   const getUniqueModules = () => {
// //     return [...new Set(buildModulesWithDocuments.map((module) => module.name))];
// //   };

// //   const handleCategoryClick = (category) => {
// //     console.log("Category clicked:", category);
// //     setSelectedCategory(category);
// //     setSelectedDocument(null);
// //     setDocumentDetails(null);
// //   };

// //   const handleDocumentClick = async (document) => {
// //     if (!permissionsDialogOpen) {
// //       console.log("Document clicked:", document);
// //       setSelectedDocument(document);

// //       if (document.REF_SEQ_NO) {
// //         await fetchDocumentDetails(document.REF_SEQ_NO);
// //       }
// //     }
// //   };

// //   const handleBackToCategory = () => {
// //     setSelectedDocument(null);
// //     setDocumentDetails(null);
// //   };

// //   const handleViewDocs = async (selectedDocs) => {
// //     debugger;
// //     const fileKey = `${selectedDocs.REF_SEQ_NO}-${selectedDocs.SERIAL_NO}`;
// //     setFileLoadingStates((prev) => ({
// //       ...prev,
// //       [fileKey]: "view",
// //     }));

// //     try {
// //       const response = await axios.get(`${API_URI}/api/v1/s3_ref/documents`, {
// //         params: {
// //           REF_SEQ_NO: selectedDocs.REF_SEQ_NO,
// //         },
// //         headers: {
// //           "user-id": userData.userEmail,
// //           "ngrok-skip-browser-warning": "true",
// //         },
// //       });

// //       console.log(response.data);
// //       let filenames = [];
// //       response.data.forEach((item) => {
// //         filenames.push(item.file_name);
// //       });

// //       const filterfileName = filenames.filter(
// //         (item) => item == selectedDocs.DOC_NAME,
// //       );

// //       const filterfile = response.data.filter(
// //         (item) => item.file_name == filterfileName[0],
// //       );

// //       console.log("filterfile handleDelete", filterfile[0].document_id);

// //       const document_id = filterfile[0].document_id;

// //       const res = await axios.get(
// //         `${API_URI}/api/v1/s3_ref/download/${document_id}`,
// //         {
// //           params: {
// //             REF_SEQ_NO: selectedDocs.REF_SEQ_NO,
// //           },
// //           headers: {
// //             "user-id": userData.userEmail,
// //             "ngrok-skip-browser-warning": "true",
// //           },
// //         },
// //       );

// //       const downloadUrl = res.data.download_url;
// //       window.open(downloadUrl, "_self");
// //     } catch (err) {
// //       console.error("Error downloading document:", err);
// //       alert("Failed to download the document. Please try again.");
// //     } finally {
// //       setFileLoadingStates((prev) => {
// //         const newState = { ...prev };
// //         delete newState[fileKey];
// //         return newState;
// //       });
// //     }
// //   };

// //   const renderItem = (item, level = 0) => {
// //     const isExpanded = expanded.has(item.id);
// //     const hasChildren = item.children?.length > 0;
// //     const isCategory = item.type === "folder" && level === 1;
// //     const showBadge =
// //       (level === 0 && item.count > 0) || (isCategory && item.count > 0);

// //     return (
// //       <div key={item.id} className="select-none">
// //         <div
// //           className={`flex items-center py-2 px-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors ${
// //             selectedCategory?.id === item.id
// //               ? "bg-blue-100 dark:bg-blue-900 border border-blue-300 dark:border-blue-600"
// //               : ""
// //           }`}
// //           style={{ paddingLeft: `${level * 20 + 8}px` }}
// //           onClick={() => {
// //             if (isCategory) {
// //               handleCategoryClick(item);
// //             } else if (hasChildren) {
// //               toggle(item.id);
// //             }
// //           }}
// //         >
// //           {hasChildren && !isCategory && (
// //             <div className="w-6 h-6 mr-1 flex items-center justify-center">
// //               {isExpanded ? (
// //                 <ChevronDown className="w-4 h-4" />
// //               ) : (
// //                 <ChevronRight className="w-4 h-4" />
// //               )}
// //             </div>
// //           )}

// //           <div className="mr-2 flex items-center">
// //             {item.type === "file" ? (
// //               <File className="w-4 h-4 text-green-500" />
// //             ) : isExpanded ? (
// //               <FolderOpen className="w-4 h-4 text-blue-500" />
// //             ) : (
// //               <Folder className="w-4 h-4 text-blue-500" />
// //             )}
// //           </div>

// //           <span className="text-sm truncate flex-1 font-medium">
// //             {item.name}
// //           </span>

// //           {showBadge && (
// //             <Badge variant="secondary" className="ml-2">
// //               {item.count || (hasChildren ? item.children.length : 0)}
// //             </Badge>
// //           )}
// //         </div>

// //         {hasChildren && isExpanded && !isCategory && (
// //           <div>
// //             {item.children.map((child) => renderItem(child, level + 1))}
// //           </div>
// //         )}
// //       </div>
// //     );
// //   };

// //   const renderDocumentCard = (document, index) => (
// //     <div
// //       key={`${document.DOCUMENT_NO}_${index}`}
// //       className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-2 hover:shadow-md transition-shadow cursor-pointer"
// //       onClick={() => handleDocumentClick(document)}
// //     >
// //       <div className="flex items-start justify-between mb-3">
// //         {/* Left Section */}
// //         <div className="flex items-center">
// //           <FileText className="w-5 h-5 text-blue-600 mr-2" />
// //           <div>
// //             <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">
// //               {document.DOCUMENT_NO}
// //             </h3>
// //             <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
// //               {document.DOCUMENT_DESCRIPTION || "No Description"}
// //             </p>
// //           </div>
// //         </div>

// //         {/* Right Section - Icon Button */}
// //         <div
// //           onClick={(e) => {
// //             e.stopPropagation();
// //             setSelectedDocumentForPermissions(document);
// //             setPermissionsDialogOpen(true);
// //           }}
// //           className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
// //           title="Set Permissions"
// //         >
// //           <ShieldCheck className="w-5 h-5 text-gray-400 hover:text-blue-500" />
// //         </div>
// //       </div>
// //     </div>
// //   );

// //   const renderDocumentDetails = () => {
// //     if (loadingDocumentDetails) {
// //       return (
// //         <div className="flex items-center justify-center h-full">
// //           <div className="text-center">
// //             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
// //             <p className="text-gray-500">Loading document details...</p>
// //           </div>
// //         </div>
// //       );
// //     }

// //     if (!documentDetails || documentDetails.length === 0) {
// //       return (
// //         <div className="flex items-center justify-center h-full">
// //           <div className="text-center">
// //             <FileText className="w-20 h-20 text-gray-300 mx-auto mb-4" />
// //             <h2 className="text-lg font-semibold text-gray-500 mb-2">
// //               No Details Found
// //             </h2>
// //             <p className="text-sm text-gray-400">
// //               Unable to load document details
// //             </p>
// //           </div>
// //         </div>
// //       );
// //     }

// //     return (
// //       <div className="flex flex-wrap gap-2 mt-4">
// //         {documentDetails.map((doc, index) => {
// //           const fileKey = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
// //           const isLoading = fileLoadingStates[fileKey] === "view";
// //           const docExtension =
// //             doc.DOC_EXT || doc.DOC_NAME?.split(".").pop() || "";

// //           return (
// //             <div key={`${doc.REF_SEQ_NO}-${index}`} className="w-72">
// //               <div className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
// //                 <div className="card-body p-4">
// //                   <div className="flex justify-between items-start gap-3">
// //                     <div className="flex items-start gap-3 flex-1 min-w-0">
// //                       <div className="p-2 bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 rounded-lg">
// //                         <img
// //                           src={getFileIcon(docExtension)}
// //                           alt="Document"
// //                           className="w-6 h-6"
// //                         />
// //                       </div>
// //                       <div className="min-w-0 flex-1 overflow-hidden">
// //                         <h5 className="text-sm font-semibold truncate text-gray-800 dark:text-gray-300">
// //                           {doc.DOC_NAME && doc.DOC_NAME.length > 24
// //                             ? doc.DOC_NAME.slice(0, 24) + "..."
// //                             : doc.DOC_NAME}
// //                         </h5>
// //                       </div>
// //                     </div>
// //                     <div className="flex gap-1 items-center">
// //                       <button
// //                         onClick={() => handleViewDocs(doc)}
// //                         title="View"
// //                         disabled={isLoading}
// //                         className="p-1.5 rounded-full text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700 dark:hover:text-blue-400"
// //                       >
// //                         {isLoading ? (
// //                           <svg
// //                             className="animate-spin h-4 w-4"
// //                             xmlns="http://www.w3.org/2000/svg"
// //                             fill="none"
// //                             viewBox="0 0 24 24"
// //                           >
// //                             <circle
// //                               className="opacity-25"
// //                               cx="12"
// //                               cy="12"
// //                               r="10"
// //                               stroke="currentColor"
// //                               strokeWidth="4"
// //                             ></circle>
// //                             <path
// //                               className="opacity-75"
// //                               fill="currentColor"
// //                               d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
// //                             ></path>
// //                           </svg>
// //                         ) : (
// //                           <Download className="h-4 w-4" />
// //                         )}
// //                       </button>
// //                     </div>
// //                   </div>
// //                 </div>
// //               </div>
// //             </div>
// //           );
// //         })}
// //       </div>
// //     );
// //   };

// //   if (loading) {
// //     return (
// //       <div className="p-2 text-center text-gray-500">
// //         Loading document categories...
// //       </div>
// //     );
// //   }

// //   if (error) {
// //     return <div className="p-2 text-center text-red-500">Error: {error}</div>;
// //   }

// //   const { totalModules, totalCategories, totalDocuments } = getTotalCounts();
// //   const uniqueModules = getUniqueModules();

// //   return (
// //     <div className="w-full h-screen flex flex-col">
// //       <div className="p-2 border-b border-gray-200 dark:border-gray-600 flex-shrink-0">
// //         <div className="flex items-center justify-between mb-2 flex-col sm:flex-row gap-4">
// //           <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
// //             <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
// //               <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
// //                 Modules: <Badge variant="outline">{totalModules}</Badge>
// //               </span>
// //               <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
// //                 Categories: <Badge variant="outline">{totalCategories}</Badge>
// //               </span>
// //               <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
// //                 Documents: <Badge variant="outline">{totalDocuments}</Badge>
// //               </span>
// //             </div>
// //           </div>

// //           <div className="flex items-center gap-2 sm:gap-4 flex-wrap sm:mt-0">
// //             <div className="relative flex-1 sm:flex-none">
// //               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
// //               <Input
// //                 type="text"
// //                 placeholder="Search Categories..."
// //                 value={searchTerm}
// //                 onChange={(e) => setSearchTerm(e.target.value)}
// //                 className="w-full sm:w-48 pl-10 pr-10 border-gray-600 dark:border-gray-400"
// //               />
// //               {searchTerm && (
// //                 <Button
// //                   onClick={clearSearch}
// //                   className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 p-0"
// //                   variant="ghost"
// //                 >
// //                   <X className="w-4 h-4" />
// //                 </Button>
// //               )}
// //             </div>

// //             <Select value={selectedModule} onValueChange={setSelectedModule}>
// //               <SelectTrigger className="w-full sm:w-48 border-gray-600 dark:border-gray-400">
// //                 <SelectValue placeholder="All Modules" />
// //               </SelectTrigger>
// //               <SelectContent>
// //                 <SelectItem value="all">
// //                   All Modules ({totalModules})
// //                 </SelectItem>
// //                 {uniqueModules.map((moduleName) => {
// //                   const moduleData = buildModulesWithDocuments.find(
// //                     (m) => m.name === moduleName,
// //                   );
// //                   return (
// //                     <SelectItem key={moduleName} value={moduleName}>
// //                       {moduleName} ({moduleData?.count || 0})
// //                     </SelectItem>
// //                   );
// //                 })}
// //               </SelectContent>
// //             </Select>
// //           </div>
// //         </div>
// //       </div>

// //       <div className="flex flex-1 overflow-hidden flex-col md:flex-row h-[88vh]">
// //         <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-600 overflow-y-auto p-2 h-[44vh] md:h-full">
// //           <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
// //             Categories
// //           </h2>
// //           {filteredModules.length === 0 ? (
// //             <div className="p-2 text-center text-gray-500">
// //               {searchTerm || selectedModule !== "all"
// //                 ? "No matching categories found"
// //                 : "No modules found"}
// //             </div>
// //           ) : (
// //             <div className="space-y-1">
// //               {filteredModules.map((module) => renderItem(module))}
// //             </div>
// //           )}
// //         </div>

// //         <div className="flex-1 overflow-y-auto p-2 h-[44vh] md:h-full">
// //           {selectedDocument ? (
// //             <div>
// //               <div className="mb-6 flex items-center">
// //                 <Button
// //                   onClick={handleBackToCategory}
// //                   variant="ghost"
// //                   size="sm"
// //                   className="mr-4"
// //                 >
// //                   <ChevronLeft className="w-4 h-4 mr-2" />
// //                 </Button>
// //                 <div>
// //                   <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
// //                     {selectedDocument.DOCUMENT_NO}
// //                   </h2>
// //                   <p className="text-sm text-gray-500 dark:text-gray-400">
// //                     REF_SEQ_NO: {selectedDocument.REF_SEQ_NO}
// //                   </p>
// //                 </div>
// //               </div>
// //               {renderDocumentDetails()}
// //             </div>
// //           ) : selectedCategory ? (
// //             <div>
// //               <div className="mb-6">
// //                 <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
// //                   {selectedCategory.name}
// //                 </h2>
// //                 <p className="text-sm text-gray-500 dark:text-gray-400">
// //                   Click on a document to view its details
// //                 </p>
// //               </div>

// //               {selectedCategoryDocuments.length === 0 ? (
// //                 <div className="text-center py-12">
// //                   <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
// //                   <p className="text-lg text-gray-500">
// //                     No documents found in this category
// //                   </p>
// //                 </div>
// //               ) : (
// //                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
// //                   {selectedCategoryDocuments.map((document, index) =>
// //                     renderDocumentCard(document, index),
// //                   )}
// //                 </div>
// //               )}
// //             </div>
// //           ) : (
// //             <div className="flex items-center justify-center h-full">
// //               <div className="text-center">
// //                 <Folder className="w-20 h-20 text-gray-300 mx-auto mb-4" />
// //                 <h2 className="text-lg font-semibold text-gray-500 mb-2">
// //                   Select a Category
// //                 </h2>
// //                 <p className="text-sm text-gray-400">
// //                   Choose a category from the left panel to view its documents
// //                 </p>
// //               </div>
// //             </div>
// //           )}
// //         </div>
// //       </div>

// //       {permissionsDialogOpen && (
// //         <UserPermissionsDialog
// //           isOpen={permissionsDialogOpen}
// //           onClose={() => {
// //             setPermissionsDialogOpen(false);
// //             setSelectedDocumentForPermissions(null);
// //           }}
// //           document={selectedDocumentForPermissions}
// //         />
// //       )}
// //     </div>
// //   );
// // };

// // export default TreeView;
// import { callSoapService } from "@/api/callSoapService";
// import { useAuth } from "@/contexts/AuthContext";
// import { getFileIcon } from "@/utils/getFileIcon";
// import axios from "axios";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   ChevronDown,
//   ChevronLeft,
//   ChevronRight,
//   Download,
//   FileText,
//   Folder,
//   FolderOpen,
//   Search,
//   ShieldCheck,
//   X,
//   LayoutGrid,
//   Layers,
//   FileStack,
//   ArrowLeft,
// } from "lucide-react";
// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useLocation } from "react-router-dom";
// import UserPermissionsDialog from "./dialog/UserPermissionDialog";
// import { Badge } from "./ui/badge";
// import { Button } from "./ui/button";
// import { Input } from "./ui/input";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "./ui/select";
// import { Separator } from "./ui/separator";
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from "./ui/tooltip";
// import { removeTimeFromDate } from "@/utils/dateUtils";

// const TreeView = () => {
//   const [expanded, setExpanded] = useState(new Set());
//   const [modules, setModules] = useState([]);
//   const [filteredModules, setFilteredModules] = useState([]);
//   const [documents, setDocuments] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [selectedCategoryDocuments, setSelectedCategoryDocuments] = useState(
//     [],
//   );
//   console.log("selectedCategoryDocuments", selectedCategoryDocuments);
//   const [selectedDocument, setSelectedDocument] = useState(null);
//   const [documentDetails, setDocumentDetails] = useState(null);
//   const [loadingDocumentDetails, setLoadingDocumentDetails] = useState(false);
//   const [fileLoadingStates, setFileLoadingStates] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedModule, setSelectedModule] = useState("all");
//   const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
//   const [selectedDocumentForPermissions, setSelectedDocumentForPermissions] =
//     useState(null);

//   const location = useLocation();
//   const { userData } = useAuth();
//   const API_URI = import.meta.env.VITE_AI_END_POINT;

//   useEffect(() => {
//     fetchCategoryData();
//   }, []);
//   useEffect(() => {
//     fetchAllDocuments();
//   }, [userData]);
//   useEffect(() => {
//     filterData();
//   }, [modules, searchTerm, selectedModule, documents]);

//   // Sync search from navigation state
//   useEffect(() => {
//     const state = location.state || {};
//     setSearchTerm(
//       state.category ||
//         state.verified ||
//         state.assigned ||
//         state.inProgress ||
//         state.completed ||
//         "",
//     );
//   }, [location.state]);

//   useEffect(() => {
//     if (selectedCategory) {
//       const categoryDocs = getDocumentsForCategory(
//         selectedCategory.originalData?.CATEGORY_NAME,
//       );
//       setSelectedCategoryDocuments(categoryDocs);
//     }
//   }, [selectedCategory, documents]);

//   const fetchCategoryData = async () => {
//     try {
//       const payload = {
//         DataModelName: "SYNM_DMS_DOC_CATEGORIES",
//         WhereCondition: "",
//         Orderby: "",
//       };
//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );
//       let categories = Array.isArray(response)
//         ? response
//         : response?.data || response?.result || [];

//       const moduleMap = {};
//       categories.forEach((category) => {
//         const moduleName = category.MODULE_NAME || "Other Modules";
//         const categoryName = category.CATEGORY_NAME;
//         if (!moduleMap[moduleName]) {
//           moduleMap[moduleName] = {
//             id: `mod_${moduleName}`,
//             name: moduleName,
//             type: "folder",
//             children: [],
//             count: 0,
//           };
//         }
//         if (
//           !moduleMap[moduleName].children.find(
//             (c) => c.originalData?.CATEGORY_NAME === categoryName,
//           )
//         ) {
//           moduleMap[moduleName].children.push({
//             id: `cat_${categoryName}`,
//             name: category.DISPLAY_NAME || categoryName,
//             type: "folder",
//             originalData: category,
//             count: 0,
//           });
//         }
//       });
//       setModules(Object.values(moduleMap));
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchAllDocuments = useCallback(async () => {
//     if (!userData?.clientURL) return;
//     try {
//       const response = await callSoapService(
//         userData.clientURL,
//         "DMS_GetDocMaster_List",
//         {
//           WhereCondition: "",
//           Orderby: "REF_SEQ_NO DESC",
//           IncludeEmpImage: false,
//         },
//       );
//       setDocuments(
//         Array.isArray(response)
//           ? response
//           : response?.data || response?.result || [],
//       );
//     } catch (err) {
//       console.error(err);
//     }
//   }, [userData]);

//   const fetchDocumentDetails = async (refSeqNo) => {
//     setLoadingDocumentDetails(true);
//     try {
//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         {
//           DataModelName: "synmview_dms_details_all",
//           WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
//           Orderby: "",
//         },
//       );
//       setDocumentDetails(
//         Array.isArray(response) ? response : response?.data || [],
//       );
//     } finally {
//       setLoadingDocumentDetails(false);
//     }
//   };

//   const getDocumentsForCategory = useCallback(
//     (catName) =>
//       documents.filter((doc) => doc.DOC_RELATED_CATEGORY === catName),
//     [documents],
//   );

//   const buildModulesWithDocuments = useMemo(() => {
//     return modules.map((mod) => {
//       const childrenWithCounts = mod.children.map((cat) => ({
//         ...cat,
//         count: getDocumentsForCategory(cat.originalData?.CATEGORY_NAME).length,
//       }));
//       return {
//         ...mod,
//         children: childrenWithCounts,
//         count: childrenWithCounts.reduce((acc, curr) => acc + curr.count, 0),
//       };
//     });
//   }, [modules, documents, getDocumentsForCategory]);

//   const filterData = () => {
//     let filtered = [...buildModulesWithDocuments];
//     if (selectedModule !== "all")
//       filtered = filtered.filter((m) => m.name === selectedModule);
//     if (searchTerm.trim()) {
//       const s = searchTerm.toLowerCase();
//       filtered = filtered
//         .map((m) => ({
//           ...m,
//           children: m.children.filter(
//             (c) =>
//               c.name.toLowerCase().includes(s) ||
//               getDocumentsForCategory(c.originalData?.CATEGORY_NAME).some(
//                 (d) =>
//                   d.DOCUMENT_NO?.toLowerCase().includes(s) ||
//                   d.DOCUMENT_DESCRIPTION?.toLowerCase().includes(s),
//               ),
//           ),
//         }))
//         .filter((m) => m.children.length > 0);
//     }
//     setFilteredModules(filtered);
//   };

//   const toggleModule = (id) => {
//     const next = new Set(expanded);
//     next.has(id) ? next.delete(id) : next.add(id);
//     setExpanded(next);
//   };

//   const handleViewDocs = async (doc) => {
//     const fileKey = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
//     setFileLoadingStates((p) => ({ ...p, [fileKey]: "view" }));
//     try {
//       const res = await axios.get(`${API_URI}/api/v1/s3_ref/documents`, {
//         params: { REF_SEQ_NO: doc.REF_SEQ_NO },
//         headers: {
//           "user-id": userData.userEmail,
//           "ngrok-skip-browser-warning": "true",
//         },
//       });
//       const fileData = res.data.find((item) => item.file_name === doc.DOC_NAME);
//       if (fileData) {
//         const downloadRes = await axios.get(
//           `${API_URI}/api/v1/s3_ref/download/${fileData.document_id}`,
//           {
//             params: { REF_SEQ_NO: doc.REF_SEQ_NO },
//             headers: {
//               "user-id": userData.userEmail,
//               "ngrok-skip-browser-warning": "true",
//             },
//           },
//         );
//         window.open(downloadRes.data.download_url, "_self");
//       }
//     } catch (err) {
//       alert("Download failed");
//     } finally {
//       setFileLoadingStates((p) => {
//         const n = { ...p };
//         delete n[fileKey];
//         return n;
//       });
//     }
//   };

//   // UI RENDERERS
//   const renderTreeItem = (item, isChild = false) => {
//     const isExpanded = expanded.has(item.id);
//     const isSelected = selectedCategory?.id === item.id;

//     return (
//       <div key={item.id} className="mb-1">
//         <motion.div
//           whileHover={{ x: 4 }}
//           onClick={() =>
//             isChild ? setSelectedCategory(item) : toggleModule(item.id)
//           }
//           className={`flex items-center gap-2 px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 group ${
//             isSelected
//               ? "bg-primary text-primary-foreground shadow-md"
//               : "hover:bg-accent hover:text-accent-foreground text-muted-foreground"
//           }`}
//         >
//           {!isChild && (
//             <div className="text-muted-foreground/50">
//               {isExpanded ? (
//                 <ChevronDown size={14} />
//               ) : (
//                 <ChevronRight size={14} />
//               )}
//             </div>
//           )}
//           {isChild ? (
//             <Folder
//               size={14}
//               className={
//                 isSelected ? "text-primary-foreground" : "text-blue-500"
//               }
//             />
//           ) : (
//             <Layers size={14} className="text-indigo-500" />
//           )}
//           <span
//             className={`text-xs font-medium truncate flex-1 ${isSelected ? "text-white" : "text-foreground/80"}`}
//           >
//             {item.name}
//           </span>
//           {item.count > 0 && (
//             <Badge
//               variant={isSelected ? "outline" : "secondary"}
//               className={`h-4 px-1.5 text-[10px] ${isSelected ? "border-white text-white" : ""}`}
//             >
//               {item.count}
//             </Badge>
//           )}
//         </motion.div>

//         <AnimatePresence>
//           {isExpanded && !isChild && (
//             <motion.div
//               initial={{ height: 0, opacity: 0 }}
//               animate={{ height: "auto", opacity: 1 }}
//               exit={{ height: 0, opacity: 0 }}
//               className="ml-4 mt-1 border-l border-muted pl-2 overflow-hidden"
//             >
//               {item.children.map((child) => renderTreeItem(child, true))}
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     );
//   };

//   if (loading)
//     return (
//       <div className="flex flex-col items-center justify-center h-screen space-y-4 bg-background">
//         <div className="relative w-12 h-12">
//           <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
//           <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
//         </div>
//         <p className="text-sm font-medium animate-pulse text-muted-foreground">
//           Initializing DMS...
//         </p>
//       </div>
//     );

//   return (
//     <TooltipProvider>
//       <div className="flex h-[calc(100vh-68px)] gap-1 w-full bg-[#f8fafc] dark:bg-[#020617] overflow-hidden rounded-xl">
//         {/* COMPACT SIDEBAR */}
//         <aside className="w-64 border-r bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl flex flex-col rounded-xl">
//           {/* <div className="p-4 flex items-center gap-2 border-b">
//             <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
//               <LayoutGrid className="text-white" size={18} />
//             </div>
//             <h1 className="font-bold text-sm tracking-tight">DMS Navigator</h1>
//           </div> */}

//           <div className="p-3">
//             <div className="relative mb-4">
//               <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
//               <Input
//                 placeholder="Search repository..."
//                 className="pl-8 h-9 text-xs bg-slate-100/50 border-none focus-visible:ring-1"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//               />
//             </div>

//             <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-160px)] pr-1 custom-scrollbar">
//               <div>
//                 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2 mb-2">
//                   Modules
//                 </p>
//                 {filteredModules.map((m) => renderTreeItem(m))}
//               </div>
//             </div>
//           </div>
//         </aside>

//         {/* MAIN CONTENT AREA */}
//         <main className="flex-1 flex flex-col overflow-hidden rounded-xl">
//           {/* TOP BAR */}
//           <header className="h-14 rounded-xl  border-b bg-white dark:bg-slate-950 flex items-center justify-between px-6 flex-shrink-0">
//             <div className="flex items-center gap-6">
//               <div className="flex items-center gap-3">
//                 <Badge
//                   variant="outline"
//                   className="h-7 px-3 rounded-full bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400"
//                 >
//                   DMS Navigator
//                 </Badge>
//               </div>

//               <Badge
//                 variant="outline"
//                 className="h-7 px-3 rounded-full bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400"
//               >
//                 <div className="flex items-center gap-1.5">
//                   <FileStack size={16} className="text-muted-foreground" />
//                   <span className="text-xs font-semibold">
//                     {documents.length}{" "}
//                     <span className="text-muted-foreground font-normal">
//                       Files
//                     </span>
//                   </span>
//                 </div>
//               </Badge>

//               {/* <Separator orientation="vertical" className="h-4" /> */}
//               <Select value={selectedModule} onValueChange={setSelectedModule}>
//                 <SelectTrigger className="w-40 h-8 text-xs rounded-full border-none bg-accent/50">
//                   <SelectValue placeholder="All Modules" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">Global View</SelectItem>
//                   {modules.map((m) => (
//                     <SelectItem className="text-xs" key={m.name} value={m.name}>
//                       {m.name}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//           </header>

//           {/* VIEWPORT */}
//           <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-transparent">
//             <AnimatePresence mode="wait">
//               {selectedDocument ? (
//                 // DOCUMENT DETAILS VIEW
//                 <motion.div
//                   initial={{ opacity: 0, y: 10 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0, y: -10 }}
//                   className="max-w-5xl mx-auto"
//                 >
//                   <Button
//                     variant="ghost"
//                     size="sm"
//                     onClick={() => setSelectedDocument(null)}
//                     className="mb-4 hover:bg-white"
//                   >
//                     <ArrowLeft size={16} className="mr-2" /> Back to List
//                   </Button>

//                   <div className="bg-white dark:bg-slate-900 rounded-xl dark:border-gray-700 border px-4 py-3 shadow-lg border-gray-100 mb-6 flex items-start justify-between">
//                     <div>
//                       <h2 className="text-xl font-bold tracking-tight">
//                         {selectedDocument.DOCUMENT_NO}
//                       </h2>
//                       <p className="text-muted-foreground text-xs mt-1">
//                         {selectedDocument.DOCUMENT_DESCRIPTION ||
//                           "No extended description provided."}
//                       </p>
//                     </div>
//                     <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none px-4 py-1">
//                       Active Record
//                     </Badge>
//                   </div>

//                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                     {loadingDocumentDetails
//                       ? [1, 2, 3].map((i) => (
//                           <div
//                             key={i}
//                             className="h-24 rounded-xl bg-slate-200 animate-pulse"
//                           />
//                         ))
//                       : documentDetails?.map((doc, idx) => (
//                           <motion.div
//                             key={idx}
//                             whileHover={{ y: -4 }}
//                             className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700  rounded-xl p-4 flex items-center gap-4 shadow-lg group"
//                           >
//                             <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
//                               <img
//                                 src={getFileIcon(doc.DOC_EXT || "file")}
//                                 className="w-7 h-7"
//                                 alt="icon"
//                               />
//                             </div>
//                             <div className="flex-1 min-w-0">
//                               <p className="text-xs font-bold truncate pr-2">
//                                 {doc.DOC_NAME}
//                               </p>
//                               <p className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-tighter">
//                                 Revision: 01
//                               </p>
//                             </div>
//                             <Button
//                               variant="ghost"
//                               size="icon"
//                               className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
//                               onClick={() => handleViewDocs(doc)}
//                               disabled={
//                                 fileLoadingStates[
//                                   `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`
//                                 ]
//                               }
//                             >
//                               <Download size={16} />
//                             </Button>
//                           </motion.div>
//                         ))}
//                   </div>
//                 </motion.div>
//               ) : selectedCategory ? (
//                 // DOCUMENT GRID VIEW
//                 <motion.div
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                   className="space-y-6"
//                 >
//                   <div className="flex items-end justify-between border-b pb-4">
//                     <div>
//                       <h2 className="text-xl font-bold">
//                         {selectedCategory.name}
//                       </h2>
//                       <p className="text-xs text-muted-foreground mt-1 tracking-wide uppercase">
//                         Repository /{" "}
//                         {selectedCategory.originalData?.MODULE_NAME}
//                       </p>
//                     </div>
//                   </div>

//                   {selectedCategoryDocuments.length > 0 ? (
//                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
//                       {selectedCategoryDocuments.map((doc, i) => (
//                         <motion.div
//                           key={i}
//                           layout
//                           initial={{ opacity: 0, scale: 0.95 }}
//                           animate={{ opacity: 1, scale: 1 }}
//                           whileHover={{ y: -5, transition: { duration: 0.2 } }}
//                           onClick={() => handleDocumentClick(doc)}
//                           className="bg-white dark:bg-slate-900 border border-slate-200  dark:border-slate-800 p-4 rounded-xl cursor-pointer shadow-xl hover:shadow-xl hover:shadow-primary/5 transition-all group relative overflow-hidden"
//                         >
//                           <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                             <Tooltip>
//                               <TooltipTrigger asChild>
//                                 <Button
//                                   variant="ghost"
//                                   size="icon"
//                                   className="h-8 w-8 rounded-lg"
//                                   onClick={(e) => {
//                                     e.stopPropagation();
//                                     setSelectedDocumentForPermissions(doc);
//                                     setPermissionsDialogOpen(true);
//                                   }}
//                                 >
//                                   <ShieldCheck
//                                     size={16}
//                                     className="text-primary"
//                                   />
//                                 </Button>
//                               </TooltipTrigger>
//                               <TooltipContent>Permissions</TooltipContent>
//                             </Tooltip>
//                           </div>

//                           <div className="flex items-center gap-3 mb-3">
//                             <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30">
//                               <FileText
//                                 size={18}
//                                 className="text-blue-600 dark:text-blue-400"
//                               />
//                             </div>
//                             <span className="text-[10px] font-bold text-muted-foreground bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded uppercase">
//                               #{doc.REF_SEQ_NO}
//                             </span>
//                           </div>

//                           <h3 className="text-sm font-bold leading-tight line-clamp-1 group-hover:text-primary transition-colors">
//                             {doc.DOCUMENT_NO}
//                           </h3>
//                           <p className="text-xs text-muted-foreground mt-2 line-clamp-2 min-h-[32px]">
//                             {doc.DOCUMENT_DESCRIPTION ||
//                               "No additional description metadata found."}
//                           </p>

//                           <div className="mt-4 pt-4 border-t flex items-center justify-between">
//                             <span className="text-[10px] text-muted-foreground font-medium">
//                               Updated {removeTimeFromDate(doc.ENT_DATE)}
//                             </span>
//                             <ChevronRight
//                               size={14}
//                               className="text-muted-foreground group-hover:translate-x-1 transition-transform"
//                             />
//                           </div>
//                         </motion.div>
//                       ))}
//                     </div>
//                   ) : (
//                     <div className="h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-muted-foreground bg-slate-50/50">
//                       <FolderOpen
//                         size={40}
//                         strokeWidth={1}
//                         className="mb-2 opacity-20"
//                       />
//                       <p className="text-sm">Empty Category</p>
//                     </div>
//                   )}
//                 </motion.div>
//               ) : (
//                 // EMPTY STATE
//                 <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
//                   <div className="w-20 h-20 rounded-3xl bg-white shadow-xl flex items-center justify-center mb-6">
//                     <Folder
//                       size={32}
//                       className="text-primary"
//                       strokeWidth={1.5}
//                     />
//                   </div>
//                   <h2 className="text-lg font-bold">Select a repository</h2>
//                   <p className="text-sm text-muted-foreground mt-2">
//                     Browse the module tree on the left to explore documents and
//                     business records.
//                   </p>
//                 </div>
//               )}
//             </AnimatePresence>
//           </div>
//         </main>
//       </div>

//       {permissionsDialogOpen && (
//         <UserPermissionsDialog
//           isOpen={permissionsDialogOpen}
//           onClose={() => {
//             setPermissionsDialogOpen(false);
//             setSelectedDocumentForPermissions(null);
//           }}
//           document={selectedDocumentForPermissions}
//         />
//       )}
//     </TooltipProvider>
//   );

//   function handleDocumentClick(doc) {
//     if (!permissionsDialogOpen) {
//       setSelectedDocument(doc);
//       if (doc.REF_SEQ_NO) fetchDocumentDetails(doc.REF_SEQ_NO);
//     }
//   }
// };

// export default TreeView;

// import { callSoapService } from "@/api/callSoapService";
// import { useAuth } from "@/contexts/AuthContext";
// import { getFileIcon } from "@/utils/getFileIcon";
// import axios from "axios";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   ChevronDown,
//   ChevronLeft,
//   ChevronRight,
//   Download,
//   FileText,
//   Folder,
//   FolderOpen,
//   Search,
//   ShieldCheck,
//   X,
//   Layers,
//   LayoutGrid,
//   Loader2,
//   Inbox,
// } from "lucide-react";
// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useLocation } from "react-router-dom";
// import UserPermissionsDialog from "./dialog/UserPermissionDialog";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { Separator } from "@/components/ui/separator";
// import { removeTimeFromDate } from "@/utils/dateUtils";

// const TreeView = () => {
//   // --- State & Context ---
//   const [expanded, setExpanded] = useState(new Set());
//   const [modules, setModules] = useState([]);
//   const [filteredModules, setFilteredModules] = useState([]);
//   const [documents, setDocuments] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [selectedCategoryDocuments, setSelectedCategoryDocuments] = useState(
//     [],
//   );
//   console.log("selectedCategoryDocuments", selectedCategoryDocuments);
//   const [selectedDocument, setSelectedDocument] = useState(null);
//   const [documentDetails, setDocumentDetails] = useState(null);
//   const [loadingDocumentDetails, setLoadingDocumentDetails] = useState(false);
//   const [fileLoadingStates, setFileLoadingStates] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedModule, setSelectedModule] = useState("all");
//   const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
//   const [selectedDocumentForPermissions, setSelectedDocumentForPermissions] =
//     useState(null);

//   const location = useLocation();
//   const { userData } = useAuth();
//   const API_URI = import.meta.env.VITE_AI_END_POINT;

//   // --- Effects ---
//   useEffect(() => {
//     fetchCategoryData();
//   }, []);
//   useEffect(() => {
//     fetchAllDocuments();
//   }, [userData]);
//   useEffect(() => {
//     filterData();
//   }, [modules, searchTerm, selectedModule, documents]);

//   useEffect(() => {
//     const navState = location.state;
//     if (navState) {
//       setSearchTerm(
//         navState.category ||
//           navState.verified ||
//           navState.assigned ||
//           navState.inProgress ||
//           navState.completed ||
//           "",
//       );
//     }
//   }, [location.state]);

//   useEffect(() => {
//     if (selectedCategory) {
//       const categoryDocs = getDocumentsForCategory(
//         selectedCategory.originalData?.CATEGORY_NAME,
//       );
//       setSelectedCategoryDocuments(categoryDocs);
//     }
//   }, [selectedCategory, documents]);

//   // --- API Functions ---
//   const fetchCategoryData = async () => {
//     try {
//       const payload = {
//         DataModelName: "SYNM_DMS_DOC_CATEGORIES",
//         WhereCondition: "",
//         Orderby: "",
//       };
//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );
//       let categories = Array.isArray(response)
//         ? response
//         : response?.data || response?.result || [];

//       const moduleMap = {};
//       categories.forEach((category) => {
//         const moduleName = category.MODULE_NAME || "Other Modules";
//         const categoryName = category.CATEGORY_NAME;
//         if (!moduleMap[moduleName]) {
//           moduleMap[moduleName] = {
//             id: `module_${moduleName}`,
//             name: moduleName,
//             type: "folder",
//             children: [],
//             count: 0,
//           };
//         }
//         const exists = moduleMap[moduleName].children.find(
//           (c) => c.originalData?.CATEGORY_NAME === categoryName,
//         );
//         if (!exists) {
//           moduleMap[moduleName].children.push({
//             id: `category_${categoryName}_${moduleName}`,
//             name: category.DISPLAY_NAME || categoryName,
//             type: "folder",
//             originalData: category,
//             count: 0,
//             children: [],
//           });
//         }
//       });
//       setModules(Object.values(moduleMap));
//     } catch (err) {
//       setError(err?.message || "Failed to fetch categories");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchAllDocuments = useCallback(async () => {
//     if (!userData?.clientURL) return;
//     try {
//       const response = await callSoapService(
//         userData.clientURL,
//         "DMS_GetDocMaster_List",
//         {
//           WhereCondition: "",
//           Orderby: "REF_SEQ_NO DESC",
//           IncludeEmpImage: false,
//         },
//       );
//       setDocuments(
//         Array.isArray(response)
//           ? response
//           : response?.data || response?.result || [],
//       );
//     } catch (err) {
//       console.error(err);
//     }
//   }, [userData]);

//   const fetchDocumentDetails = async (refSeqNo) => {
//     setLoadingDocumentDetails(true);
//     try {
//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         {
//           DataModelName: "synmview_dms_details_all",
//           WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
//           Orderby: "",
//         },
//       );
//       setDocumentDetails(
//         Array.isArray(response)
//           ? response
//           : response?.data || response?.result || [],
//       );
//     } finally {
//       setLoadingDocumentDetails(false);
//     }
//   };

//   const getDocumentsForCategory = useCallback(
//     (catName) =>
//       documents.filter((doc) => doc.DOC_RELATED_CATEGORY === catName),
//     [documents],
//   );

//   const buildModulesWithDocuments = useMemo(() => {
//     return modules.map((mod) => {
//       const modChildren = mod.children.map((cat) => ({
//         ...cat,
//         count: getDocumentsForCategory(cat.originalData?.CATEGORY_NAME).length,
//       }));
//       return {
//         ...mod,
//         children: modChildren,
//         count: modChildren.reduce((acc, curr) => acc + curr.count, 0),
//       };
//     });
//   }, [modules, documents, getDocumentsForCategory]);

//   const filterData = () => {
//     let filtered = [...buildModulesWithDocuments];
//     if (selectedModule !== "all")
//       filtered = filtered.filter((m) => m.name === selectedModule);
//     if (searchTerm.trim()) {
//       const term = searchTerm.toLowerCase();
//       filtered = filtered
//         .map((mod) => ({
//           ...mod,
//           children: mod.children.filter(
//             (cat) =>
//               cat.name.toLowerCase().includes(term) ||
//               getDocumentsForCategory(cat.originalData?.CATEGORY_NAME).some(
//                 (d) => d.DOCUMENT_NO?.toLowerCase().includes(term),
//               ),
//           ),
//         }))
//         .filter((mod) => mod.children.length > 0);
//     }
//     setFilteredModules(filtered);
//   };

//   const toggle = (id) => {
//     const next = new Set(expanded.has(id) ? [] : [id]);
//     setExpanded(next);
//     setSelectedCategory(null);
//   };

//   const handleViewDocs = async (doc) => {
//     const key = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
//     setFileLoadingStates((p) => ({ ...p, [key]: "view" }));
//     try {
//       const res = await axios.get(`${API_URI}/api/v1/s3_ref/documents`, {
//         params: { REF_SEQ_NO: doc.REF_SEQ_NO },
//         headers: {
//           "user-id": userData.userEmail,
//           "ngrok-skip-browser-warning": "true",
//         },
//       });
//       const target = res.data.find((item) => item.file_name === doc.DOC_NAME);
//       if (target) {
//         const dlRes = await axios.get(
//           `${API_URI}/api/v1/s3_ref/download/${target.document_id}`,
//           {
//             params: { REF_SEQ_NO: doc.REF_SEQ_NO },
//             headers: {
//               "user-id": userData.userEmail,
//               "ngrok-skip-browser-warning": "true",
//             },
//           },
//         );
//         window.open(dlRes.data.download_url, "_self");
//       }
//     } catch (err) {
//       alert("Download failed.");
//     } finally {
//       setFileLoadingStates((p) => {
//         const n = { ...p };
//         delete n[key];
//         return n;
//       });
//     }
//   };

//   // --- Sub-renderers ---
//   const renderTreeItem = (item, level = 0) => {
//     const isExpanded = expanded.has(item.id);
//     const isCategory = level === 1;
//     const isActive = selectedCategory?.id === item.id;

//     return (
//       <div key={item.id} className="group">
//         <div
//           onClick={() =>
//             isCategory ? setSelectedCategory(item) : toggle(item.id)
//           }
//           className={`flex items-center py-1.5 px-2 my-0.5 rounded-md cursor-pointer transition-all duration-200 text-xs font-medium
//             ${isActive ? "bg-primary/10 text-primary shadow-sm" : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"}`}
//           style={{ paddingLeft: `${level * 12 + 8}px` }}
//         >
//           {!isCategory ? (
//             isExpanded ? (
//               <ChevronDown className="w-3.5 h-3.5 mr-1.5 opacity-70" />
//             ) : (
//               <ChevronRight className="w-3.5 h-3.5 mr-1.5 opacity-70" />
//             )
//           ) : (
//             <div className="w-4" />
//           )}

//           {isCategory ? (
//             <Folder
//               className={`w-3.5 h-3.5 mr-2 ${isActive ? "text-primary" : "text-blue-400"}`}
//             />
//           ) : isExpanded ? (
//             <FolderOpen className="w-3.5 h-3.5 mr-2 text-primary" />
//           ) : (
//             <Layers className="w-3.5 h-3.5 mr-2 text-slate-400" />
//           )}

//           <span className="truncate flex-1">{item.name}</span>
//           {item.count > 0 && (
//             <span
//               className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? "bg-primary text-white" : "bg-slate-200 dark:bg-slate-700"}`}
//             >
//               {item.count}
//             </span>
//           )}
//         </div>
//         {isExpanded && item.children && (
//           <div className="border-l border-slate-200 dark:border-slate-800 ml-3.5">
//             {item.children.map((child) => renderTreeItem(child, level + 1))}
//           </div>
//         )}
//       </div>
//     );
//   };

//   if (loading)
//     return (
//       <div className="h-screen w-full flex flex-col items-center justify-center space-y-4 bg-slate-50/50">
//         <Loader2 className="w-10 h-10 animate-spin text-primary" />
//         <p className="text-sm font-medium text-slate-500">
//           Optimizing your workspace...
//         </p>
//       </div>
//     );

//   return (
//     <div className="flex flex-col h-screen bg-white dark:bg-slate-950 overflow-hidden text-slate-900 dark:text-slate-100">
//       {/* --- Premium Header --- */}
//       <header className="h-14 border-b flex items-center justify-between px-4 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-10">
//         <div className="flex items-center gap-6">
//           <div className="flex items-center gap-2">
//             <div className="bg-primary p-1.5 rounded-lg text-white">
//               <LayoutGrid className="w-4 h-4" />
//             </div>
//             <h1 className="text-sm font-bold tracking-tight">
//               iStreams DMS Navigator
//             </h1>
//           </div>
//           {/* <Separator orientation="horizontal" className="h-6" /> */}
//           <div className="hidden md:flex gap-4 ml-8">
//             <div className="flex  gap-2 items-center bg-gray-100 dark:bg-gray-800 p-2 rounded-lg">
//               <span className="text-[10px] uppercase text-slate-400 font-bold">
//                 Modules
//               </span>
//               <span className="text-xs bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-100 px-2 py-0.5 rounded-full font-semibold">
//                 {modules.length}
//               </span>
//             </div>
//             <div className="flex  gap-2 items-center bg-gray-100 dark:bg-gray-800 p-2 rounded-lg">
//               <span className="text-[10px] uppercase text-slate-400 font-bold">
//                 Files
//               </span>
//               <span className="text-xs bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-100 px-2 py-0.5 rounded-full font-semibold">
//                 {documents.length}
//               </span>
//             </div>
//           </div>
//         </div>

//         <div className="flex items-center gap-3">
//           <div className="relative group">
//             <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 transition-colors group-focus-within:text-primary" />
//             <Input
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               placeholder="Quick search..."
//               className="h-8 w-40 lg:w-64 pl-8 text-xs bg-slate-100/50 border-none focus-visible:ring-1 focus-visible:ring-primary"
//             />
//             {searchTerm && (
//               <X
//                 onClick={() => setSearchTerm("")}
//                 className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 cursor-pointer text-slate-400"
//               />
//             )}
//           </div>
//           <Select value={selectedModule} onValueChange={setSelectedModule}>
//             <SelectTrigger className="h-8 w-32 text-xs border-none bg-slate-100 dark:bg-slate-800">
//               <SelectValue placeholder="All" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="all">All Systems</SelectItem>
//               {modules.map((m) => (
//                 <SelectItem key={m.id} value={m.name}>
//                   {m.name}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         </div>
//       </header>

//       <main className="flex flex-1 overflow-hidden">
//         {/* --- Sidebar Navigation --- */}
//         <aside className="w-64 border-r bg-slate-50/50 dark:bg-slate-900/20 flex flex-col">
//           <div className="p-3 flex items-center justify-between">
//             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
//               Navigator
//             </span>
//           </div>
//           <ScrollArea className="flex-1 px-2 pb-4">
//             {filteredModules.map((mod) => renderTreeItem(mod))}
//           </ScrollArea>
//         </aside>

//         {/* --- Content Area --- */}
//         <section className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950">
//           <ScrollArea className="flex-1">
//             <div className="p-6 max-w-7xl mx-auto w-full">
//               <AnimatePresence mode="wait">
//                 {selectedDocument ? (
//                   <motion.div
//                     initial={{ opacity: 0, x: 20 }}
//                     animate={{ opacity: 1, x: 0 }}
//                     exit={{ opacity: 0, x: -20 }}
//                     key="doc-detail"
//                   >
//                     <div className="flex items-center gap-4 mb-8">
//                       <Button
//                         variant="outline"
//                         size="icon"
//                         className="rounded-full h-8 w-8"
//                         onClick={() => setSelectedDocument(null)}
//                       >
//                         <ChevronLeft className="w-4 h-4" />
//                       </Button>
//                       <div>
//                         <h2 className="text-xl font-bold">
//                           {selectedDocument.DOCUMENT_NO}
//                         </h2>
//                         <p className="text-xs text-slate-400">
//                           Reference: {selectedDocument.REF_SEQ_NO}
//                         </p>
//                       </div>
//                     </div>

//                     {loadingDocumentDetails ? (
//                       <div className="flex flex-col items-center justify-center py-20 space-y-3">
//                         <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
//                         <span className="text-xs text-slate-400">
//                           Fetching versions...
//                         </span>
//                       </div>
//                     ) : (
//                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                         {documentDetails?.map((doc, idx) => {
//                           const key = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
//                           const isDownloading = fileLoadingStates[key];
//                           return (
//                             <motion.div
//                               whileHover={{ y: -2 }}
//                               key={key}
//                               className="p-4 rounded-xl border bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all flex items-center justify-between group"
//                             >
//                               <div className="flex items-center gap-3 min-w-0">
//                                 <img
//                                   src={getFileIcon(doc.DOC_EXT || "file")}
//                                   className="w-8 h-8"
//                                   alt="ext"
//                                 />
//                                 <div className="truncate">
//                                   <p className="text-sm font-semibold truncate leading-none mb-1">
//                                     {doc.DOC_NAME}
//                                   </p>
//                                   <p className="text-[10px] text-slate-400 uppercase font-bold">
//                                     Serial: {doc.SERIAL_NO}
//                                   </p>
//                                 </div>
//                               </div>
//                               <Button
//                                 size="icon"
//                                 variant="ghost"
//                                 className="rounded-full hover:bg-primary/10 hover:text-primary"
//                                 onClick={() => handleViewDocs(doc)}
//                                 disabled={isDownloading}
//                               >
//                                 {isDownloading ? (
//                                   <Loader2 className="w-4 h-4 animate-spin" />
//                                 ) : (
//                                   <Download className="w-4 h-4" />
//                                 )}
//                               </Button>
//                             </motion.div>
//                           );
//                         })}
//                       </div>
//                     )}
//                   </motion.div>
//                 ) : selectedCategory ? (
//                   <motion.div
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     key="cat-view"
//                   >
//                     <div className="mb-8">
//                       <h2 className="text-2xl font-bold tracking-tight mb-1">
//                         {selectedCategory.name}
//                       </h2>
//                       <p className="text-sm text-slate-500">
//                         Found {selectedCategoryDocuments.length} registered
//                         documents
//                       </p>
//                     </div>

//                     {selectedCategoryDocuments.length === 0 ? (
//                       <div className="py-20 flex flex-col items-center text-slate-300">
//                         <Inbox className="w-12 h-12 mb-4 stroke-1" />
//                         <p className="text-sm">
//                           This category is currently empty
//                         </p>
//                       </div>
//                     ) : (
//                       <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
//                         {selectedCategoryDocuments.map((doc, i) => (
//                           <div
//                             key={i}
//                             onClick={() =>
//                               !permissionsDialogOpen &&
//                               (setSelectedDocument(doc),
//                               fetchDocumentDetails(doc.REF_SEQ_NO))
//                             }
//                             className="group relative p-4 rounded-xl border bg-white dark:bg-slate-900 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer overflow-hidden"
//                           >
//                             <div className="flex justify-between items-start mb-3">
//                               <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600">
//                                 <FileText className="w-5 h-5" />
//                               </div>
//                               <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   setSelectedDocumentForPermissions(doc);
//                                   setPermissionsDialogOpen(true);
//                                 }}
//                               >
//                                 <ShieldCheck className="w-4 h-4 text-slate-400 hover:text-primary" />
//                               </Button>
//                             </div>
//                             <h3 className="text-sm font-bold truncate mb-1 group-hover:text-primary transition-colors">
//                               {doc.DOCUMENT_NO}
//                             </h3>
//                             <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed h-8">
//                               {doc.DOCUMENT_DESCRIPTION ||
//                                 "No metadata description provided."}
//                             </p>

//                             <div className="mt-4 pt-4 border-t flex items-center justify-between">
//                               <span className="text-[10px] text-muted-foreground font-medium">
//                                 Updated {removeTimeFromDate(doc.ENT_DATE)}
//                               </span>
//                               <ChevronRight
//                                 size={14}
//                                 className="text-muted-foreground group-hover:translate-x-1 transition-transform"
//                               />
//                             </div>
//                             <div className="mt-4 pt-4 border-t flex items-center justify-between">
//                               <Badge
//                                 variant="secondary"
//                                 className="text-[9px] font-bold uppercase tracking-wider px-1.5 h-4"
//                               >
//                                 Verified
//                               </Badge>
//                               <span className="text-[10px] text-slate-400">
//                                 ID: {doc.REF_SEQ_NO}
//                               </span>
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </motion.div>
//                 ) : (
//                   <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
//                     <div className="p-6 rounded-full bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-200">
//                       <FolderOpen className="w-12 h-12 text-slate-300" />
//                     </div>
//                     <div>
//                       <h2 className="text-lg font-bold">Select a category</h2>
//                       <p className="text-sm text-slate-400 max-w-[240px]">
//                         Navigate through the modules on the left to browse and
//                         manage documents.
//                       </p>
//                     </div>
//                   </div>
//                 )}
//               </AnimatePresence>
//             </div>
//           </ScrollArea>
//         </section>
//       </main>

//       {permissionsDialogOpen && (
//         <UserPermissionsDialog
//           isOpen={permissionsDialogOpen}
//           onClose={() => {
//             setPermissionsDialogOpen(false);
//             setSelectedDocumentForPermissions(null);
//           }}
//           document={selectedDocumentForPermissions}
//         />
//       )}
//     </div>
//   );
// };

// export default TreeView;

// import { callSoapService } from "@/api/callSoapService";
// import { useAuth } from "@/contexts/AuthContext";
// import { getFileIcon } from "@/utils/getFileIcon";
// import axios from "axios";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   ChevronDown,
//   ChevronLeft,
//   ChevronRight,
//   Download,
//   FileText,
//   Folder,
//   FolderOpen,
//   Search,
//   ShieldCheck,
//   X,
//   Layers,
//   LayoutGrid,
//   Loader2,
//   Inbox,
//   PanelLeftClose,
//   PanelLeftOpen,
//   Sparkles,
//   FileCheck,
//   Clock,
//   Hash,
//   Tag,
//   FileIcon,
// } from "lucide-react";
// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useLocation } from "react-router-dom";
// import UserPermissionsDialog from "./dialog/UserPermissionDialog";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { Separator } from "@/components/ui/separator";
// import { removeTimeFromDate } from "@/utils/dateUtils";
// import { cn } from "@/lib/utils";
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from "@/components/ui/tooltip";

// const TreeView = () => {
//   // --- State & Context ---
//   const [expanded, setExpanded] = useState(new Set());
//   const [modules, setModules] = useState([]);
//   const [filteredModules, setFilteredModules] = useState([]);
//   const [documents, setDocuments] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [selectedCategoryDocuments, setSelectedCategoryDocuments] = useState(
//     [],
//   );
//   const [selectedDocument, setSelectedDocument] = useState(null);
//   const [documentDetails, setDocumentDetails] = useState(null);
//   const [loadingDocumentDetails, setLoadingDocumentDetails] = useState(false);
//   const [fileLoadingStates, setFileLoadingStates] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedModule, setSelectedModule] = useState("all");
//   const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
//   const [selectedDocumentForPermissions, setSelectedDocumentForPermissions] =
//     useState(null);
//   const [isNavigatorOpen, setIsNavigatorOpen] = useState(true);

//   const location = useLocation();
//   const { userData } = useAuth();
//   const API_URI = import.meta.env.VITE_AI_END_POINT;

//   // --- Effects ---
//   useEffect(() => {
//     fetchCategoryData();
//   }, []);

//   useEffect(() => {
//     fetchAllDocuments();
//   }, [userData]);

//   useEffect(() => {
//     filterData();
//   }, [modules, searchTerm, selectedModule, documents]);

//   useEffect(() => {
//     const navState = location.state;
//     if (navState) {
//       setSearchTerm(
//         navState.category ||
//           navState.verified ||
//           navState.assigned ||
//           navState.inProgress ||
//           navState.completed ||
//           "",
//       );
//     }
//   }, [location.state]);

//   useEffect(() => {
//     if (selectedCategory) {
//       const categoryDocs = getDocumentsForCategory(
//         selectedCategory.originalData?.CATEGORY_NAME,
//       );
//       setSelectedCategoryDocuments(categoryDocs);
//     }
//   }, [selectedCategory, documents]);

//   // --- API Functions ---
//   const fetchCategoryData = async () => {
//     try {
//       const payload = {
//         DataModelName: "SYNM_DMS_DOC_CATEGORIES",
//         WhereCondition: "",
//         Orderby: "",
//       };
//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );
//       let categories = Array.isArray(response)
//         ? response
//         : response?.data || response?.result || [];

//       const moduleMap = {};
//       categories.forEach((category) => {
//         const moduleName = category.MODULE_NAME || "Other Modules";
//         const categoryName = category.CATEGORY_NAME;
//         if (!moduleMap[moduleName]) {
//           moduleMap[moduleName] = {
//             id: `module_${moduleName}`,
//             name: moduleName,
//             type: "folder",
//             children: [],
//             count: 0,
//           };
//         }
//         const exists = moduleMap[moduleName].children.find(
//           (c) => c.originalData?.CATEGORY_NAME === categoryName,
//         );
//         if (!exists) {
//           moduleMap[moduleName].children.push({
//             id: `category_${categoryName}_${moduleName}`,
//             name: category.DISPLAY_NAME || categoryName,
//             type: "folder",
//             originalData: category,
//             count: 0,
//             children: [],
//           });
//         }
//       });
//       setModules(Object.values(moduleMap));
//     } catch (err) {
//       setError(err?.message || "Failed to fetch categories");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchAllDocuments = useCallback(async () => {
//     if (!userData?.clientURL) return;
//     try {
//       const response = await callSoapService(
//         userData.clientURL,
//         "DMS_GetDocMaster_List",
//         {
//           WhereCondition: "",
//           Orderby: "REF_SEQ_NO DESC",
//           IncludeEmpImage: false,
//         },
//       );
//       setDocuments(
//         Array.isArray(response)
//           ? response
//           : response?.data || response?.result || [],
//       );
//     } catch (err) {
//       console.error(err);
//     }
//   }, [userData]);

//   const fetchDocumentDetails = async (refSeqNo) => {
//     setLoadingDocumentDetails(true);
//     try {
//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         {
//           DataModelName: "synmview_dms_details_all",
//           WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
//           Orderby: "",
//         },
//       );
//       setDocumentDetails(
//         Array.isArray(response)
//           ? response
//           : response?.data || response?.result || [],
//       );
//     } finally {
//       setLoadingDocumentDetails(false);
//     }
//   };

//   const getDocumentsForCategory = useCallback(
//     (catName) =>
//       documents.filter((doc) => doc.DOC_RELATED_CATEGORY === catName),
//     [documents],
//   );

//   const buildModulesWithDocuments = useMemo(() => {
//     return modules.map((mod) => {
//       const modChildren = mod.children.map((cat) => ({
//         ...cat,
//         count: getDocumentsForCategory(cat.originalData?.CATEGORY_NAME).length,
//       }));
//       return {
//         ...mod,
//         children: modChildren,
//         count: modChildren.reduce((acc, curr) => acc + curr.count, 0),
//       };
//     });
//   }, [modules, documents, getDocumentsForCategory]);

//   const filterData = () => {
//     let filtered = [...buildModulesWithDocuments];
//     if (selectedModule !== "all")
//       filtered = filtered.filter((m) => m.name === selectedModule);
//     if (searchTerm.trim()) {
//       const term = searchTerm.toLowerCase();
//       filtered = filtered
//         .map((mod) => ({
//           ...mod,
//           children: mod.children.filter(
//             (cat) =>
//               cat.name.toLowerCase().includes(term) ||
//               getDocumentsForCategory(cat.originalData?.CATEGORY_NAME).some(
//                 (d) => d.DOCUMENT_NO?.toLowerCase().includes(term),
//               ),
//           ),
//         }))
//         .filter((mod) => mod.children.length > 0);
//     }
//     setFilteredModules(filtered);
//   };

//   const toggle = (id) => {
//     const next = new Set(expanded.has(id) ? [] : [id]);
//     setExpanded(next);
//     setSelectedCategory(null);
//   };

//   const handleViewDocs = async (doc) => {
//     const key = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
//     setFileLoadingStates((p) => ({ ...p, [key]: "view" }));
//     try {
//       const res = await axios.get(`${API_URI}/api/v1/s3_ref/documents`, {
//         params: { REF_SEQ_NO: doc.REF_SEQ_NO },
//         headers: {
//           "user-id": userData.userEmail,
//           "ngrok-skip-browser-warning": "true",
//         },
//       });
//       const target = res.data.find((item) => item.file_name === doc.DOC_NAME);
//       if (target) {
//         const dlRes = await axios.get(
//           `${API_URI}/api/v1/s3_ref/download/${target.document_id}`,
//           {
//             params: { REF_SEQ_NO: doc.REF_SEQ_NO },
//             headers: {
//               "user-id": userData.userEmail,
//               "ngrok-skip-browser-warning": "true",
//             },
//           },
//         );
//         window.open(dlRes.data.download_url, "_self");
//       }
//     } catch (err) {
//       alert("Download failed.");
//     } finally {
//       setFileLoadingStates((p) => {
//         const n = { ...p };
//         delete n[key];
//         return n;
//       });
//     }
//   };

//   // --- Sub-renderers ---
//   const renderTreeItem = (item, level = 0) => {
//     const isExpanded = expanded.has(item.id);
//     const isCategory = level === 1;
//     const isActive = selectedCategory?.id === item.id;

//     return (
//       <motion.div
//         key={item.id}
//         initial={{ opacity: 0, x: -10 }}
//         animate={{ opacity: 1, x: 0 }}
//         transition={{ delay: level * 0.05 }}
//         className="group"
//       >
//         <div
//           onClick={() =>
//             isCategory ? setSelectedCategory(item) : toggle(item.id)
//           }
//           className={cn(
//             "flex items-center py-2 px-2 my-0.5 rounded-lg cursor-pointer transition-all duration-200 text-sm",
//             "hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent",
//             isActive
//               ? "bg-gradient-to-r from-primary/10 to-transparent text-primary border-l-2 border-primary"
//               : "text-slate-600 dark:text-slate-400",
//             isCategory && "pl-8",
//           )}
//           style={{ paddingLeft: `${level * 12 + 8}px` }}
//         >
//           {!isCategory ? (
//             <motion.div
//               animate={{ rotate: isExpanded ? 90 : 0 }}
//               transition={{ duration: 0.2 }}
//             >
//               <ChevronRight className="w-3.5 h-3.5 mr-1.5 opacity-70" />
//             </motion.div>
//           ) : (
//             <div className="w-4" />
//           )}

//           {isCategory ? (
//             <Folder
//               className={cn(
//                 "w-4 h-4 mr-2 transition-colors",
//                 isActive ? "text-primary" : "text-blue-400",
//               )}
//             />
//           ) : isExpanded ? (
//             <FolderOpen className="w-4 h-4 mr-2 text-primary" />
//           ) : (
//             <Layers className="w-4 h-4 mr-2 text-slate-400" />
//           )}

//           <span className="truncate flex-1 font-medium">{item.name}</span>

//           {item.count > 0 && (
//             <motion.span
//               initial={{ scale: 0 }}
//               animate={{ scale: 1 }}
//               className={cn(
//                 "text-[10px] px-1.5 py-0.5 rounded-full font-semibold",
//                 isActive
//                   ? "bg-primary text-white"
//                   : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300",
//               )}
//             >
//               {item.count}
//             </motion.span>
//           )}
//         </div>

//         <AnimatePresence initial={false}>
//           {isExpanded && item.children && (
//             <motion.div
//               initial={{ opacity: 0, height: 0 }}
//               animate={{ opacity: 1, height: "auto" }}
//               exit={{ opacity: 0, height: 0 }}
//               transition={{ duration: 0.2 }}
//               className="border-l-2 border-slate-200 dark:border-slate-800 ml-3.5 overflow-hidden"
//             >
//               {item.children.map((child) => renderTreeItem(child, level + 1))}
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </motion.div>
//     );
//   };

//   if (loading)
//     return (
//       <div className="h-screen w-full flex flex-col items-center justify-center space-y-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
//         <motion.div
//           animate={{
//             scale: [1, 1.1, 1],
//             rotate: [0, 180, 360],
//           }}
//           transition={{
//             duration: 2,
//             repeat: Infinity,
//             ease: "easeInOut",
//           }}
//           className="relative"
//         >
//           <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
//           <Loader2 className="w-12 h-12 animate-spin text-primary relative" />
//         </motion.div>
//         <div className="text-center space-y-2">
//           <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
//             Optimizing your workspace
//           </p>
//           <p className="text-xs text-slate-400">
//             Loading documents and categories...
//           </p>
//         </div>
//       </div>
//     );

//   return (
//     <TooltipProvider>
//       <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 overflow-hidden text-slate-900 dark:text-slate-100">
//         {/* --- Premium Header with Glassmorphism --- */}

//         <main className="flex flex-1 overflow-hidden relative">
//           {/* --- Collapsible Sidebar Navigation with Glassmorphism --- */}
//           <AnimatePresence mode="wait">
//             {isNavigatorOpen && (
//               <motion.aside
//                 initial={{ width: 0, opacity: 0 }}
//                 animate={{ width: 280, opacity: 1 }}
//                 exit={{ width: 0, opacity: 0 }}
//                 transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
//                 className="relative flex-shrink-0 border-r bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl flex flex-col overflow-hidden"
//               >
//                 <div className="p-4 flex items-center justify-between border-b">
//                   <div className="flex items-center gap-3">
//                     <motion.div
//                       whileHover={{ scale: 1.05 }}
//                       whileTap={{ scale: 0.95 }}
//                       className="bg-gradient-to-br from-primary to-primary/80 p-2 rounded-xl shadow-lg shadow-primary/20"
//                     >
//                       <LayoutGrid className="w-4 h-4 text-white" />
//                     </motion.div>
//                     <div>
//                       <h1 className="text-sm font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
//                         iStreams DMS Navigator
//                       </h1>
//                       <p className="text-[10px] text-slate-400">
//                         Document Management System
//                       </p>
//                     </div>
//                   </div>
//                   <Tooltip>
//                     <TooltipTrigger asChild>
//                       <Button
//                         variant="ghost"
//                         size="icon"
//                         className="h-7 w-7 rounded-lg"
//                         onClick={() => setIsNavigatorOpen(false)}
//                       >
//                         <PanelLeftClose className="w-4 h-4" />
//                       </Button>
//                     </TooltipTrigger>
//                     <TooltipContent side="right">
//                       <p>Close navigator</p>
//                     </TooltipContent>
//                   </Tooltip>
//                 </div>

//                 <ScrollArea className="flex-1 px-3 py-2">
//                   <div className="space-y-1">
//                     {filteredModules.map((mod) => renderTreeItem(mod))}
//                     {filteredModules.length === 0 && (
//                       <motion.div
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         className="flex flex-col items-center justify-center py-12 text-center"
//                       >
//                         <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 mb-3">
//                           <Inbox className="w-6 h-6 text-slate-400" />
//                         </div>
//                         <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
//                           No modules found
//                         </p>
//                         <p className="text-xs text-slate-400 mt-1">
//                           Try adjusting your search
//                         </p>
//                       </motion.div>
//                     )}
//                   </div>
//                 </ScrollArea>
//               </motion.aside>
//             )}
//           </AnimatePresence>

//           {/* --- Toggle Button when Navigator is Closed --- */}
//           {!isNavigatorOpen && (
//             <motion.div
//               initial={{ opacity: 0, x: -20 }}
//               animate={{ opacity: 1, x: 0 }}
//               className="absolute left-4 top-4 z-10"
//             >
//               <Tooltip>
//                 <TooltipTrigger asChild>
//                   <Button
//                     variant="outline"
//                     size="icon"
//                     className="h-8 w-8 rounded-lg bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border shadow-lg"
//                     onClick={() => setIsNavigatorOpen(true)}
//                   >
//                     <PanelLeftOpen className="w-4 h-4" />
//                   </Button>
//                 </TooltipTrigger>
//                 <TooltipContent side="right">
//                   <p>Open navigator</p>
//                 </TooltipContent>
//               </Tooltip>
//             </motion.div>
//           )}

//           <div className="w-full">
//             <motion.header
//               initial={{ y: -20, opacity: 0 }}
//               animate={{ y: 0, opacity: 1 }}
//               className="h-16 border-b bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 flex items-center justify-between px-6 z-20"
//             >
//               <div className="flex items-center gap-6">
//                 <motion.div
//                   initial={{ opacity: 0, x: -20 }}
//                   animate={{ opacity: 1, x: 0 }}
//                   className="hidden md:flex gap-3"
//                 >
//                   <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
//                     <Folder className="w-3.5 h-3.5 text-primary" />
//                     <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
//                       Modules
//                     </span>
//                     <Badge
//                       variant="secondary"
//                       className="ml-1 text-[9px] px-1.5"
//                     >
//                       {modules.length}
//                     </Badge>
//                   </div>
//                   <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
//                     <FileText className="w-3.5 h-3.5 text-blue-400" />
//                     <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
//                       Documents
//                     </span>
//                     <Badge
//                       variant="secondary"
//                       className="ml-1 text-[9px] px-1.5"
//                     >
//                       {documents.length}
//                     </Badge>
//                   </div>
//                 </motion.div>
//               </div>

//               <div className="flex items-center gap-3">
//                 <motion.div
//                   initial={{ opacity: 0, scale: 0.9 }}
//                   animate={{ opacity: 1, scale: 1 }}
//                   className="relative group"
//                 >
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 transition-colors group-focus-within:text-primary" />
//                   <Input
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     placeholder="Quick search documents..."
//                     className="h-9 w-40 lg:w-72 pl-9 text-xs bg-slate-100/80 dark:bg-slate-800/80 border-0 focus-visible:ring-1 focus-visible:ring-primary rounded-lg transition-all"
//                   />
//                   {searchTerm && (
//                     <motion.div
//                       initial={{ opacity: 0, scale: 0 }}
//                       animate={{ opacity: 1, scale: 1 }}
//                       exit={{ opacity: 0, scale: 0 }}
//                     >
//                       <X
//                         onClick={() => setSearchTerm("")}
//                         className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 cursor-pointer text-slate-400 hover:text-slate-600 transition-colors"
//                       />
//                     </motion.div>
//                   )}
//                 </motion.div>

//                 <Select
//                   value={selectedModule}
//                   onValueChange={setSelectedModule}
//                 >
//                   <SelectTrigger className="h-9 w-36 text-xs border-0 bg-slate-100/80 dark:bg-slate-800/80 rounded-lg">
//                     <SelectValue placeholder="All Modules" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="all">
//                       <div className="flex items-center gap-2">
//                         <Sparkles className="w-3.5 h-3.5" />
//                         <span>All Systems</span>
//                       </div>
//                     </SelectItem>
//                     {modules.map((m) => (
//                       <SelectItem key={m.id} value={m.name}>
//                         {m.name}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>
//             </motion.header>

//             {/* --- Content Area with Enhanced Animations --- */}
//             <section className="flex-1 flex flex-col min-w-0 bg-gradient-to-br from-white to-slate-50 dark:from-slate-950 dark:to-slate-900">
//               <ScrollArea className="flex-1">
//                 <div className="p-6 lg:p-8 max-w-7xl mx-auto w-full">
//                   <AnimatePresence mode="wait">
//                     {selectedDocument ? (
//                       <motion.div
//                         initial={{ opacity: 0, x: 30 }}
//                         animate={{ opacity: 1, x: 0 }}
//                         exit={{ opacity: 0, x: -30 }}
//                         transition={{ duration: 0.3 }}
//                         key="doc-detail"
//                       >
//                         <div className="flex items-center gap-4 mb-8">
//                           <motion.div
//                             whileHover={{ scale: 1.1 }}
//                             whileTap={{ scale: 0.9 }}
//                           >
//                             <Button
//                               variant="outline"
//                               size="icon"
//                               className="rounded-full h-9 w-9 border-2"
//                               onClick={() => setSelectedDocument(null)}
//                             >
//                               <ChevronLeft className="w-4 h-4" />
//                             </Button>
//                           </motion.div>
//                           <div>
//                             <div className="flex items-center gap-3 mb-1">
//                               <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
//                                 {selectedDocument.DOCUMENT_NO}
//                               </h2>
//                               <Badge variant="outline" className="text-xs">
//                                 Active
//                               </Badge>
//                             </div>
//                             <div className="flex items-center gap-3 text-xs text-slate-500">
//                               <span className="flex items-center gap-1">
//                                 <Hash className="w-3 h-3" />
//                                 Reference: {selectedDocument.REF_SEQ_NO}
//                               </span>
//                               <span className="flex items-center gap-1">
//                                 <Clock className="w-3 h-3" />
//                                 Updated:{" "}
//                                 {removeTimeFromDate(selectedDocument.ENT_DATE)}
//                               </span>
//                             </div>
//                           </div>
//                         </div>

//                         {loadingDocumentDetails ? (
//                           <div className="flex flex-col items-center justify-center py-32 space-y-4">
//                             <motion.div
//                               animate={{
//                                 rotate: 360,
//                               }}
//                               transition={{
//                                 duration: 1,
//                                 repeat: Infinity,
//                                 ease: "linear",
//                               }}
//                             >
//                               <Loader2 className="w-10 h-10 text-primary/50" />
//                             </motion.div>
//                             <span className="text-sm text-slate-400">
//                               Loading document versions...
//                             </span>
//                           </div>
//                         ) : (
//                           <div className="space-y-6">
//                             <div className="flex items-center justify-between">
//                               <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
//                                 <FileCheck className="w-4 h-4" />
//                                 Document Versions (
//                                 {documentDetails?.length || 0})
//                               </h3>
//                             </div>

//                             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
//                               {documentDetails?.map((doc, idx) => {
//                                 const key = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
//                                 const isDownloading = fileLoadingStates[key];
//                                 return (
//                                   <motion.div
//                                     initial={{ opacity: 0, y: 20 }}
//                                     animate={{ opacity: 1, y: 0 }}
//                                     transition={{ delay: idx * 0.05 }}
//                                     whileHover={{ y: -4, scale: 1.02 }}
//                                     key={key}
//                                     className="group relative p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
//                                   >
//                                     <div className="absolute top-3 right-3">
//                                       <Badge
//                                         variant="secondary"
//                                         className="text-[9px] px-2 py-0"
//                                       >
//                                         v{doc.SERIAL_NO}
//                                       </Badge>
//                                     </div>

//                                     <div className="flex items-start gap-4">
//                                       <div className="p-3 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30">
//                                         <img
//                                           src={getFileIcon(
//                                             doc.DOC_EXT || "file",
//                                           )}
//                                           className="w-8 h-8"
//                                           alt="ext"
//                                         />
//                                       </div>

//                                       <div className="flex-1 min-w-0">
//                                         <p className="text-sm font-semibold truncate leading-tight mb-1">
//                                           {doc.DOC_NAME}
//                                         </p>
//                                         <div className="flex items-center gap-2 text-[10px] text-slate-400">
//                                           <span className="flex items-center gap-1">
//                                             <Tag className="w-2.5 h-2.5" />
//                                             {doc.DOC_EXT || "file"}
//                                           </span>
//                                           <span>•</span>
//                                           <span>{doc.FILE_SIZE || "—"}</span>
//                                         </div>
//                                       </div>
//                                     </div>

//                                     <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
//                                       <span className="text-[10px] text-slate-400">
//                                         Modified{" "}
//                                         {doc.MOD_DATE
//                                           ? removeTimeFromDate(doc.MOD_DATE)
//                                           : "N/A"}
//                                       </span>
//                                       <Tooltip>
//                                         <TooltipTrigger asChild>
//                                           <Button
//                                             size="icon"
//                                             variant="ghost"
//                                             className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors"
//                                             onClick={() => handleViewDocs(doc)}
//                                             disabled={isDownloading}
//                                           >
//                                             {isDownloading ? (
//                                               <Loader2 className="w-4 h-4 animate-spin" />
//                                             ) : (
//                                               <Download className="w-4 h-4" />
//                                             )}
//                                           </Button>
//                                         </TooltipTrigger>
//                                         <TooltipContent>
//                                           <p>Download document</p>
//                                         </TooltipContent>
//                                       </Tooltip>
//                                     </div>
//                                   </motion.div>
//                                 );
//                               })}
//                             </div>
//                           </div>
//                         )}
//                       </motion.div>
//                     ) : selectedCategory ? (
//                       <motion.div
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         exit={{ opacity: 0, y: -20 }}
//                         transition={{ duration: 0.3 }}
//                         key="cat-view"
//                       >
//                         <div className="mb-8 flex items-end justify-between">
//                           <div>
//                             <div className="flex items-center gap-3 mb-2">
//                               <div className="p-2 rounded-lg bg-primary/10">
//                                 <FolderOpen className="w-5 h-5 text-primary" />
//                               </div>
//                               <h2 className="text-2xl font-bold tracking-tight">
//                                 {selectedCategory.name}
//                               </h2>
//                             </div>
//                             <p className="text-sm text-slate-500 ml-10">
//                               {selectedCategoryDocuments.length} document
//                               {selectedCategoryDocuments.length !== 1
//                                 ? "s"
//                                 : ""}{" "}
//                               available
//                             </p>
//                           </div>

//                           {selectedCategory.originalData?.DESCRIPTION && (
//                             <Badge variant="secondary" className="text-xs">
//                               {selectedCategory.originalData.DESCRIPTION}
//                             </Badge>
//                           )}
//                         </div>

//                         {selectedCategoryDocuments.length === 0 ? (
//                           <motion.div
//                             initial={{ opacity: 0, scale: 0.95 }}
//                             animate={{ opacity: 1, scale: 1 }}
//                             className="py-32 flex flex-col items-center justify-center text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800"
//                           >
//                             <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
//                               <Inbox className="w-12 h-12 text-slate-400" />
//                             </div>
//                             <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-1">
//                               No documents found
//                             </h3>
//                             <p className="text-sm text-slate-400 max-w-[200px]">
//                               This category doesn't have any documents yet
//                             </p>
//                           </motion.div>
//                         ) : (
//                           <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
//                             {selectedCategoryDocuments.map((doc, i) => (
//                               <motion.div
//                                 key={doc.REF_SEQ_NO}
//                                 initial={{ opacity: 0, y: 20 }}
//                                 animate={{ opacity: 1, y: 0 }}
//                                 transition={{ delay: i * 0.03 }}
//                                 whileHover={{ y: -4, scale: 1.02 }}
//                                 onClick={() => {
//                                   setSelectedDocument(doc);
//                                   fetchDocumentDetails(doc.REF_SEQ_NO);
//                                 }}
//                                 className="group relative p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 cursor-pointer"
//                               >
//                                 <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
//                                   <Tooltip>
//                                     <TooltipTrigger asChild>
//                                       <Button
//                                         variant="ghost"
//                                         size="icon"
//                                         className="h-7 w-7 rounded-lg"
//                                         onClick={(e) => {
//                                           e.stopPropagation();
//                                           setSelectedDocumentForPermissions(
//                                             doc,
//                                           );
//                                           setPermissionsDialogOpen(true);
//                                         }}
//                                       >
//                                         <ShieldCheck className="w-3.5 h-3.5 text-slate-400 hover:text-primary transition-colors" />
//                                       </Button>
//                                     </TooltipTrigger>
//                                     <TooltipContent>
//                                       <p>Manage permissions</p>
//                                     </TooltipContent>
//                                   </Tooltip>
//                                 </div>

//                                 <div className="flex items-start gap-4 mb-4">
//                                   <div className="p-3 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30">
//                                     <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
//                                   </div>
//                                   <div className="flex-1 min-w-0">
//                                     <h3 className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
//                                       {doc.DOCUMENT_NO}
//                                     </h3>
//                                     <div className="flex items-center gap-2 mt-1">
//                                       <Badge
//                                         variant="success"
//                                         className="text-[9px] px-1.5 py-0"
//                                       >
//                                         Verified
//                                       </Badge>
//                                       <span className="text-[9px] text-slate-400">
//                                         ID: {doc.REF_SEQ_NO}
//                                       </span>
//                                     </div>
//                                   </div>
//                                 </div>

//                                 <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed min-h-[2.5rem]">
//                                   {doc.DOCUMENT_DESCRIPTION || (
//                                     <span className="italic text-slate-400">
//                                       No description provided
//                                     </span>
//                                   )}
//                                 </p>

//                                 <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
//                                   <span className="text-[10px] text-slate-400 flex items-center gap-1">
//                                     <Clock className="w-3 h-3" />
//                                     {removeTimeFromDate(doc.ENT_DATE)}
//                                   </span>
//                                   <motion.div
//                                     animate={{ x: 0 }}
//                                     whileHover={{ x: 4 }}
//                                   >
//                                     <ChevronRight className="w-4 h-4 text-slate-400" />
//                                   </motion.div>
//                                 </div>
//                               </motion.div>
//                             ))}
//                           </div>
//                         )}
//                       </motion.div>
//                     ) : (
//                       <motion.div
//                         initial={{ opacity: 0, scale: 0.9 }}
//                         animate={{ opacity: 1, scale: 1 }}
//                         exit={{ opacity: 0, scale: 0.9 }}
//                         className="h-[70vh] flex flex-col items-center justify-center text-center"
//                       >
//                         <motion.div
//                           animate={{
//                             y: [0, -10, 0],
//                           }}
//                           transition={{
//                             duration: 4,
//                             repeat: Infinity,
//                             ease: "easeInOut",
//                           }}
//                           className="relative mb-8"
//                         >
//                           <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full" />
//                           <div className="relative p-6 rounded-full bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
//                             <FolderOpen className="w-16 h-16 text-primary/60" />
//                           </div>
//                         </motion.div>

//                         <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-500 dark:from-slate-300 dark:to-slate-500 bg-clip-text text-transparent mb-2">
//                           Welcome to DMS Navigator
//                         </h2>
//                         <p className="text-sm text-slate-400 max-w-[320px] mb-6">
//                           Select a category from the navigator to browse and
//                           manage your documents
//                         </p>

//                         <div className="flex items-center gap-3 text-xs text-slate-400">
//                           <div className="flex items-center gap-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
//                             <Folder className="w-3.5 h-3.5" />
//                             <span>{modules.length} Modules</span>
//                           </div>
//                           <div className="flex items-center gap-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
//                             <FileText className="w-3.5 h-3.5" />
//                             <span>{documents.length} Documents</span>
//                           </div>
//                         </div>
//                       </motion.div>
//                     )}
//                   </AnimatePresence>
//                 </div>
//               </ScrollArea>
//             </section>
//           </div>
//         </main>

//         {/* --- Permissions Dialog --- */}
//         <AnimatePresence>
//           {permissionsDialogOpen && (
//             <UserPermissionsDialog
//               isOpen={permissionsDialogOpen}
//               onClose={() => {
//                 setPermissionsDialogOpen(false);
//                 setSelectedDocumentForPermissions(null);
//               }}
//               document={selectedDocumentForPermissions}
//             />
//           )}
//         </AnimatePresence>
//       </div>
//     </TooltipProvider>
//   );
// };

// export default TreeView;

import { callSoapService } from "@/api/callSoapService";
import { useAuth } from "@/contexts/AuthContext";
import { getFileIcon } from "@/utils/getFileIcon";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Folder,
  FolderOpen,
  Search,
  ShieldCheck,
  X,
  Layers,
  LayoutGrid,
  Loader2,
  Inbox,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  FileCheck,
  Clock,
  Hash,
  Tag,
  FileIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import UserPermissionsDialog from "./dialog/UserPermissionDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { getRelativeTime, removeTimeFromDate } from "@/utils/dateUtils";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const TreeView = () => {
  // --- State & Context ---
  const [expanded, setExpanded] = useState(new Set());
  const [modules, setModules] = useState([]);
  const [filteredModules, setFilteredModules] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCategoryDocuments, setSelectedCategoryDocuments] = useState(
    [],
  );
  console.log("selectedCategoryDocuments", selectedCategoryDocuments);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [documentDetails, setDocumentDetails] = useState(null);
  const [loadingDocumentDetails, setLoadingDocumentDetails] = useState(false);
  const [fileLoadingStates, setFileLoadingStates] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModule, setSelectedModule] = useState("all");
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [selectedDocumentForPermissions, setSelectedDocumentForPermissions] =
    useState(null);
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(true);

  const location = useLocation();
  const { userData } = useAuth();
  const API_URI = import.meta.env.VITE_AI_END_POINT;

  // --- Effects ---
  useEffect(() => {
    fetchCategoryData();
  }, []);

  useEffect(() => {
    fetchAllDocuments();
  }, [userData]);

  useEffect(() => {
    filterData();
  }, [modules, searchTerm, selectedModule, documents]);

  useEffect(() => {
    const navState = location.state;
    if (navState) {
      setSearchTerm(
        navState.category ||
          navState.verified ||
          navState.assigned ||
          navState.inProgress ||
          navState.completed ||
          "",
      );
    }
  }, [location.state]);

  useEffect(() => {
    if (selectedCategory) {
      const categoryDocs = getDocumentsForCategory(
        selectedCategory.originalData?.CATEGORY_NAME,
      );
      setSelectedCategoryDocuments(categoryDocs);
    }
  }, [selectedCategory, documents]);

  // --- API Functions ---
  const fetchCategoryData = async () => {
    try {
      const payload = {
        DataModelName: "SYNM_DMS_DOC_CATEGORIES",
        WhereCondition: "",
        Orderby: "",
      };
      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );
      let categories = Array.isArray(response)
        ? response
        : response?.data || response?.result || [];

      const moduleMap = {};
      categories.forEach((category) => {
        const moduleName = category.MODULE_NAME || "Other Modules";
        const categoryName = category.CATEGORY_NAME;
        if (!moduleMap[moduleName]) {
          moduleMap[moduleName] = {
            id: `module_${moduleName}`,
            name: moduleName,
            type: "folder",
            children: [],
            count: 0,
          };
        }
        const exists = moduleMap[moduleName].children.find(
          (c) => c.originalData?.CATEGORY_NAME === categoryName,
        );
        if (!exists) {
          moduleMap[moduleName].children.push({
            id: `category_${categoryName}_${moduleName}`,
            name: category.DISPLAY_NAME || categoryName,
            type: "folder",
            originalData: category,
            count: 0,
            children: [],
          });
        }
      });
      setModules(Object.values(moduleMap));
    } catch (err) {
      setError(err?.message || "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllDocuments = useCallback(async () => {
    if (!userData?.clientURL) return;
    try {
      const response = await callSoapService(
        userData.clientURL,
        "DMS_GetDocMaster_List",
        {
          WhereCondition: "",
          Orderby: "REF_SEQ_NO DESC",
          IncludeEmpImage: false,
        },
      );
      setDocuments(
        Array.isArray(response)
          ? response
          : response?.data || response?.result || [],
      );
    } catch (err) {
      console.error(err);
    }
  }, [userData]);

  const fetchDocumentDetails = async (refSeqNo) => {
    setLoadingDocumentDetails(true);
    try {
      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        {
          DataModelName: "synmview_dms_details_all",
          WhereCondition: `REF_SEQ_NO = ${refSeqNo}`,
          Orderby: "",
        },
      );
      setDocumentDetails(
        Array.isArray(response)
          ? response
          : response?.data || response?.result || [],
      );
    } finally {
      setLoadingDocumentDetails(false);
    }
  };

  const getDocumentsForCategory = useCallback(
    (catName) =>
      documents.filter((doc) => doc.DOC_RELATED_CATEGORY === catName),
    [documents],
  );

  const buildModulesWithDocuments = useMemo(() => {
    return modules.map((mod) => {
      const modChildren = mod.children.map((cat) => ({
        ...cat,
        count: getDocumentsForCategory(cat.originalData?.CATEGORY_NAME).length,
      }));
      return {
        ...mod,
        children: modChildren,
        count: modChildren.reduce((acc, curr) => acc + curr.count, 0),
      };
    });
  }, [modules, documents, getDocumentsForCategory]);

  const filterData = () => {
    let filtered = [...buildModulesWithDocuments];
    if (selectedModule !== "all")
      filtered = filtered.filter((m) => m.name === selectedModule);
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered
        .map((mod) => ({
          ...mod,
          children: mod.children.filter(
            (cat) =>
              cat.name.toLowerCase().includes(term) ||
              getDocumentsForCategory(cat.originalData?.CATEGORY_NAME).some(
                (d) => d.DOCUMENT_NO?.toLowerCase().includes(term),
              ),
          ),
        }))
        .filter((mod) => mod.children.length > 0);
    }
    setFilteredModules(filtered);
  };

  const toggle = (id) => {
    const next = new Set(expanded.has(id) ? [] : [id]);
    setExpanded(next);
    setSelectedCategory(null);
  };

  const handleViewDocs = async (doc) => {
    debugger;
    const key = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
    setFileLoadingStates((p) => ({ ...p, [key]: "view" }));
    try {
      const res = await axios.get(`${API_URI}/v1/documents`, {
        params: {
          user_id: userData.userEmail,
          organization_id: userData.domain,
          ref_seq_no: doc.REF_SEQ_NO,
        },
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      const target = res.data.items.find(
        (item) => item.source_filename === doc.DOC_NAME,
      );
      if (target) {
        const dlRes = await axios.get(
          `${API_URI}/v1/documents/${target.document_id}/download`,
          {
            params: {
              user_id: userData.userEmail,
            },
            headers: {
              "ngrok-skip-browser-warning": "true",
            },
          },
        );
        window.open(dlRes.data.download_url, "_self");
      }
    } catch (err) {
      alert("Download failed.");
    } finally {
      setFileLoadingStates((p) => {
        const n = { ...p };
        delete n[key];
        return n;
      });
    }
  };

  // const renderTreeItem = (item, isChild = false) => {
  //   const isExpanded = expanded.has(item.id);
  //   const isSelected = selectedCategory?.id === item.id;

  //   return (
  //     <div key={item.id} className="mb-1">
  //       <motion.div
  //         whileHover={{ x: 4 }}
  //         onClick={() =>
  //           isChild ? setSelectedCategory(item) : toggleModule(item.id)
  //         }
  //         className={`flex items-center gap-2 px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 group ${
  //           isSelected
  //             ? "bg-primary text-primary-foreground shadow-md"
  //             : "hover:bg-accent hover:text-accent-foreground text-muted-foreground"
  //         }`}
  //       >
  //         {!isChild && (
  //           <div className="text-muted-foreground/50">
  //             {isExpanded ? (
  //               <ChevronDown size={14} />
  //             ) : (
  //               <ChevronRight size={14} />
  //             )}
  //           </div>
  //         )}
  //         {isChild ? (
  //           <Folder
  //             size={14}
  //             className={
  //               isSelected ? "text-primary-foreground" : "text-blue-500"
  //             }
  //           />
  //         ) : (
  //           <Layers size={14} className="text-indigo-500" />
  //         )}
  //         <span
  //           className={`text-xs font-medium truncate flex-1 ${isSelected ? "text-white" : "text-foreground/80"}`}
  //         >
  //           {item.name}
  //         </span>
  //         {item.count > 0 && (
  //           <Badge
  //             variant={isSelected ? "outline" : "secondary"}
  //             className={`h-4 px-1.5 text-[10px] ${isSelected ? "border-white text-white" : ""}`}
  //           >
  //             {item.count}
  //           </Badge>
  //         )}
  //       </motion.div>

  //       <AnimatePresence>
  //         {isExpanded && !isChild && (
  //           <motion.div
  //             initial={{ height: 0, opacity: 0 }}
  //             animate={{ height: "auto", opacity: 1 }}
  //             exit={{ height: 0, opacity: 0 }}
  //             className="ml-4 mt-1 border-l border-muted pl-2 overflow-hidden"
  //           >
  //             {item.children.map((child) => renderTreeItem(child, true))}
  //           </motion.div>
  //         )}
  //       </AnimatePresence>
  //     </div>
  //   );
  // };

  const renderTreeItem = (item, isChild = false) => {
    const isExpanded = expanded.has(item.id);
    const isSelected = selectedCategory?.id === item.id;

    const handleClick = () => {
      if (isChild) {
        setSelectedCategory(item);
      } else {
        toggle(item.id); // ✅ correct function
      }
    };

    return (
      <div key={item.id} className="mb-1">
        <motion.div
          whileHover={{ x: 4 }}
          onClick={handleClick}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 group",
            isSelected
              ? "bg-blue-900 text-blue-500 shadow-md"
              : "hover:bg-accent hover:text-accent-foreground text-muted-foreground",
          )}
        >
          {/* Expand Arrow (Only for Modules) */}
          {!isChild && (
            <div className="text-muted-foreground/50">
              {isExpanded ? (
                <ChevronDown size={14} />
              ) : (
                <ChevronRight size={14} />
              )}
            </div>
          )}

          {/* Folder / Module Icon */}
          {isChild ? (
            <Folder
              size={14}
              className={cn(
                isSelected ? "text-primary-foreground" : "text-blue-500",
              )}
            />
          ) : (
            <Layers size={14} className="text-indigo-500" />
          )}

          {/* Name */}
          <span
            className={cn(
              "text-xs font-medium truncate flex-1",
              isSelected ? "text-white" : "text-foreground/80",
            )}
          >
            {item.name}
          </span>

          {/* Count Badge */}
          {item.count > 0 && (
            <Badge
              variant={isSelected ? "outline" : "secondary"}
              className={cn(
                "h-4 px-1.5 text-[10px]",
                isSelected && "border-white text-white",
              )}
            >
              {item.count}
            </Badge>
          )}
        </motion.div>

        {/* Children */}
        <AnimatePresence>
          {isExpanded && !isChild && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="ml-4 mt-1 border-l border-muted pl-2 overflow-hidden"
            >
              {item.children.map((child) => renderTreeItem(child, true))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  if (loading)
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center space-y-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative"
        >
          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
          <Loader2 className="w-12 h-12 animate-spin text-primary relative" />
        </motion.div>
        <div className="text-center space-y-2">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Optimizing your workspace
          </p>
          <p className="text-xs text-slate-400">
            Loading documents and categories...
          </p>
        </div>
      </div>
    );

  return (
    <TooltipProvider>
      <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 overflow-hidden text-slate-900 dark:text-slate-100">
        {/* Main Container - Fixed layout structure */}
        <div className="flex flex-1 overflow-hidden relative">
          {/* --- Collapsible Sidebar Navigation --- */}
          <AnimatePresence mode="wait">
            {isNavigatorOpen && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 280, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="relative flex-shrink-0 h-full border-r bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl flex flex-col overflow-hidden"
              >
                <div className="p-4 flex items-center justify-between border-b flex-shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-gradient-to-br from-primary to-primary/80 p-2 rounded-xl shadow-lg shadow-primary/20 flex-shrink-0"
                    >
                      <LayoutGrid className="w-4 h-4 text-white" />
                    </motion.div>
                    <div className="min-w-0">
                      <h1 className="text-sm font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent truncate">
                        iStreams DMS
                      </h1>
                      <p className="text-[10px] text-slate-400 truncate">
                        Document Management System
                      </p>
                    </div>
                  </div>
                </div>

                {/* Fixed ScrollArea with proper height calculation */}
                <ScrollArea className="flex-1 h-full min-h-0">
                  <div className="px-3 py-2 space-y-1">
                    {filteredModules.map((mod) => renderTreeItem(mod))}
                    {filteredModules.length === 0 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-12 text-center"
                      >
                        <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 mb-3">
                          <Inbox className="w-6 h-6 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                          No modules found
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Try adjusting your search
                        </p>
                      </motion.div>
                    )}
                  </div>
                </ScrollArea>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* --- Toggle Button when Navigator is Closed --- */}

          {/* --- Main Content Area - Fixed layout structure --- */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <motion.header
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="h-16 flex-shrink-0 border-b bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 flex items-center justify-between px-6 z-10"
            >
              {!isNavigatorOpen ? (
                // <motion.div
                //   initial={{ opacity: 0, x: -20 }}
                //   animate={{ opacity: 1, x: 0 }}
                //   className="absolute left-4 top-4 z-20"
                // >
                //   <Tooltip>
                //     <TooltipTrigger asChild>
                //       <Button
                //         variant="outline"
                //         size="icon"
                //         className="h-8 w-8 rounded-lg bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border shadow-lg"
                //         onClick={() => setIsNavigatorOpen(true)}
                //       >
                //         <PanelLeftOpen className="w-4 h-4" />
                //       </Button>
                //     </TooltipTrigger>
                //     <TooltipContent side="right">
                //       <p>Open navigator</p>
                //     </TooltipContent>
                //   </Tooltip>
                // </motion.div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 rounded-lg flex-shrink-0"
                      onClick={() => setIsNavigatorOpen(true)}
                    >
                      <PanelLeftOpen className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>Open navigator</p>
                  </TooltipContent>
                </Tooltip>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 rounded-lg flex-shrink-0"
                      onClick={() => setIsNavigatorOpen(false)}
                    >
                      <PanelLeftClose className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>Close navigator</p>
                  </TooltipContent>
                </Tooltip>
              )}
              <div className="flex items-center gap-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="hidden md:flex gap-3"
                >
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <Folder className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      Modules
                    </span>
                    <Badge
                      variant="secondary"
                      className="ml-1 text-[9px] px-1.5 flex-shrink-0"
                    >
                      {modules.length}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <FileText className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      Documents
                    </span>
                    <Badge
                      variant="secondary"
                      className="ml-1 text-[9px] px-1.5 flex-shrink-0"
                    >
                      {documents.length}
                    </Badge>
                  </div>
                </motion.div>
              </div>

              <div className="flex items-center gap-3">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative group"
                >
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 transition-colors group-focus-within:text-primary flex-shrink-0" />
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Quick search documents..."
                    className="h-9 w-40 lg:w-72 pl-9 text-xs bg-slate-100/80 dark:bg-slate-800/80 border-0 focus-visible:ring-1 focus-visible:ring-primary rounded-lg transition-all"
                  />
                  {searchTerm && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0 }}
                    >
                      <X
                        onClick={() => setSearchTerm("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 cursor-pointer text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
                      />
                    </motion.div>
                  )}
                </motion.div>

                <Select
                  value={selectedModule}
                  onValueChange={setSelectedModule}
                >
                  <SelectTrigger className="h-9 w-36 text-xs border-0 bg-slate-100/80 dark:bg-slate-800/80 rounded-lg">
                    <SelectValue placeholder="All Modules" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>All Systems</span>
                      </div>
                    </SelectItem>
                    {modules.map((m) => (
                      <SelectItem key={m.id} value={m.name}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </motion.header>

            {/* --- Content Area with Fixed Scroll --- */}
            <section className="flex-1 flex flex-col min-h-0 bg-slate-50 dark:bg-gray-950 overflow-hidden">
              <ScrollArea className="h-full w-full">
                <div className="p-6 lg:p-8 max-w-7xl mx-auto w-full">
                  <AnimatePresence mode="wait">
                    {selectedDocument ? (
                      <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.3 }}
                        key="doc-detail"
                      >
                        <div className="flex items-center gap-4 mb-8">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Button
                              variant="outline"
                              size="icon"
                              className="rounded-full h-9 w-9 border-2 flex-shrink-0"
                              onClick={() => setSelectedDocument(null)}
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </Button>
                          </motion.div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-3 mb-1">
                              <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent truncate">
                                {selectedDocument.DOCUMENT_NO}
                              </h2>
                              <Badge
                                variant="outline"
                                className="text-xs flex-shrink-0"
                              >
                                Active
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Hash className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">
                                  Reference: {selectedDocument.REF_SEQ_NO}
                                </span>
                              </span>
                              <span className="flex items-center gap-1 flex-shrink-0">
                                <Clock className="w-3 h-3 flex-shrink-0" />
                                <span className="whitespace-nowrap">
                                  Updated:{" "}
                                  {getRelativeTime(selectedDocument.ENT_DATE)}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>

                        {loadingDocumentDetails ? (
                          <div className="flex flex-col items-center justify-center py-32 space-y-4">
                            <motion.div
                              animate={{
                                rotate: 360,
                              }}
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                                ease: "linear",
                              }}
                            >
                              <Loader2 className="w-10 h-10 text-primary/50" />
                            </motion.div>
                            <span className="text-sm text-slate-400">
                              Loading document versions...
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-6">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                <FileCheck className="w-4 h-4 flex-shrink-0" />
                                <span>
                                  Document Versions (
                                  {documentDetails?.length || 0})
                                </span>
                              </h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                              {documentDetails?.map((doc, idx) => {
                                const key = `${doc.REF_SEQ_NO}-${doc.SERIAL_NO}`;
                                const isDownloading = fileLoadingStates[key];
                                return (
                                  <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    whileHover={{ y: -4, scale: 1.02 }}
                                    key={key}
                                    className="group relative p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
                                  >
                                    <div className="absolute top-3 right-3">
                                      <Badge
                                        variant="secondary"
                                        className="text-[9px] px-2 py-0"
                                      >
                                        {doc.SERIAL_NO}
                                      </Badge>
                                    </div>

                                    <div className="flex items-start gap-4">
                                      <div className="p-3 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 flex-shrink-0">
                                        <img
                                          src={getFileIcon(
                                            doc.DOC_EXT ||
                                              doc.DOC_NAME.split(".").pop(),
                                          )}
                                          className="w-8 h-8"
                                          alt="ext"
                                        />
                                      </div>

                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold truncate leading-tight mb-1">
                                          {doc.DOC_NAME}
                                        </p>
                                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                          <span className="flex items-center gap-1">
                                            <Tag className="w-2.5 h-2.5 flex-shrink-0" />
                                            <span className="truncate">
                                              {doc.DOC_EXT ||
                                                doc.DOC_NAME.split(".").pop()}
                                            </span>
                                          </span>

                                          <span className="whitespace-nowrap">
                                            {doc.FILE_SIZE || ""}
                                          </span>
                                          <div className="flex items-end justify-end">
                                            <Tooltip>
                                              <TooltipTrigger asChild>
                                                <Button
                                                  size="icon"
                                                  variant="ghost"
                                                  className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors flex-shrink-0"
                                                  onClick={() =>
                                                    handleViewDocs(doc)
                                                  }
                                                  disabled={isDownloading}
                                                >
                                                  {isDownloading ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                  ) : (
                                                    <Download className="w-4 h-4" />
                                                  )}
                                                </Button>
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                <p>Download document</p>
                                              </TooltipContent>
                                            </Tooltip>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </motion.div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    ) : selectedCategory ? (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        key="cat-view"
                      >
                        <div className="mb-8 flex items-end justify-between">
                          <div className="min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
                                <FolderOpen className="w-5 h-5 text-primary" />
                              </div>
                              <h2 className="text-2xl font-bold tracking-tight truncate">
                                {selectedCategory.name}
                              </h2>
                            </div>
                            <p className="text-sm text-slate-500 ml-10">
                              {selectedCategoryDocuments.length} document
                              {selectedCategoryDocuments.length !== 1
                                ? "s"
                                : ""}{" "}
                              available
                            </p>
                          </div>

                          {selectedCategory.originalData?.DESCRIPTION && (
                            <Badge
                              variant="secondary"
                              className="text-xs flex-shrink-0 ml-4"
                            >
                              {selectedCategory.originalData.DESCRIPTION}
                            </Badge>
                          )}
                        </div>

                        {selectedCategoryDocuments.length === 0 ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="py-32 flex flex-col items-center justify-center text-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800"
                          >
                            <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
                              <Inbox className="w-12 h-12 text-slate-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              No documents found
                            </h3>
                            <p className="text-sm text-slate-400 max-w-[200px]">
                              This category doesn't have any documents yet
                            </p>
                          </motion.div>
                        ) : (
                          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                            {selectedCategoryDocuments.map((doc, i) => (
                              <motion.div
                                key={doc.REF_SEQ_NO}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.03 }}
                                whileHover={{ y: -4, scale: 1.02 }}
                                onClick={() => {
                                  setSelectedDocument(doc);
                                  fetchDocumentDetails(doc.REF_SEQ_NO);
                                }}
                                className="group relative p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 cursor-pointer"
                              >
                                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 rounded-lg"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedDocumentForPermissions(
                                            doc,
                                          );
                                          setPermissionsDialogOpen(true);
                                        }}
                                      >
                                        <ShieldCheck className="w-3.5 h-3.5 text-slate-400 hover:text-primary transition-colors" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Manage permissions</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </div>

                                <div className="flex items-start gap-4 mb-4">
                                  <div className="p-3 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 flex-shrink-0">
                                    <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h3 className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                                      {doc.DOCUMENT_NO}
                                    </h3>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-[9px] text-slate-400 truncate">
                                        ID: {doc.REF_SEQ_NO}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed min-h-[2.5rem]">
                                  {doc.DOCUMENT_DESCRIPTION || (
                                    <span className="italic text-slate-400">
                                      No description provided
                                    </span>
                                  )}
                                </p>

                                <div className="mt-4 pt-4 border-t border-slate-300 dark:border-slate-800 flex items-center justify-between">
                                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                    <span className="whitespace-nowrap">
                                      Updated {getRelativeTime(doc.ENT_DATE)}
                                    </span>
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <Badge
                                      className={`text-[9px] px-1.5 py-1 rounded-full flex-shrink-0 ${
                                        doc.VERIFIED_BY
                                          ? "bg-green-200 text-green-500"
                                          : "bg-red-200 text-red-500"
                                      }`}
                                    >
                                      {doc.VERIFIED_BY
                                        ? "VERIFIED"
                                        : "NOT VERIFIED"}
                                    </Badge>
                                    <motion.div
                                      animate={{ x: 0 }}
                                      whileHover={{ x: 4 }}
                                    >
                                      <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                    </motion.div>
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="h-[70vh] flex flex-col items-center justify-center text-center"
                      >
                        <motion.div
                          animate={{
                            y: [0, -10, 0],
                          }}
                          transition={{
                            duration: 4,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="relative mb-8"
                        >
                          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full" />
                          <div className="relative p-6 rounded-full bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
                            <FolderOpen className="w-16 h-16 text-primary/60" />
                          </div>
                        </motion.div>

                        <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-500 dark:from-slate-300 dark:to-slate-500 bg-clip-text text-transparent mb-2">
                          Welcome to DMS Navigator
                        </h2>
                        <p className="text-sm text-slate-400 max-w-[320px] mb-6">
                          Select a category from the navigator to browse and
                          manage your documents
                        </p>

                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <div className="flex items-center gap-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                            <Folder className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>{modules.length} Modules</span>
                          </div>
                          <div className="flex items-center gap-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                            <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>{documents.length} Documents</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollArea>
            </section>
          </div>
        </div>

        {/* --- Permissions Dialog --- */}
        <AnimatePresence>
          {permissionsDialogOpen && (
            <UserPermissionsDialog
              isOpen={permissionsDialogOpen}
              onClose={() => {
                setPermissionsDialogOpen(false);
                setSelectedDocumentForPermissions(null);
              }}
              document={selectedDocumentForPermissions}
            />
          )}
        </AnimatePresence>
      </div>
    </TooltipProvider>
  );
};

export default TreeView;
