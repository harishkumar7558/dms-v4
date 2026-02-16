// import AccessDenied from "@/components/AccessDenied";
// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import {
//   Command,
//   CommandEmpty,
//   CommandGroup,
//   CommandInput,
//   CommandItem,
//   CommandList,
// } from "@/components/ui/command";
// import { Label } from "@/components/ui/label";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { useAuth } from "@/contexts/AuthContext";
// import { useToast } from "@/hooks/use-toast";
// import { cn } from "@/lib/utils";
// import { callSoapService } from "@/api/callSoapService";
// import { convertDataModelToStringData } from "@/utils/dataModelConverter";
// import {
//   Check,
//   CheckSquare,
//   ChevronDown,
//   ChevronRight,
//   ChevronsUpDown,
//   Square,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

// const TreeNode = ({
//   node,
//   level = 0,
//   onSelect,
//   onRemove,
//   isRemovable = false,
//   selectedItems = [],
//   useCheckbox = false,
//   onSelectAll = null,
// }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const hasChildren = node.children && node.children.length > 0;
//   const isSelected = selectedItems.some((item) => item.id === node.id);

//   const areAllChildrenSelected =
//     hasChildren &&
//     node.children.every((child) => {
//       if (!child.children || child.children.length === 0) {
//         return selectedItems.some((item) => item.id === child.id);
//       }

//       return checkAllChildrenSelected(child, selectedItems);
//     });

//   function checkAllChildrenSelected(node, selectedItems) {
//     if (!node.children || node.children.length === 0) {
//       return selectedItems.some((item) => item.id === node.id);
//     }

//     return node.children.every((child) => {
//       if (!child.children || child.children.length === 0) {
//         return selectedItems.some((item) => item.id === child.id);
//       }
//       return checkAllChildrenSelected(child, selectedItems);
//     });
//   }

//   const getAllLeafNodes = (node) => {
//     let leafNodes = [];

//     if (!node.children || node.children.length === 0) {
//       if (node.type === "Form") {
//         return [node];
//       }
//       return [];
//     }

//     node.children.forEach((child) => {
//       leafNodes = [...leafNodes, ...getAllLeafNodes(child)];
//     });

//     return leafNodes;
//   };

//   const handleCheckboxClick = (e) => {
//     e.stopPropagation();

//     if (hasChildren) {
//       const allLeafNodes = getAllLeafNodes(node);
//       if (areAllChildrenSelected) {
//         if (isRemovable) {
//           onSelectAll(allLeafNodes, false); // This will call handleRemoveMultipleSelectedForms
//         } else {
//           onSelectAll(allLeafNodes, false); // This will call handleBulkFormsSelection
//         }
//       } else {
//         if (isRemovable) {
//           onSelectAll(allLeafNodes, false); // For removal, we always want to remove
//         } else {
//           onSelectAll(allLeafNodes, true); // For selection, we want to add
//         }
//       }
//     } else if (isRemovable) {
//       onRemove(node); // Call onRemove for single form removal
//     } else if (onSelect) {
//       onSelect(node);
//     }
//   };

//   return (
//     <div>
//       <div
//         className={cn(
//           "flex cursor-pointer select-none items-center rounded-sm px-2 py-1",
//           level > 0 && "ml-4",
//           areAllChildrenSelected && hasChildren && "font-medium"
//         )}
//         onClick={() => {
//           if (hasChildren) {
//             setIsOpen(!isOpen);
//           } else if (onSelect && !useCheckbox) {
//             onSelect(node);
//           }
//         }}
//       >
//         {hasChildren ? (
//           <div className="mr-1">
//             {isOpen ? (
//               <ChevronDown className="h-4 w-4" />
//             ) : (
//               <ChevronRight className="h-4 w-4" />
//             )}
//           </div>
//         ) : (
//           <div className="w-5"></div>
//         )}

//         {useCheckbox && (
//           <div
//             className="mr-2 flex cursor-pointer items-center justify-center"
//             onClick={handleCheckboxClick}
//           >
//             {hasChildren ? (
//               areAllChildrenSelected ? (
//                 <CheckSquare className="h-4 w-4 text-primary" />
//               ) : (
//                 <Square className="h-4 w-4" />
//               )
//             ) : isSelected ? (
//               <CheckSquare className="h-4 w-4 text-primary" />
//             ) : (
//               <Square className="h-4 w-4" />
//             )}
//           </div>
//         )}

//         <span
//           className={cn(
//             "flex-grow text-xs",
//             !hasChildren && !useCheckbox && "ml-1"
//           )}
//         >
//           {node.label}
//         </span>

//         {!hasChildren && !isRemovable && isSelected && !useCheckbox && (
//           <Check className="h-4 w-4 text-green-500" />
//         )}
//       </div>

//       {isOpen && hasChildren && (
//         <div>
//           {node.children.map((childNode, index) => (
//             <TreeNode
//               key={`${childNode.id}-${index}`}
//               node={childNode}
//               level={level + 1}
//               onSelect={onSelect}
//               onRemove={onRemove}
//               isRemovable={isRemovable}
//               selectedItems={selectedItems}
//               useCheckbox={useCheckbox}
//               onSelectAll={onSelectAll}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// const TreeView = ({
//   data,
//   onSelect,
//   onRemove,
//   isRemovable = false,
//   selectedItems = [],
//   useCheckbox = false,
//   onSelectAll = null,
//   isSelectAllMode = false,
// }) => {
//   return (
//     <div>
//       {data.map((node, index) => (
//         <TreeNode
//           key={`${node.id}-${index}`}
//           node={node}
//           onSelect={onSelect}
//           onRemove={onRemove}
//           isRemovable={isRemovable}
//           selectedItems={selectedItems}
//           useCheckbox={useCheckbox}
//           onSelectAll={onSelectAll}
//           isSelectAllMode={isSelectAllMode}
//         />
//       ))}
//     </div>
//   );
// };

// export const UserAccessRightsPage = () => {
//   const [userDetails, setUserDetails] = useState({ USER_NAME: "" });
//   const [usersList, setUsersList] = useState([]);
//   const [userRoles, setUserRoles] = useState([]);

//   const [openUserPopover, setOpenUserPopover] = useState(false);
//   const [userSearchInput, setUserSearchInput] = useState("");

//   const [loadingUsers, setLoadingUsers] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [saving, setSaving] = useState(false);

//   const [formsList, setFormsList] = useState([]);
//   const [loadingForms, setLoadingForms] = useState(false);
//   const [treeData, setTreeData] = useState([]);
//   const [filteredTreeData, setFilteredTreeData] = useState([]);
//   const [selectedForms, setSelectedForms] = useState([]);
//   const [assignedFormsTreeData, setAssignedFormsTreeData] = useState([]);

//   const { toast } = useToast();
//   const { openDialog } = useGlobalDialog();
//   const { userData } = useAuth();

//   useEffect(() => {
//     fetchUsersData();
//     fetchFormsData();
//   }, [userData?.clientURL]);

//   useEffect(() => {
//     if (formsList.length > 0) {
//       const treeStructure = [],
//         moduleMap = {};

//       formsList.forEach((form) => {
//         if (!moduleMap[form.MODULE_NAME]) {
//           moduleMap[form.MODULE_NAME] = {
//             id: `module-${form.MODULE_NAME}`,
//             label: form.MODULE_NAME,
//             children: {},
//           };
//         }

//         const formTypes = moduleMap[form.MODULE_NAME].children;
//         if (!formTypes[form.FORM_TYPE]) {
//           formTypes[form.FORM_TYPE] = {
//             id: `type-${form.MODULE_NAME}-${form.FORM_TYPE}`,
//             label: form.FORM_TYPE,
//             children: [],
//           };
//         }

//         formTypes[form.FORM_TYPE].children.push({
//           id: form.FORM_NAME,
//           label: form.DESCRIPTION || form.FORM_NAME,
//           formData: form,
//           type: "Form",
//         });
//       });

//       Object.values(moduleMap).forEach((module) => {
//         const moduleNode = { id: module.id, label: module.label, children: [] };

//         Object.values(module.children).forEach((formType) => {
//           moduleNode.children.push(formType);
//         });

//         treeStructure.push(moduleNode);
//       });

//       setTreeData(treeStructure);
//       setFilteredTreeData(treeStructure);
//     }
//   }, [formsList]);

//   useEffect(() => {
//     if (treeData.length > 0) {
//       const filterFormsNotSelected = (tree) => {
//         return tree
//           .map((moduleNode) => {
//             const newModuleNode = { ...moduleNode };

//             if (newModuleNode.children && newModuleNode.children.length > 0) {
//               newModuleNode.children = newModuleNode.children
//                 .map((formTypeNode) => {
//                   const newFormTypeNode = { ...formTypeNode };

//                   if (
//                     newFormTypeNode.children &&
//                     newFormTypeNode.children.length > 0
//                   ) {
//                     newFormTypeNode.children = newFormTypeNode.children.filter(
//                       (formNode) =>
//                         !selectedForms.some(
//                           (selectedForm) => selectedForm.id === formNode.id
//                         )
//                     );
//                   }

//                   return newFormTypeNode;
//                 })
//                 .filter(
//                   (formTypeNode) =>
//                     formTypeNode.children && formTypeNode.children.length > 0
//                 );
//             }

//             return newModuleNode.children && newModuleNode.children.length > 0
//               ? newModuleNode
//               : null;
//           })
//           .filter(Boolean);
//       };

//       setFilteredTreeData(filterFormsNotSelected(treeData));
//     }
//   }, [selectedForms, treeData]);

//   useEffect(() => {
//     if (selectedForms.length > 0) {
//       const moduleMap = {};

//       selectedForms.forEach((form) => {
//         const MODULE_NAME = form.formData.MODULE_NAME;
//         const FORM_TYPE = form.formData.FORM_TYPE || "General";

//         if (!moduleMap[MODULE_NAME]) {
//           moduleMap[MODULE_NAME] = {
//             id: `assigned-module-${MODULE_NAME}`,
//             label: MODULE_NAME,
//             children: {},
//           };
//         }

//         const formTypes = moduleMap[MODULE_NAME].children;
//         if (!formTypes[FORM_TYPE]) {
//           formTypes[FORM_TYPE] = {
//             id: `assigned-type-${MODULE_NAME}-${FORM_TYPE}`,
//             label: FORM_TYPE,
//             children: [],
//           };
//         }

//         formTypes[FORM_TYPE].children.push({
//           id: form.id,
//           label: form.label,
//           formData: form.formData,
//           type: "Form",
//         });
//       });

//       const assignedTreeStructure = [];
//       Object.values(moduleMap).forEach((module) => {
//         const moduleNode = { id: module.id, label: module.label, children: [] };

//         Object.values(module.children).forEach((FORM_TYPE) => {
//           moduleNode.children.push(FORM_TYPE);
//         });

//         assignedTreeStructure.push(moduleNode);
//       });

//       setAssignedFormsTreeData(assignedTreeStructure);
//     } else {
//       setAssignedFormsTreeData([]);
//     }
//   }, [selectedForms]);

//   const fetchUsersData = async () => {
//     setLoadingUsers(true);
//     try {
//       const payload = {
//         DataModelName: "USER_MASTER",
//         WhereCondition: "",
//         Orderby: "USER_NAME",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload
//       );

//       const formattedUsers = Array.isArray(response)
//         ? response
//             .map((user) => ({
//               USER_NAME: user.USER_NAME?.trim(),
//             }))
//             .filter((user) => user.USER_NAME)
//         : [];
//       setUsersList(formattedUsers);
//     } catch (error) {

//       openDialog({
//         title: "Error fetching users",
//         description: error.message,
//         destructive: true,
//       });
//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   const fetchUserRoles = async (USER_NAME) => {
//     if (!USER_NAME) {
//       setUserRoles([]);
//       return;
//     }

//     try {
//       const payload = {
//         DataModelName: "general_roles_users",
//         WhereCondition: `USER_NAME = '${USER_NAME}'`,
//         Orderby: "ROLE_ID",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload
//       );

//       if (!Array.isArray(response) || response.length === 0) {
//         setUserRoles([]);
//         return;
//       }

//       const ROLE_ID = response.map((role) => `'${role.ROLE_ID}'`).join(",");

//       const masterRolesPayload = {
//         DataModelName: "general_roles_master",
//         WhereCondition: `ROLE_ID IN (${ROLE_ID})`,
//         Orderby: "ROLE_ID",
//       };

//       const masterRolesResponse = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         masterRolesPayload
//       );

//       if (Array.isArray(masterRolesResponse)) {
//         const combinedRoles = response.map((userRole) => {
//           const masterRole = masterRolesResponse.find(
//             (mr) => mr.ROLE_ID === userRole.ROLE_ID
//           );
//           return {
//             ROLE_ID: userRole.ROLE_ID,
//             USER_NAME: userRole.USER_NAME,
//             ROLE_NAME: masterRole?.ROLE_NAME || "N/A",
//             ROLE_DESCRIPTION:
//               masterRole?.ROLE_DESCRIPTION || "No description available",
//           };
//         });
//         setUserRoles(combinedRoles);
//       } else {
//         setUserRoles([]);
//       }
//     } catch (error) {

//         openDialog({
//           title: "Error fetching user roles",
//           description: error.message,
//           destructive: true,
//         })
//       setUserRoles([]);
//     }
//   };

//   const fetchFormsData = async () => {
//     setLoadingForms(true);
//     try {
//       const payload = {
//         DataModelName: "FORMS_MASTER",
//         WhereCondition: "MODULE_NAME = 'DMS'",
//         Orderby: "MODULE_NAME, FORM_TYPE",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload
//       );

//       setFormsList(response);
//     } catch (error) {
//       setFormsList([]);

//       openDialog({
//         title: "Error fetching forms",
//         description: error.message || "Failed to fetch forms master data",
//         destructive: true,
//       })
//     } finally {
//       setLoadingForms(false);
//     }
//   };

//   const fetchUserFormAccess = async (userName) => {
//     if (!userName) {
//       setSelectedForms([]);
//       return;
//     }

//     setLoading(true);
//     try {
//       const rightRequestPayload = {
//         DataModelName: "USER_RIGHTS",
//         WhereCondition: `USER_NAME = '${userName}'`,
//         Orderby: "MODULE_NAME, FORM_NAME",
//       };

//       const rightsResponse = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         rightRequestPayload
//       );

//       if (!Array.isArray(rightsResponse)) {
//         setSelectedForms([]);
//         setLoading(false);
//         return;
//       }

//       const formItems = rightsResponse.map((right) => ({
//         id: right.FORM_NAME,
//         label: right.FORM_NAME,
//         formData: {
//           MODULE_NAME: right.MODULE_NAME || "",
//           FORM_NAME: right.FORM_NAME,
//           DESCRIPTION: right.FORM_NAME,
//           FORM_TYPE: right.FORM_TYPE || "",
//         },
//       }));

//       try {
//         const formNames = rightsResponse
//           .map((right) => `'${right.FORM_NAME}'`)
//           .join(",");
//         if (formNames) {
//           const formsRequestData = {
//             DataModelName: "FORMS_MASTER",
//             WhereCondition: `FORM_NAME IN (${formNames})`,
//             Orderby: "MODULE_NAME, FORM_NAME",
//           };

//           const formsResponse = await callSoapService(
//             userData.clientURL,
//             "DataModel_GetData",
//             formsRequestData
//           );

//           if (Array.isArray(formsResponse)) {
//             const updatedFormItems = formItems.map((item) => {
//               const formDetails =
//                 formsResponse.find((f) => f.FORM_NAME === item.id) || {};
//               return {
//                 ...item,
//                 label: formDetails.DESCRIPTION || item.label,
//                 formData: {
//                   ...item.formData,
//                   DESCRIPTION:
//                     formDetails.DESCRIPTION || item.formData.DESCRIPTION,
//                   FORM_TYPE: formDetails.FORM_TYPE || item.formData.FORM_TYPE,
//                 },
//               };
//             });
//             setSelectedForms(updatedFormItems);
//           } else {
//             setSelectedForms(formItems);
//           }
//         } else {
//           setSelectedForms([]);
//         }
//       } catch (error) {
//         console.error("Error fetching form details from FORMS_MASTER:", error);
//         setSelectedForms(formItems);
//       }
//     } catch (error) {
//       console.error("Error fetching user form access:", error);

//       openDialog({
//         title: `Access rights`,
//         description: "Failed to fetch form access rights for this user",
//         destructive: true,
//       })
//       setSelectedForms([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleUserSelect = (user) => {
//     setUserDetails({ USER_NAME: user.USER_NAME });
//     setOpenUserPopover(false);
//     fetchUserRoles(user.USER_NAME);
//     fetchUserFormAccess(user.USER_NAME);
//   };

//   const handleFormSelect = (node) => {
//     const isAlreadySelected = selectedForms.some((form) => form.id === node.id);

//     if (!isAlreadySelected) {
//       setSelectedForms((prev) => [...prev, node]);
//     } else {

//       openDialog({
//         title: "Info",
//         description: "This form is already selected",
//       })
//     }
//   };

//   const handleBulkFormsSelection = (forms, shouldSelect) => {
//     if (shouldSelect) {
//       const formsToAdd = forms.filter(
//         (form) =>
//           !selectedForms.some((selectedForm) => selectedForm.id === form.id)
//       );

//       if (formsToAdd.length > 0) {
//         setSelectedForms((prev) => [...prev, ...formsToAdd]);

//         openDialog({
//           title: "Forms added",
//           description: `${formsToAdd.length} forms added to selection`,
//         })
//       }
//     } else {
//       setSelectedForms((prev) =>
//         prev.filter(
//           (selectedForm) => !forms.some((form) => form.id === selectedForm.id)
//         )
//       );

//       openDialog({
//         title: "Forms removed",
//         description: `${forms.length} forms removed from selection`,
//       })
//     }
//   };

//   const handleRemoveSelectedForm = async (node) => {
//     try {
//       setSelectedForms((prev) => prev.filter((form) => form.id !== node.id));

//       openDialog({
//         title: "Form removed",
//         description: `${node.label} removed from selection`,
//       })

//       if (userDetails.USER_NAME) {
//         try {
//           const payload = {
//             UserName: userData.currentUserLogin,
//             DataModelName: "USER_RIGHTS",
//             WhereCondition: `USER_NAME = '${userDetails.USER_NAME}' AND FORM_NAME = '${node.id}'`,
//           };

//           const response = await callSoapService(
//             userData.clientURL,
//             "DataModel_DeleteData",
//             payload
//           );
//         } catch (err) {
//           console.error("Error removing from database:", err);
//         }
//       }
//     } catch (error) {
//       console.error("Error removing form:", error);

//       openDialog({
//         title: "Error removing form",
//         description: error.message || "Failed to remove form access",
//         destructive: true,
//       })
//     }
//   };

//   const handleRemoveMultipleSelectedForms = async (forms) => {
//     try {
//       setSelectedForms((prev) =>
//         prev.filter(
//           (selectedForm) => !forms.some((form) => form.id === selectedForm.id)
//         )
//       );

//       openDialog({
//         title: "Forms removed",
//         description: `${forms.length} forms removed from selection`,
//       })

//       if (userDetails.USER_NAME) {
//         for (const node of forms) {
//           try {
//             const payload = {
//               UserName: userData.currentUserLogin,
//               DataModelName: "USER_RIGHTS",
//               WhereCondition: `USER_NAME = '${userDetails.USER_NAME}' AND FORM_NAME = '${node.id}'`,
//             };

//             const response = await callSoapService(
//               userData.clientURL,
//               "DataModel_DeleteData",
//               payload
//             );
//           } catch (err) {
//             console.error(`Error removing form ${node.id} from database:`, err);
//           }
//         }
//       }
//     } catch (error) {
//       console.error("Error removing multiple forms:", error);

//       openDialog({
//         title: "Error removing forms",
//         description: error.message || "Failed to remove form access rights",
//         destructive: true,
//       })
//     }
//   };

//   const handleSave = async () => {
//     if (!userDetails.USER_NAME || selectedForms.length === 0) {

//       openDialog({
//         title: "Validation Error",
//         description: "Please select both a user and at least one rights item",
//         destructive: true,
//       })
//       return;
//     }

//     setSaving(true);
//     try {
//       const payload = {
//         DataModelName: "USER_RIGHTS",
//         WhereCondition: `USER_NAME = '${userDetails.USER_NAME}'`,
//         Orderby: "",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload
//       );

//       const existingForms = Array.isArray(response)
//         ? response.map((right) => right.FORM_NAME)
//         : [];

//       for (const form of selectedForms) {
//         if (existingForms.includes(form.id)) {
//           continue;
//         }

//         const formAccessData = {
//           USER_NAME: userDetails.USER_NAME,
//           MODULE_NAME: form.formData.MODULE_NAME || "General",
//           FORM_NAME: form.id,
//           CAN_VIEW_ALLCOLUMNS: null,
//         };

//         const data = convertDataModelToStringData(
//           "USER_RIGHTS",
//           formAccessData
//         );

//         const payload = {
//           UserName: userData.userEmail,
//           DModelData: data,
//         };

//         const response = await callSoapService(
//           userData.clientURL,
//           "DataModel_SaveData",
//           payload
//         );

//         if (
//           response === null ||
//           response === undefined ||
//           (typeof response === "object" && saveResponse.error)
//         ) {
//           throw new Error(
//             `Failed to save form ${form.label} to user ${userDetails.USER_NAME}`
//           );
//         }
//       }

//       await fetchUserFormAccess(userDetails.USER_NAME);

//       openDialog({
//         title: "Success",
//         description: `Saved rights items to user ${userDetails.USER_NAME}`,
//       })
//     } catch (error) {
//       console.error("Save error:", error);

//       openDialog({
//         title: "Save failed",
//         description: error.message || "Failed to save user access rights",
//         destructive: true,
//       })
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleCancel = () => {
//     setUserDetails({ USER_NAME: "" });
//     setUserRoles([]);
//     setSelectedForms([]);
//   };

//   const isUserSelected = !!userDetails.USER_NAME;

//   return (
//     <div className="flex flex-col gap-4">
//       {!userData?.isAdmin ? (
//         <AccessDenied />
//       ) : (
//         <>
//           <div className="grid grid-cols-1 gap-2 md:grid-cols-1 lg:grid-cols-3">
//             {/* User Details */}
//             <Card className="h-[calc(100vh-21vh)] flex flex-col p-4">
//               <Label className="mb-2 text-xs font-semibold">Select User</Label>
//               <Popover open={openUserPopover} onOpenChange={setOpenUserPopover}>
//                 <PopoverTrigger asChild>
//                   <Button
//                     variant="outline"
//                     role="combobox"
//                     className="w-full justify-between text-left font-normal"
//                   >
//                     {userDetails.USER_NAME || "Select user"}
//                     <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
//                   </Button>
//                 </PopoverTrigger>
//                 <PopoverContent className="z-50 h-[200px] w-[var(--radix-popover-trigger-width)] p-0">
//                   <Command>
//                     <CommandInput
//                       placeholder="Search user"
//                       value={userSearchInput}
//                       onValueChange={setUserSearchInput}
//                     />
//                     <CommandList>
//                       <CommandEmpty>No users found.</CommandEmpty>
//                       <CommandGroup>
//                         {loadingUsers ? (
//                           <div className="p-4 text-center text-sm text-muted-foreground">
//                             Loading users...
//                           </div>
//                         ) : (
//                           usersList
//                             .filter((user) =>
//                               user.USER_NAME.toLowerCase().includes(
//                                 userSearchInput.toLowerCase()
//                               )
//                             )
//                             .map((user) => (
//                               <CommandItem
//                                 key={`user-${user.USER_NAME}`}
//                                 value={user.USER_NAME}
//                                 onSelect={() => handleUserSelect(user)}
//                               >
//                                 {user.USER_NAME}
//                                 <Check
//                                   className={cn(
//                                     "ml-auto h-4 w-4",
//                                     userDetails.USER_NAME === user.USER_NAME
//                                       ? "opacity-100"
//                                       : "opacity-0"
//                                   )}
//                                 />
//                               </CommandItem>
//                             ))
//                         )}
//                       </CommandGroup>
//                     </CommandList>
//                   </Command>
//                 </PopoverContent>
//               </Popover>

//               <div className="mt-1">
//                 <Label className="mb-2 text-xs font-semibold">
//                   Assigned Roles
//                 </Label>
//                 <div className="rounded-md border dark:border-gray-800">
//                   <Table>
//                     <ScrollArea
//                       className={userRoles.length > 4 ? "h-[278px]" : "h-auto"}
//                     >
//                       <TableHeader
//                         className={
//                           userRoles.length > 4
//                             ? "sticky top-0 z-10 bg-background"
//                             : ""
//                         }
//                       >
//                         <TableRow className="dark:border-gray-800">
//                           <TableHead className="text-xs">Role Name</TableHead>
//                           <TableHead className="text-xs">Description</TableHead>
//                         </TableRow>
//                       </TableHeader>
//                       <TableBody>
//                         {userRoles.length > 0 ? (
//                           userRoles.map((role, index) => (
//                             <TableRow
//                               key={index}
//                               className="dark:border-gray-800"
//                             >
//                               <TableCell className="text-xs">
//                                 {role.ROLE_NAME}
//                               </TableCell>
//                               <TableCell className="text-xs">
//                                 {role.ROLE_DESCRIPTION || "N/A"}
//                               </TableCell>
//                             </TableRow>
//                           ))
//                         ) : (
//                           <TableRow>
//                             <TableCell
//                               colSpan={2}
//                               className="py-4 text-center text-muted-foreground"
//                             >
//                               {userDetails.USER_NAME
//                                 ? "No roles assigned to this user."
//                                 : "Select a user to view roles."}
//                             </TableCell>
//                           </TableRow>
//                         )}
//                       </TableBody>
//                     </ScrollArea>
//                   </Table>
//                 </div>
//               </div>
//             </Card>

//             {/* Add Access Rights */}
//             <Card
//               className={`flex flex-col p-4 ${
//                 !isUserSelected ? "pointer-events-none opacity-50" : ""
//               }`}
//             >
//               <Label className="mb-2 text-xs font-semibold">
//                 Add Access Rights
//               </Label>
//               <div className="h-[350px] overflow-hidden rounded-md border dark:border-gray-800">
//                 {loadingForms ? (
//                   <div className="flex h-full w-full items-center justify-center p-2">
//                     <span className="text-sm text-muted-foreground">
//                       Loading forms...
//                     </span>
//                   </div>
//                 ) : filteredTreeData.length > 0 ? (
//                   <ScrollArea className="h-full w-full p-2">
//                     <TreeView
//                       data={filteredTreeData}
//                       onSelect={handleFormSelect}
//                       selectedItems={selectedForms}
//                       useCheckbox={true}
//                       onSelectAll={handleBulkFormsSelection}
//                       isSelectAllMode={true}
//                     />
//                   </ScrollArea>
//                 ) : (
//                   <div className="flex h-full w-full items-center justify-center p-2">
//                     <span className="text-sm text-muted-foreground">
//                       All available forms are already added
//                     </span>
//                   </div>
//                 )}
//               </div>
//             </Card>

//             {/* Remove Access Rights */}
//             <Card
//               className={`flex flex-col p-4 ${
//                 !isUserSelected ? "pointer-events-none opacity-50" : ""
//               }`}
//             >
//               <div className="mb-2 flex items-center justify-between">
//                 <Label className="text-xs font-semibold">
//                   Remove Access Rights
//                 </Label>
//                 <span className="text-xs text-gray-500">
//                   Assigned Forms ({selectedForms.length})
//                 </span>
//               </div>
//               <div className="h-[350px] overflow-hidden rounded-md border dark:border-gray-800">
//                 {loading ? (
//                   <div className="flex h-full w-full items-center justify-center p-2">
//                     <span className="text-sm text-muted-foreground">
//                       Loading assigned forms...
//                     </span>
//                   </div>
//                 ) : assignedFormsTreeData.length > 0 ? (
//                   <ScrollArea className="h-full w-full p-2">
//                     <TreeView
//                       data={assignedFormsTreeData}
//                       onRemove={handleRemoveSelectedForm}
//                       isRemovable={true}
//                       useCheckbox={true}
//                       onSelectAll={handleRemoveMultipleSelectedForms}
//                       isSelectAllMode={true}
//                     />
//                   </ScrollArea>
//                 ) : (
//                   <div className="flex h-full w-full items-center justify-center p-2">
//                     <span className="text-sm text-muted-foreground">
//                       No forms assigned to this user
//                     </span>
//                   </div>
//                 )}
//               </div>
//             </Card>
//           </div>

//           {/* Action Buttons */}
//           <div className="flex justify-end gap-4">
//             <Button
//               variant="outline"
//               onClick={handleCancel}
//               disabled={!isUserSelected}
//             >
//               Cancel
//             </Button>
//             <Button
//               onClick={handleSave}
//               disabled={saving || !isUserSelected || selectedForms.length === 0}
//             >
//               {saving ? "Saving..." : "Save Changes"}
//             </Button>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };
import AccessDenied from "@/components/AccessDenied";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { callSoapService } from "@/api/callSoapService";
import { convertDataModelToStringData } from "@/utils/dataModelConverter";
import {
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Square,
  User,
  Shield,
  FolderTree,
  Save,
  X,
  Plus,
  Minus,
  Search,
  Loader2,
  FileText,
  Settings,
  UserCog,
  Lock,
  Unlock,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

const TreeNode = ({
  node,
  level = 0,
  onSelect,
  onRemove,
  isRemovable = false,
  selectedItems = [],
  useCheckbox = false,
  onSelectAll = null,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedItems.some((item) => item.id === node.id);

  const areAllChildrenSelected =
    hasChildren &&
    node.children.every((child) => {
      if (!child.children || child.children.length === 0) {
        return selectedItems.some((item) => item.id === child.id);
      }

      return checkAllChildrenSelected(child, selectedItems);
    });

  function checkAllChildrenSelected(node, selectedItems) {
    if (!node.children || node.children.length === 0) {
      return selectedItems.some((item) => item.id === node.id);
    }

    return node.children.every((child) => {
      if (!child.children || child.children.length === 0) {
        return selectedItems.some((item) => item.id === child.id);
      }
      return checkAllChildrenSelected(child, selectedItems);
    });
  }

  const getAllLeafNodes = (node) => {
    let leafNodes = [];

    if (!node.children || node.children.length === 0) {
      if (node.type === "Form") {
        return [node];
      }
      return [];
    }

    node.children.forEach((child) => {
      leafNodes = [...leafNodes, ...getAllLeafNodes(child)];
    });

    return leafNodes;
  };

  const handleCheckboxClick = (e) => {
    e.stopPropagation();

    if (hasChildren) {
      const allLeafNodes = getAllLeafNodes(node);
      if (areAllChildrenSelected) {
        if (isRemovable) {
          onSelectAll(allLeafNodes, false);
        } else {
          onSelectAll(allLeafNodes, false);
        }
      } else {
        if (isRemovable) {
          onSelectAll(allLeafNodes, false);
        } else {
          onSelectAll(allLeafNodes, true);
        }
      }
    } else if (isRemovable) {
      onRemove(node);
    } else if (onSelect) {
      onSelect(node);
    }
  };

  return (
    <div className="transition-all duration-200">
      <div
        className={cn(
          "group flex cursor-pointer select-none items-center rounded-md px-2.5 py-2 transition-all duration-200",
          level > 0 && "ml-4",
          areAllChildrenSelected && hasChildren && "font-medium",
          "hover:bg-accent/50",
          isSelected && !hasChildren && "bg-primary/5",
        )}
        onClick={() => {
          if (hasChildren) {
            setIsOpen(!isOpen);
          } else if (onSelect && !useCheckbox) {
            onSelect(node);
          }
        }}
      >
        {hasChildren ? (
          <div className="mr-2 transition-transform duration-200">
            {isOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-foreground" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-foreground" />
            )}
          </div>
        ) : (
          <div className="mr-2">
            <FileText className="h-3.5 w-3.5 text-muted-foreground/60" />
          </div>
        )}

        {useCheckbox && (
          <div
            className="mr-2.5 flex cursor-pointer items-center justify-center transition-transform duration-200 hover:scale-110"
            onClick={handleCheckboxClick}
          >
            {hasChildren ? (
              areAllChildrenSelected ? (
                <CheckSquare className="h-4 w-4 text-primary transition-colors" />
              ) : (
                <Square className="h-4 w-4 text-muted-foreground transition-colors hover:text-foreground" />
              )
            ) : isSelected ? (
              <CheckSquare className="h-4 w-4 text-primary transition-colors" />
            ) : (
              <Square className="h-4 w-4 text-muted-foreground transition-colors hover:text-foreground" />
            )}
          </div>
        )}

        <span
          className={cn(
            "flex-grow text-[10px] leading-relaxed transition-colors",
            hasChildren
              ? "font-semibold text-foreground"
              : "text-muted-foreground",
            !hasChildren && "group-hover:text-foreground",
          )}
        >
          {node.label}
        </span>

        {!hasChildren && !isRemovable && isSelected && !useCheckbox && (
          <Check className="h-3.5 w-3.5 text-green-500 transition-all duration-200" />
        )}
      </div>

      {isOpen && hasChildren && (
        <div className="animate-in slide-in-from-top-1 duration-200">
          {node.children.map((childNode, index) => (
            <TreeNode
              key={`${childNode.id}-${index}`}
              node={childNode}
              level={level + 1}
              onSelect={onSelect}
              onRemove={onRemove}
              isRemovable={isRemovable}
              selectedItems={selectedItems}
              useCheckbox={useCheckbox}
              onSelectAll={onSelectAll}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const TreeView = ({
  data,
  onSelect,
  onRemove,
  isRemovable = false,
  selectedItems = [],
  useCheckbox = false,
  onSelectAll = null,
  isSelectAllMode = false,
}) => {
  return (
    <div className="space-y-0.5">
      {data.map((node, index) => (
        <TreeNode
          key={`${node.id}-${index}`}
          node={node}
          onSelect={onSelect}
          onRemove={onRemove}
          isRemovable={isRemovable}
          selectedItems={selectedItems}
          useCheckbox={useCheckbox}
          onSelectAll={onSelectAll}
          isSelectAllMode={isSelectAllMode}
        />
      ))}
    </div>
  );
};

export const UserAccessRightsPage = () => {
  const [userDetails, setUserDetails] = useState({ USER_NAME: "" });
  const [usersList, setUsersList] = useState([]);
  const [userRoles, setUserRoles] = useState([]);

  const [openUserPopover, setOpenUserPopover] = useState(false);
  const [userSearchInput, setUserSearchInput] = useState("");

  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formsList, setFormsList] = useState([]);
  const [loadingForms, setLoadingForms] = useState(false);
  const [treeData, setTreeData] = useState([]);
  const [filteredTreeData, setFilteredTreeData] = useState([]);
  const [selectedForms, setSelectedForms] = useState([]);
  const [assignedFormsTreeData, setAssignedFormsTreeData] = useState([]);

  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const { userData } = useAuth();

  useEffect(() => {
    fetchUsersData();
    fetchFormsData();
  }, [userData?.clientURL]);

  useEffect(() => {
    if (formsList.length > 0) {
      const treeStructure = [],
        moduleMap = {};

      formsList.forEach((form) => {
        if (!moduleMap[form.MODULE_NAME]) {
          moduleMap[form.MODULE_NAME] = {
            id: `module-${form.MODULE_NAME}`,
            label: form.MODULE_NAME,
            children: {},
          };
        }

        const formTypes = moduleMap[form.MODULE_NAME].children;
        if (!formTypes[form.FORM_TYPE]) {
          formTypes[form.FORM_TYPE] = {
            id: `type-${form.MODULE_NAME}-${form.FORM_TYPE}`,
            label: form.FORM_TYPE,
            children: [],
          };
        }

        formTypes[form.FORM_TYPE].children.push({
          id: form.FORM_NAME,
          label: form.DESCRIPTION || form.FORM_NAME,
          formData: form,
          type: "Form",
        });
      });

      Object.values(moduleMap).forEach((module) => {
        const moduleNode = { id: module.id, label: module.label, children: [] };

        Object.values(module.children).forEach((formType) => {
          moduleNode.children.push(formType);
        });

        treeStructure.push(moduleNode);
      });

      setTreeData(treeStructure);
      setFilteredTreeData(treeStructure);
    }
  }, [formsList]);

  useEffect(() => {
    if (treeData.length > 0) {
      const filterFormsNotSelected = (tree) => {
        return tree
          .map((moduleNode) => {
            const newModuleNode = { ...moduleNode };

            if (newModuleNode.children && newModuleNode.children.length > 0) {
              newModuleNode.children = newModuleNode.children
                .map((formTypeNode) => {
                  const newFormTypeNode = { ...formTypeNode };

                  if (
                    newFormTypeNode.children &&
                    newFormTypeNode.children.length > 0
                  ) {
                    newFormTypeNode.children = newFormTypeNode.children.filter(
                      (formNode) =>
                        !selectedForms.some(
                          (selectedForm) => selectedForm.id === formNode.id,
                        ),
                    );
                  }

                  return newFormTypeNode;
                })
                .filter(
                  (formTypeNode) =>
                    formTypeNode.children && formTypeNode.children.length > 0,
                );
            }

            return newModuleNode.children && newModuleNode.children.length > 0
              ? newModuleNode
              : null;
          })
          .filter(Boolean);
      };

      setFilteredTreeData(filterFormsNotSelected(treeData));
    }
  }, [selectedForms, treeData]);

  useEffect(() => {
    if (selectedForms.length > 0) {
      const moduleMap = {};

      selectedForms.forEach((form) => {
        const MODULE_NAME = form.formData.MODULE_NAME;
        const FORM_TYPE = form.formData.FORM_TYPE || "General";

        if (!moduleMap[MODULE_NAME]) {
          moduleMap[MODULE_NAME] = {
            id: `assigned-module-${MODULE_NAME}`,
            label: MODULE_NAME,
            children: {},
          };
        }

        const formTypes = moduleMap[MODULE_NAME].children;
        if (!formTypes[FORM_TYPE]) {
          formTypes[FORM_TYPE] = {
            id: `assigned-type-${MODULE_NAME}-${FORM_TYPE}`,
            label: FORM_TYPE,
            children: [],
          };
        }

        formTypes[FORM_TYPE].children.push({
          id: form.id,
          label: form.label,
          formData: form.formData,
          type: "Form",
        });
      });

      const assignedTreeStructure = [];
      Object.values(moduleMap).forEach((module) => {
        const moduleNode = { id: module.id, label: module.label, children: [] };

        Object.values(module.children).forEach((FORM_TYPE) => {
          moduleNode.children.push(FORM_TYPE);
        });

        assignedTreeStructure.push(moduleNode);
      });

      setAssignedFormsTreeData(assignedTreeStructure);
    } else {
      setAssignedFormsTreeData([]);
    }
  }, [selectedForms]);

  const fetchUsersData = async () => {
    setLoadingUsers(true);
    try {
      const payload = {
        DataModelName: "USER_MASTER",
        WhereCondition: "",
        Orderby: "USER_NAME",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      const formattedUsers = Array.isArray(response)
        ? response
            .map((user) => ({
              USER_NAME: user.USER_NAME?.trim(),
            }))
            .filter((user) => user.USER_NAME)
        : [];
      setUsersList(formattedUsers);
    } catch (error) {
      openDialog({
        title: "Error fetching users",
        description: error.message,
        destructive: true,
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchUserRoles = async (USER_NAME) => {
    if (!USER_NAME) {
      setUserRoles([]);
      return;
    }

    try {
      const payload = {
        DataModelName: "general_roles_users",
        WhereCondition: `USER_NAME = '${USER_NAME}'`,
        Orderby: "ROLE_ID",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      if (!Array.isArray(response) || response.length === 0) {
        setUserRoles([]);
        return;
      }

      const ROLE_ID = response.map((role) => `'${role.ROLE_ID}'`).join(",");

      const masterRolesPayload = {
        DataModelName: "general_roles_master",
        WhereCondition: `ROLE_ID IN (${ROLE_ID})`,
        Orderby: "ROLE_ID",
      };

      const masterRolesResponse = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        masterRolesPayload,
      );

      if (Array.isArray(masterRolesResponse)) {
        const combinedRoles = response.map((userRole) => {
          const masterRole = masterRolesResponse.find(
            (mr) => mr.ROLE_ID === userRole.ROLE_ID,
          );
          return {
            ROLE_ID: userRole.ROLE_ID,
            USER_NAME: userRole.USER_NAME,
            ROLE_NAME: masterRole?.ROLE_NAME || "N/A",
            ROLE_DESCRIPTION:
              masterRole?.ROLE_DESCRIPTION || "No description available",
          };
        });
        setUserRoles(combinedRoles);
      } else {
        setUserRoles([]);
      }
    } catch (error) {
      openDialog({
        title: "Error fetching user roles",
        description: error.message,
        destructive: true,
      });
      setUserRoles([]);
    }
  };

  const fetchFormsData = async () => {
    setLoadingForms(true);
    try {
      const payload = {
        DataModelName: "FORMS_MASTER",
        WhereCondition: "MODULE_NAME = 'DMS'",
        Orderby: "MODULE_NAME, FORM_TYPE",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      setFormsList(response);
    } catch (error) {
      setFormsList([]);
      openDialog({
        title: "Error fetching forms",
        description: error.message || "Failed to fetch forms master data",
        destructive: true,
      });
    } finally {
      setLoadingForms(false);
    }
  };

  const fetchUserFormAccess = async (userName) => {
    if (!userName) {
      setSelectedForms([]);
      return;
    }

    setLoading(true);
    try {
      const rightRequestPayload = {
        DataModelName: "USER_RIGHTS",
        WhereCondition: `USER_NAME = '${userName}'`,
        Orderby: "MODULE_NAME, FORM_NAME",
      };

      const rightsResponse = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        rightRequestPayload,
      );

      if (!Array.isArray(rightsResponse)) {
        setSelectedForms([]);
        setLoading(false);
        return;
      }

      const formItems = rightsResponse.map((right) => ({
        id: right.FORM_NAME,
        label: right.FORM_NAME,
        formData: {
          MODULE_NAME: right.MODULE_NAME || "",
          FORM_NAME: right.FORM_NAME,
          DESCRIPTION: right.FORM_NAME,
          FORM_TYPE: right.FORM_TYPE || "",
        },
      }));

      try {
        const formNames = rightsResponse
          .map((right) => `'${right.FORM_NAME}'`)
          .join(",");
        if (formNames) {
          const formsRequestData = {
            DataModelName: "FORMS_MASTER",
            WhereCondition: `FORM_NAME IN (${formNames})`,
            Orderby: "MODULE_NAME, FORM_NAME",
          };

          const formsResponse = await callSoapService(
            userData.clientURL,
            "DataModel_GetData",
            formsRequestData,
          );

          if (Array.isArray(formsResponse)) {
            const updatedFormItems = formItems.map((item) => {
              const formDetails =
                formsResponse.find((f) => f.FORM_NAME === item.id) || {};
              return {
                ...item,
                label: formDetails.DESCRIPTION || item.label,
                formData: {
                  ...item.formData,
                  DESCRIPTION:
                    formDetails.DESCRIPTION || item.formData.DESCRIPTION,
                  FORM_TYPE: formDetails.FORM_TYPE || item.formData.FORM_TYPE,
                },
              };
            });
            setSelectedForms(updatedFormItems);
          } else {
            setSelectedForms(formItems);
          }
        } else {
          setSelectedForms([]);
        }
      } catch (error) {
        console.error("Error fetching form details from FORMS_MASTER:", error);
        setSelectedForms(formItems);
      }
    } catch (error) {
      console.error("Error fetching user form access:", error);
      openDialog({
        title: `Access rights`,
        description: "Failed to fetch form access rights for this user",
        destructive: true,
      });
      setSelectedForms([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUserSelect = (user) => {
    setUserDetails({ USER_NAME: user.USER_NAME });
    setOpenUserPopover(false);
    fetchUserRoles(user.USER_NAME);
    fetchUserFormAccess(user.USER_NAME);
  };

  const handleFormSelect = (node) => {
    const isAlreadySelected = selectedForms.some((form) => form.id === node.id);

    if (!isAlreadySelected) {
      setSelectedForms((prev) => [...prev, node]);
    } else {
      openDialog({
        title: "Info",
        description: "This form is already selected",
      });
    }
  };

  const handleBulkFormsSelection = (forms, shouldSelect) => {
    if (shouldSelect) {
      const formsToAdd = forms.filter(
        (form) =>
          !selectedForms.some((selectedForm) => selectedForm.id === form.id),
      );

      if (formsToAdd.length > 0) {
        setSelectedForms((prev) => [...prev, ...formsToAdd]);
        openDialog({
          title: "Forms added",
          description: `${formsToAdd.length} forms added to selection`,
        });
      }
    } else {
      setSelectedForms((prev) =>
        prev.filter(
          (selectedForm) => !forms.some((form) => form.id === selectedForm.id),
        ),
      );

      openDialog({
        title: "Forms removed",
        description: `${forms.length} forms removed from selection`,
      });
    }
  };

  const handleRemoveSelectedForm = async (node) => {
    try {
      setSelectedForms((prev) => prev.filter((form) => form.id !== node.id));

      openDialog({
        title: "Form removed",
        description: `${node.label} removed from selection`,
      });

      if (userDetails.USER_NAME) {
        try {
          const payload = {
            UserName: userData.currentUserLogin,
            DataModelName: "USER_RIGHTS",
            WhereCondition: `USER_NAME = '${userDetails.USER_NAME}' AND FORM_NAME = '${node.id}'`,
          };

          const response = await callSoapService(
            userData.clientURL,
            "DataModel_DeleteData",
            payload,
          );
        } catch (err) {
          console.error("Error removing from database:", err);
        }
      }
    } catch (error) {
      console.error("Error removing form:", error);
      openDialog({
        title: "Error removing form",
        description: error.message || "Failed to remove form access",
        destructive: true,
      });
    }
  };

  const handleRemoveMultipleSelectedForms = async (forms) => {
    try {
      setSelectedForms((prev) =>
        prev.filter(
          (selectedForm) => !forms.some((form) => form.id === selectedForm.id),
        ),
      );

      openDialog({
        title: "Forms removed",
        description: `${forms.length} forms removed from selection`,
      });

      if (userDetails.USER_NAME) {
        for (const node of forms) {
          try {
            const payload = {
              UserName: userData.currentUserLogin,
              DataModelName: "USER_RIGHTS",
              WhereCondition: `USER_NAME = '${userDetails.USER_NAME}' AND FORM_NAME = '${node.id}'`,
            };

            const response = await callSoapService(
              userData.clientURL,
              "DataModel_DeleteData",
              payload,
            );
          } catch (err) {
            console.error(`Error removing form ${node.id} from database:`, err);
          }
        }
      }
    } catch (error) {
      console.error("Error removing multiple forms:", error);
      openDialog({
        title: "Error removing forms",
        description: error.message || "Failed to remove form access rights",
        destructive: true,
      });
    }
  };

  const handleSave = async () => {
    if (!userDetails.USER_NAME || selectedForms.length === 0) {
      openDialog({
        title: "Validation Error",
        description: "Please select both a user and at least one rights item",
        destructive: true,
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        DataModelName: "USER_RIGHTS",
        WhereCondition: `USER_NAME = '${userDetails.USER_NAME}'`,
        Orderby: "",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      const existingForms = Array.isArray(response)
        ? response.map((right) => right.FORM_NAME)
        : [];

      for (const form of selectedForms) {
        if (existingForms.includes(form.id)) {
          continue;
        }

        const formAccessData = {
          USER_NAME: userDetails.USER_NAME,
          MODULE_NAME: form.formData.MODULE_NAME || "General",
          FORM_NAME: form.id,
          CAN_VIEW_ALLCOLUMNS: null,
        };

        const data = convertDataModelToStringData(
          "USER_RIGHTS",
          formAccessData,
        );

        const payload = {
          UserName: userData.userEmail,
          DModelData: data,
        };

        const response = await callSoapService(
          userData.clientURL,
          "DataModel_SaveData",
          payload,
        );

        if (
          response === null ||
          response === undefined ||
          (typeof response === "object" && saveResponse.error)
        ) {
          throw new Error(
            `Failed to save form ${form.label} to user ${userDetails.USER_NAME}`,
          );
        }
      }

      await fetchUserFormAccess(userDetails.USER_NAME);

      openDialog({
        title: "Success",
        description: `Saved rights items to user ${userDetails.USER_NAME}`,
      });
    } catch (error) {
      console.error("Save error:", error);
      openDialog({
        title: "Save failed",
        description: error.message || "Failed to save user access rights",
        destructive: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setUserDetails({ USER_NAME: "" });
    setUserRoles([]);
    setSelectedForms([]);
    setFilteredTreeData([]);
    setTreeData([]);
    setUserSearchInput("");
  };

  const isUserSelected = !!userDetails.USER_NAME;

  return (
    <div className="flex flex-col gap-2 p-1">
      {!userData?.isAdmin ? (
        <AccessDenied />
      ) : (
        <>
          {/* Header Section */}
          <div className="flex items-center gap-3 rounded-lg ">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <UserCog className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                User Access Rights Management
              </h2>
              <p className="text-[10px] text-muted-foreground">
                Configure user permissions and access control
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-1 lg:grid-cols-3">
            {/* User Details Card */}
            <Card className="h-[calc(100vh-28vh)] flex flex-col border-border/50 bg-gradient-to-br from-background to-muted/20 p-2 shadow-md transition-all overflow-auto duration-300 hover:shadow-lg">
              <div className=" flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10">
                  <User className="h-4 w-4 text-blue-500" />
                </div>
                <Label className="text-sm font-bold text-foreground">
                  Select User
                </Label>
              </div>

              <Popover open={openUserPopover} onOpenChange={setOpenUserPopover}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="group w-full justify-between border-border/60 bg-background text-left font-normal shadow-sm transition-all duration-200 hover:border-primary/50 hover:bg-accent/50 hover:shadow-md"
                  >
                    <div className="flex items-center gap-2">
                      <User className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-primary" />
                      <span className="text-[10px]">
                        {userDetails.USER_NAME || "Select user"}
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50 transition-all group-hover:opacity-100" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="z-50 h-[200px] w-[var(--radix-popover-trigger-width)] border-border/50 p-0 shadow-xl">
                  <Command>
                    <div className="flex items-center border-b border-border/50 px-3">
                      <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <CommandInput
                        placeholder="Search user..."
                        value={userSearchInput}
                        onValueChange={setUserSearchInput}
                        className="text-[10px]"
                      />
                    </div>
                    <CommandList>
                      <CommandEmpty className="py-6 text-center text-[10px] text-muted-foreground">
                        No users found.
                      </CommandEmpty>
                      <CommandGroup>
                        {loadingUsers ? (
                          <div className="flex items-center justify-center p-6">
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                            <span className="ml-2 text-[10px] text-muted-foreground">
                              Loading users...
                            </span>
                          </div>
                        ) : (
                          usersList
                            .filter((user) =>
                              user.USER_NAME.toLowerCase().includes(
                                userSearchInput.toLowerCase(),
                              ),
                            )
                            .map((user) => (
                              <CommandItem
                                key={`user-${user.USER_NAME}`}
                                value={user.USER_NAME}
                                onSelect={() => handleUserSelect(user)}
                                className="text-[10px] transition-colors"
                              >
                                <User className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                                {user.USER_NAME}
                                <Check
                                  className={cn(
                                    "ml-auto h-3.5 w-3.5 transition-all",
                                    userDetails.USER_NAME === user.USER_NAME
                                      ? "opacity-100"
                                      : "opacity-0",
                                  )}
                                />
                              </CommandItem>
                            ))
                        )}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>

              <div className=" flex-1">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/10">
                    <Shield className="h-3.5 w-3.5 text-purple-500" />
                  </div>
                  <Label className="text-sm font-bold text-foreground">
                    Assigned Roles
                  </Label>
                </div>
                <div className="overflow-auto rounded-lg border border-border/50 bg-background shadow-sm">
                  <Table>
                    <ScrollArea
                      className={userRoles.length > 4 ? "h-[40vh]" : "h-[39vh]"}
                    >
                      <TableHeader
                        className={cn(
                          "bg-muted/30",
                          userRoles.length > 4 && "sticky top-0 z-10",
                        )}
                      >
                        <TableRow className="border-border/50 bg-muted hover:bg-muted/50 dark:bg-muted">
                          <TableHead className="text-[10px] font-bold">
                            Role Name
                          </TableHead>
                          <TableHead className="text-[10px] font-bold">
                            Description
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {userRoles.length > 0 ? (
                          userRoles.map((role, index) => (
                            <TableRow
                              key={index}
                              className="border-border/50 transition-colors hover:bg-muted/30"
                            >
                              <TableCell className="text-[10px] font-medium">
                                {role.ROLE_NAME}
                              </TableCell>
                              <TableCell className="text-[10px] text-muted-foreground">
                                {role.ROLE_DESCRIPTION || "N/A"}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={2} className="py-8 text-center">
                              <div className="flex flex-col items-center gap-2">
                                <Shield className="h-8 w-8 text-muted-foreground/30" />
                                <p className="text-[10px] text-muted-foreground">
                                  {userDetails.USER_NAME
                                    ? "No roles assigned to this user."
                                    : "Select a user to view roles."}
                                </p>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </ScrollArea>
                  </Table>
                </div>
              </div>
            </Card>

            {/* Add Access Rights Card */}
            <Card
              className={cn(
                "flex flex-col border-border/50 bg-gradient-to-br from-background to-muted/20 p-2 shadow-md transition-all duration-300",
                isUserSelected ? "hover:shadow-lg" : "opacity-50",
                !isUserSelected && "pointer-events-none",
              )}
            >
              <div className=" flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10">
                    <Plus className="h-4 w-4 text-green-500" />
                  </div>
                  <Label className="text-sm font-bold text-foreground">
                    Add Access Rights
                  </Label>
                </div>
                {isUserSelected && (
                  <div className="flex h-6 items-center rounded-full bg-primary/10 px-2.5">
                    <Unlock className="mr-1.5 h-3 w-3 text-primary" />
                    <span className="text-[10px] font-semibold text-primary">
                      Available
                    </span>
                  </div>
                )}
              </div>

              <div className="h-[350px] overflow-hidden rounded-lg border border-border/50 bg-background shadow-sm transition-all duration-200 hover:shadow-md">
                {loadingForms ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="text-[10px] text-muted-foreground">
                      Loading forms...
                    </span>
                  </div>
                ) : filteredTreeData.length > 0 ? (
                  <ScrollArea className="h-full w-full p-3">
                    <TreeView
                      data={filteredTreeData}
                      onSelect={handleFormSelect}
                      selectedItems={selectedForms}
                      useCheckbox={true}
                      onSelectAll={handleBulkFormsSelection}
                      isSelectAllMode={true}
                    />
                  </ScrollArea>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4">
                    <div className="rounded-full bg-muted/50 p-4">
                      <FolderTree className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                    <p className="text-center text-[10px] text-muted-foreground">
                      All available forms are already added
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* Remove Access Rights Card */}
            <Card
              className={cn(
                "flex flex-col border-border/50 bg-gradient-to-br from-background to-muted/20 p-2 shadow-md transition-all duration-300",
                isUserSelected ? "hover:shadow-lg" : "opacity-50",
                !isUserSelected && "pointer-events-none",
              )}
            >
              <div className=" flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/10">
                    <Minus className="h-4 w-4 text-red-500" />
                  </div>
                  <Label className="text-sm font-bold text-foreground">
                    Remove Access Rights
                  </Label>
                </div>
                <div className="flex items-center gap-1.5 rounded-full bg-muted/50 px-2.5 py-1">
                  <Lock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-[10px] font-semibold text-muted-foreground">
                    {selectedForms.length}
                  </span>
                </div>
              </div>

              <div className="h-[350px] overflow-hidden rounded-lg border border-border/50 bg-background shadow-sm transition-all duration-200 hover:shadow-md">
                {loading ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <span className="text-[10px] text-muted-foreground">
                      Loading assigned forms...
                    </span>
                  </div>
                ) : assignedFormsTreeData.length > 0 ? (
                  <ScrollArea className="h-full w-full p-3">
                    <TreeView
                      data={assignedFormsTreeData}
                      onRemove={handleRemoveSelectedForm}
                      isRemovable={true}
                      useCheckbox={true}
                      onSelectAll={handleRemoveMultipleSelectedForms}
                      isSelectAllMode={true}
                    />
                  </ScrollArea>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4">
                    <div className="rounded-full bg-muted/50 p-4">
                      <FileText className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                    <p className="text-center text-[10px] text-muted-foreground">
                      No forms assigned to this user
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between ">
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <Settings className="h-3.5 w-3.5" />
              <span>
                {isUserSelected
                  ? `Managing access for: ${userDetails.USER_NAME}`
                  : "Select a user to manage access rights"}
              </span>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={!isUserSelected}
                className="group border-border/60 text-[10px] h-8 shadow-sm transition-all duration-200 hover:border-destructive/50 hover:bg-destructive/5 hover:shadow-md disabled:opacity-50"
              >
                <X className="mr-1.5 h-3.5 w-3.5 transition-colors group-hover:text-destructive" />
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={
                  saving || !isUserSelected || selectedForms.length === 0
                }
                className="group text-[10px] h-8 shadow-sm transition-all duration-200 hover:shadow-md disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-1.5 h-3.5 w-3.5 transition-transform group-hover:scale-110" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
