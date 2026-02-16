// import AccessDenied from "@/components/AccessDenied";
// import { Button } from "@/components/ui/button";
// import {
//   Command,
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
//   isSelectAllMode = false,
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
//         onSelectAll(allLeafNodes, false);
//       } else {
//         onSelectAll(allLeafNodes, true);
//       }
//     } else {
//       if (isRemovable && onSelectAll) {
//         onSelectAll([node], !isSelected);
//       } else if (onSelect) {
//         onSelect(node);
//       }
//     }
//   };

//   return (
//     <div>
//       <div
//         className={cn(
//           "flex items-center py-1 px-2 rounded-sm cursor-pointer select-none",
//           level > 0 && "ml-4",
//           areAllChildrenSelected && hasChildren && "font-medium",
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
//             className="mr-2 flex items-center justify-center cursor-pointer"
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
//             "text-sm flex-grow",
//             !hasChildren && !useCheckbox && "ml-1",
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

// export const RoleAccessRightsPage = () => {
//   const [roleDetails, setRoleDetails] = useState({
//     ROLE_NAME: "",
//     ROLE_ID: "",
//     ROLE_DESCRIPTION: "",
//   });
//   const [rolesList, setRolesList] = useState([]);

//   const [openRolePopover, setOpenRolePopover] = useState(false);

//   const [roleSearchInput, setRoleSearchInput] = useState("");

//   const [loadingRoles, setLoadingRoles] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [hasFetchedData, setHasFetchedData] = useState(false);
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
//     if (!hasFetchedData && userData?.userEmail && userData?.clientURL) {
//       fetchRolesData();
//       fetchFormsData();
//       setHasFetchedData(true);
//     }
//   }, [userData?.userEmail, userData?.clientURL, hasFetchedData]);

//   useEffect(() => {
//     if (formsList.length > 0) {
//       const treeStructure = [];
//       const moduleMap = {};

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
//                           (selectedForm) => selectedForm.id === formNode.id,
//                         ),
//                     );
//                   }

//                   return newFormTypeNode;
//                 })
//                 .filter(
//                   (formTypeNode) =>
//                     formTypeNode.children && formTypeNode.children.length > 0,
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
//         const moduleName = form.formData.MODULE_NAME;
//         const formType = form.formData.FORM_TYPE || "General";

//         if (!moduleMap[moduleName]) {
//           moduleMap[moduleName] = {
//             id: `assigned-module-${moduleName}`,
//             label: moduleName,
//             children: {},
//           };
//         }

//         const formTypes = moduleMap[moduleName].children;
//         if (!formTypes[formType]) {
//           formTypes[formType] = {
//             id: `assigned-type-${moduleName}-${formType}`,
//             label: formType,
//             children: [],
//           };
//         }

//         formTypes[formType].children.push({
//           id: form.id,
//           label: form.label,
//           formData: form.formData,
//           type: "Form",
//         });
//       });

//       const assignedTreeStructure = [];
//       Object.values(moduleMap).forEach((module) => {
//         const moduleNode = { id: module.id, label: module.label, children: [] };

//         Object.values(module.children).forEach((formType) => {
//           moduleNode.children.push(formType);
//         });

//         assignedTreeStructure.push(moduleNode);
//       });

//       setAssignedFormsTreeData(assignedTreeStructure);
//     } else {
//       setAssignedFormsTreeData([]);
//     }
//   }, [selectedForms]);

//   const fetchRolesData = async () => {
//     setLoadingRoles(true);
//     try {
//       const rolesdetailsData = {
//         DataModelName: "general_roles_master",
//         WhereCondition: "NVL(IS_FOR_APPROVAL, 'F') = 'F'",
//         Orderby: "ROLE_ID",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         rolesdetailsData,
//       );

//       const formattedRoles = response.map((role) => ({
//         ROLE_NAME: role.ROLE_NAME?.trim(),
//         ROLE_ID: role.ROLE_ID.toString(),
//         ROLE_DESCRIPTION: role.ROLE_DESCRIPTION || "",
//       }));

//       setRolesList(formattedRoles);
//     } catch (error) {
//       openDialog({
//         title: "Error fetching roles",
//         description: error.message,
//         destructive: true,
//       });
//     } finally {
//       setLoadingRoles(false);
//     }
//   };

//   const fetchFormsData = async () => {
//     setLoadingForms(true);
//     try {
//       const formsRequestData = {
//         DataModelName: "FORMS_MASTER",
//         WhereCondition: "MODULE_NAME = 'DMS'",
//         Orderby: "MODULE_NAME, FORM_TYPE",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         formsRequestData,
//       );

//       const formsArray = Array.isArray(response)
//         ? response
//         : response?.data || [];
//       setFormsList(formsArray);
//     } catch (error) {
//       setFormsList([]);

//       openDialog({
//         title: "Error fetching forms",
//         description: error.message || "Failed to fetch forms master data",
//         destructive: true,
//       });
//     } finally {
//       setLoadingForms(false);
//     }
//   };

//   const fetchRoleFormAccess = async (roleId) => {
//     if (!roleId) return;

//     setLoading(true);
//     try {
//       const rightRequestData = {
//         DataModelName: "USER_RIGHTS_ROLES",
//         WhereCondition: `ROLE_ID = '${roleId}'`,
//         Orderby: "MODULE_NAME, FORM_NAME",
//       };

//       const rightsResponse = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         rightRequestData,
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

//       setSelectedForms(formItems);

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
//             formsRequestData,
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
//           }
//         }
//       } catch (error) {
//         console.error("Error fetching form details:", error);
//       }
//     } catch (error) {
//       console.error("Error fetching role form access:", error);

//       openDialog({
//         title: `${error.message}`,
//         description: "Failed to fetch form access rights for this role",
//         destructive: true,
//       });
//       setSelectedForms([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleRoleSelect = (role) => {
//     setRoleDetails({
//       ROLE_NAME: role.ROLE_NAME,
//       ROLE_ID: role.ROLE_ID,
//       ROLE_DESCRIPTION: role.ROLE_DESCRIPTION || "",
//     });
//     setOpenRolePopover(false);
//     fetchRoleFormAccess(role.ROLE_ID);
//   };

//   const handleFormSelect = (node) => {
//     const isAlreadySelected = selectedForms.some((form) => form.id === node.id);

//     if (!isAlreadySelected) {
//       setSelectedForms((prev) => [...prev, node]);

//       openDialog({
//         title: "Form added",
//         description: `${node.label} added to selection`,
//       });
//     } else {
//       openDialog({
//         title: "Info",
//         description: "This form is already selected",
//       });
//     }
//   };

//   const handleBulkFormsSelection = (forms, shouldSelect) => {
//     if (shouldSelect) {
//       const formsToAdd = forms.filter(
//         (form) =>
//           !selectedForms.some((selectedForm) => selectedForm.id === form.id),
//       );

//       if (formsToAdd.length > 0) {
//         setSelectedForms((prev) => [...prev, ...formsToAdd]);

//         openDialog({
//           title: "Forms added",
//           description: `${formsToAdd.length} forms added to selection`,
//         });
//       }
//     } else {
//       setSelectedForms((prev) =>
//         prev.filter(
//           (selectedForm) => !forms.some((form) => form.id === selectedForm.id),
//         ),
//       );

//       openDialog({
//         title: "Forms removed",
//         description: `${forms.length} forms removed from selection`,
//       });
//     }
//   };

//   const handleRemoveSelectedForm = async (node) => {
//     try {
//       setSelectedForms((prev) => prev.filter((form) => form.id !== node.id));

//       openDialog({
//         title: "Form removed",
//         description: `${node.label} removed from selection`,
//       });

//       if (roleDetails.ROLE_ID) {
//         try {
//           const payload = {
//             UserName: userData.userEmail,
//             DataModelName: "USER_RIGHTS_ROLES",
//             WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}' AND FORM_NAME = '${node.id}'`,
//           };

//           const response = await callSoapService(
//             userData.clientURL,
//             "DataModel_DeleteData",
//             payload,
//           );
//         } catch (deleteError) {
//           console.error("Error removing from database:", deleteError);
//         }
//       }
//     } catch (error) {
//       console.error("Error removing form:", error);

//       openDialog({
//         title: "Error removing form",
//         description: error.message || "Failed to remove form access",
//         destructive: true,
//       });
//     }
//   };

//   const handleRemoveMultipleSelectedForms = async (forms) => {
//     try {
//       setSelectedForms((prev) =>
//         prev.filter(
//           (selectedForm) => !forms.some((form) => form.id === selectedForm.id),
//         ),
//       );

//       openDialog({
//         title: "Forms removed",
//         description: `${forms.length} forms removed from selection`,
//       });

//       if (roleDetails.ROLE_ID) {
//         for (const node of forms) {
//           try {
//             const payload = {
//               UserName: userData.userEmail,
//               DataModelName: "USER_RIGHTS_ROLES",
//               WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}' AND FORM_NAME = '${node.id}'`,
//             };

//             const response = await callSoapService(
//               userData.clientURL,
//               "DataModel_DeleteData",
//               payload,
//             );
//           } catch (deleteError) {
//             console.error(
//               `Error removing form ${node.id} from database:`,
//               deleteError,
//             );
//           }
//         }
//       }
//     } catch (error) {
//       console.error("Error removing multiple forms:", error);

//       openDialog({
//         title: "Error removing forms",
//         description: error.message || "Failed to remove form access rights",
//         destructive: true,
//       });
//     }
//   };

//   const handleSave = async () => {
//     if (!roleDetails.ROLE_ID || selectedForms.length === 0) {
//       openDialog({
//         title: "Validation Error",
//         description: "Please select both a role and at least one rights item",
//         destructive: true,
//       });
//       return;
//     }

//     setSaving(true);
//     try {
//       for (const form of selectedForms) {
//         const formAccessData = {
//           ROLE_ID: roleDetails.ROLE_ID,
//           MODULE_NAME: form.formData.MODULE_NAME,
//           FORM_NAME: form.id,
//           CAN_CUSTOMIZE: "F",
//         };

//         const data = convertDataModelToStringData(
//           "USER_RIGHTS_ROLES",
//           formAccessData,
//         );

//         const savePayload = {
//           UserName: userData.userEmail,
//           DModelData: data,
//         };

//         const saveResponse = await callSoapService(
//           userData.clientURL,
//           "DataModel_SaveData",
//           savePayload,
//         );

//         if (
//           saveResponse === null ||
//           saveResponse === undefined ||
//           (typeof saveResponse === "object" && saveResponse.error)
//         ) {
//           throw new Error(
//             `Failed to save category ${form.label} to role ${roleDetails.ROLE_NAME}`,
//           );
//         }
//       }

//       await fetchRoleFormAccess(roleDetails.ROLE_ID);

//       openDialog({
//         title: "Success",
//         description: `Saved rights items to role ${roleDetails.ROLE_NAME}`,
//       });
//     } catch (error) {
//       console.error("Save error:", error);

//       openDialog({
//         title: "Save failed",
//         description: error.message || "Failed to save rights access rights",
//         destructive: true,
//       });
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleCancel = () => {
//     setRoleDetails({ ROLE_NAME: "", ROLE_ID: "", ROLE_DESCRIPTION: "" });
//     setSelectedForms([]);
//   };

//   return (
//     <div className="flex flex-col gap-3">
//       {!userData?.isAdmin ? (
//         <AccessDenied />
//       ) : (
//         <>
//           <div className="flex flex-col md:flex-row gap-4 items-start">
//             {/* Role Details */}
//             <div className="flex-grow">
//               <div>
//                 <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
//                   {/* Role Selector - Full width on mobile, 40% on desktop */}
//                   <div className="md:col-span-2">
//                     <Label>Select Roles:</Label>
//                     <Popover
//                       open={openRolePopover}
//                       onOpenChange={setOpenRolePopover}
//                     >
//                       <PopoverTrigger asChild>
//                         <Button
//                           variant="outline"
//                           role="combobox"
//                           className="ml-2 justify-between font-normal w-full"
//                         >
//                           {roleDetails.ROLE_NAME || "Select role name"}
//                           <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
//                         </Button>
//                       </PopoverTrigger>
//                       <PopoverContent className="w-[var(--radix-popover-trigger-width)] h-[200px] p-0 z-50">
//                         <Command>
//                           <CommandInput
//                             placeholder="Search role name"
//                             value={roleSearchInput}
//                             onValueChange={setRoleSearchInput}
//                           />
//                           <CommandList>
//                             {/* <CommandEmpty>No roles found.</CommandEmpty> */}
//                             <CommandGroup>
//                               {loadingRoles ? (
//                                 <div className="p-4 text-center text-sm text-muted-foreground">
//                                   Loading roles...
//                                 </div>
//                               ) : (
//                                 rolesList
//                                   .filter((role) =>
//                                     role.ROLE_NAME.toLowerCase().includes(
//                                       roleSearchInput.toLowerCase(),
//                                     ),
//                                   )
//                                   .map((role) => (
//                                     <CommandItem
//                                       key={`role-${role.ROLE_ID}`}
//                                       value={role.ROLE_NAME}
//                                       onSelect={() => handleRoleSelect(role)}
//                                     >
//                                       {role.ROLE_NAME}
//                                       <Check
//                                         className={cn(
//                                           "ml-auto h-4 w-4",
//                                           roleDetails.ROLE_ID === role.ROLE_ID
//                                             ? "opacity-100"
//                                             : "opacity-0",
//                                         )}
//                                       />
//                                     </CommandItem>
//                                   ))
//                               )}
//                             </CommandGroup>
//                           </CommandList>
//                         </Command>
//                       </PopoverContent>
//                     </Popover>
//                   </div>

//                   {/* Description - Full width on mobile (appears below), 60% on desktop */}
//                   <div className="md:col-span-3 flex items-center text-left mt-2 md:mt-4 rounded-sm p-2 border">
//                     <Label className="text-gray-500 md:ml-3">
//                       <span className="font-medium truncate">Description:</span>{" "}
//                       {roleDetails.ROLE_DESCRIPTION || "-"}
//                     </Label>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
//             {/* Add Rights */}
//             <div
//               className={cn(
//                 !roleDetails.ROLE_ID && "opacity-50 pointer-events-none",
//               )}
//             >
//               <div className="flex justify-between items-center mb-2">
//                 <Label className="text-sm font-semibold">
//                   Add Access Rights
//                 </Label>
//                 <span className="text-xs text-gray-500"></span>
//               </div>
//               <div className="flex flex-col space-y-4">
//                 <div className="border rounded-md h-[60vh] overflow-hidden">
//                   {loadingForms ? (
//                     <div className="flex items-center justify-center h-full">
//                       <span className="text-sm text-muted-foreground">
//                         Loading forms...
//                       </span>
//                     </div>
//                   ) : filteredTreeData.length > 0 ? (
//                     <ScrollArea className="h-full w-full p-2">
//                       <TreeView
//                         data={filteredTreeData}
//                         onSelect={handleFormSelect}
//                         selectedItems={selectedForms}
//                         useCheckbox={true}
//                         onSelectAll={handleBulkFormsSelection}
//                         isSelectAllMode={true}
//                       />
//                     </ScrollArea>
//                   ) : (
//                     <div className="flex items-center justify-center h-full">
//                       <span className="text-sm text-muted-foreground">
//                         All available forms are already added
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Remove Rights */}
//             <div
//               className={cn(
//                 !roleDetails.ROLE_ID && "opacity-50 pointer-events-none",
//               )}
//             >
//               <div className="flex justify-between items-center mb-2">
//                 <Label className="text-sm font-semibold">
//                   Remove Access Rights
//                 </Label>
//                 <span className="text-xs text-gray-500">
//                   Assigned Forms ({selectedForms.length})
//                 </span>
//               </div>
//               <div className="flex flex-col space-y-4">
//                 <div className="border rounded-md h-[60vh] overflow-hidden">
//                   {loading ? (
//                     <div className="flex items-center justify-center h-full">
//                       <span className="text-sm text-muted-foreground">
//                         Loading assigned forms...
//                       </span>
//                     </div>
//                   ) : assignedFormsTreeData.length > 0 ? (
//                     <ScrollArea className="h-full w-full p-2">
//                       <TreeView
//                         data={assignedFormsTreeData}
//                         onRemove={handleRemoveSelectedForm}
//                         isRemovable={true}
//                         useCheckbox={true}
//                         onSelectAll={handleRemoveMultipleSelectedForms}
//                         isSelectAllMode={true}
//                       />
//                     </ScrollArea>
//                   ) : (
//                     <div className="flex items-center justify-center h-full">
//                       <span className="text-sm text-muted-foreground">
//                         No forms assigned to this role
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Buttons */}
//           <div className="flex gap-4 md:self-end">
//             <Button
//               variant="outline"
//               onClick={handleCancel}
//               disabled={!roleDetails.ROLE_ID}
//             >
//               Cancel
//             </Button>
//             <Button
//               onClick={handleSave}
//               disabled={
//                 saving || !roleDetails.ROLE_ID || selectedForms.length === 0
//               }
//             >
//               {saving ? "Saving..." : "Save"}
//             </Button>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };
import AccessDenied from "@/components/AccessDenied";
import { Button } from "@/components/ui/button";
import {
  Command,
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
  Folder,
  FileText,
  Package,
  Layout,
  Shield,
  Save,
  XCircle,
  PlusCircle,
  MinusCircle,
  AlertCircle,
  Loader2,
  Search,
  CheckCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const TreeNode = ({
  node,
  level = 0,
  onSelect,
  onRemove,
  isRemovable = false,
  selectedItems = [],
  useCheckbox = false,
  onSelectAll = null,
  isSelectAllMode = false,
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
        onSelectAll(allLeafNodes, false);
      } else {
        onSelectAll(allLeafNodes, true);
      }
    } else {
      if (isRemovable && onSelectAll) {
        onSelectAll([node], !isSelected);
      } else if (onSelect) {
        onSelect(node);
      }
    }
  };

  const getIcon = () => {
    if (hasChildren) {
      return <Folder className="h-3.5 w-3.5 text-blue-500" />;
    }
    return <FileText className="h-3.5 w-3.5 text-gray-500" />;
  };

  return (
    <div className="animate-in slide-in-from-left-1 duration-200">
      <div
        className={cn(
          "flex items-center py-1.5 px-2 rounded-md cursor-pointer select-none",
          "hover:bg-accent/50 transition-colors duration-150",
          level > 0 && "ml-5",
          areAllChildrenSelected && hasChildren && "bg-primary/5",
          !hasChildren && "hover:border-l-2 hover:border-l-primary",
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
          <div className="mr-1 text-muted-foreground">
            {isOpen ? (
              <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200" />
            )}
          </div>
        ) : (
          <div className="w-5"></div>
        )}

        {useCheckbox && (
          <div
            className="mr-2 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform duration-150"
            onClick={handleCheckboxClick}
          >
            {hasChildren ? (
              areAllChildrenSelected ? (
                <CheckSquare className="h-3.5 w-3.5 text-primary" />
              ) : (
                <Square className="h-3.5 w-3.5 text-muted-foreground" />
              )
            ) : isSelected ? (
              <CheckSquare className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Square className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </div>
        )}

        <div className="mr-2">{getIcon()}</div>

        <span
          className={cn(
            "text-xs flex-grow truncate",
            isSelected && "font-medium text-primary",
            !hasChildren && !useCheckbox && "ml-1",
          )}
        >
          {node.label}
        </span>

        {!hasChildren && !isRemovable && isSelected && !useCheckbox && (
          <Check className="h-3.5 w-3.5 text-green-500 animate-in zoom-in duration-200" />
        )}

        {!hasChildren && isRemovable && (
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 ml-auto opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-all duration-150"
            onClick={(e) => {
              e.stopPropagation();
              onRemove?.(node);
            }}
          >
            <MinusCircle className="h-3.5 w-3.5" />
          </Button>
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

export const RoleAccessRightsPage = () => {
  const [roleDetails, setRoleDetails] = useState({
    ROLE_NAME: "",
    ROLE_ID: "",
    ROLE_DESCRIPTION: "",
  });
  const [rolesList, setRolesList] = useState([]);

  const [openRolePopover, setOpenRolePopover] = useState(false);

  const [roleSearchInput, setRoleSearchInput] = useState("");

  const [loadingRoles, setLoadingRoles] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasFetchedData, setHasFetchedData] = useState(false);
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
    if (!hasFetchedData && userData?.userEmail && userData?.clientURL) {
      fetchRolesData();
      fetchFormsData();
      setHasFetchedData(true);
    }
  }, [userData?.userEmail, userData?.clientURL, hasFetchedData]);

  useEffect(() => {
    if (formsList.length > 0) {
      const treeStructure = [];
      const moduleMap = {};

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
        const moduleName = form.formData.MODULE_NAME;
        const formType = form.formData.FORM_TYPE || "General";

        if (!moduleMap[moduleName]) {
          moduleMap[moduleName] = {
            id: `assigned-module-${moduleName}`,
            label: moduleName,
            children: {},
          };
        }

        const formTypes = moduleMap[moduleName].children;
        if (!formTypes[formType]) {
          formTypes[formType] = {
            id: `assigned-type-${moduleName}-${formType}`,
            label: formType,
            children: [],
          };
        }

        formTypes[formType].children.push({
          id: form.id,
          label: form.label,
          formData: form.formData,
          type: "Form",
        });
      });

      const assignedTreeStructure = [];
      Object.values(moduleMap).forEach((module) => {
        const moduleNode = { id: module.id, label: module.label, children: [] };

        Object.values(module.children).forEach((formType) => {
          moduleNode.children.push(formType);
        });

        assignedTreeStructure.push(moduleNode);
      });

      setAssignedFormsTreeData(assignedTreeStructure);
    } else {
      setAssignedFormsTreeData([]);
    }
  }, [selectedForms]);

  const fetchRolesData = async () => {
    setLoadingRoles(true);
    try {
      const rolesdetailsData = {
        DataModelName: "general_roles_master",
        WhereCondition: "NVL(IS_FOR_APPROVAL, 'F') = 'F'",
        Orderby: "ROLE_ID",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        rolesdetailsData,
      );

      const formattedRoles = response.map((role) => ({
        ROLE_NAME: role.ROLE_NAME?.trim(),
        ROLE_ID: role.ROLE_ID.toString(),
        ROLE_DESCRIPTION: role.ROLE_DESCRIPTION || "",
      }));

      setRolesList(formattedRoles);
    } catch (error) {
      openDialog({
        title: "Error fetching roles",
        description: error.message,
        destructive: true,
      });
    } finally {
      setLoadingRoles(false);
    }
  };

  const fetchFormsData = async () => {
    setLoadingForms(true);
    try {
      const formsRequestData = {
        DataModelName: "FORMS_MASTER",
        WhereCondition: "MODULE_NAME = 'DMS'",
        Orderby: "MODULE_NAME, FORM_TYPE",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        formsRequestData,
      );

      const formsArray = Array.isArray(response)
        ? response
        : response?.data || [];
      setFormsList(formsArray);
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

  const fetchRoleFormAccess = async (roleId) => {
    if (!roleId) return;

    setLoading(true);
    try {
      const rightRequestData = {
        DataModelName: "USER_RIGHTS_ROLES",
        WhereCondition: `ROLE_ID = '${roleId}'`,
        Orderby: "MODULE_NAME, FORM_NAME",
      };

      const rightsResponse = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        rightRequestData,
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

      setSelectedForms(formItems);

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
          }
        }
      } catch (error) {
        console.error("Error fetching form details:", error);
      }
    } catch (error) {
      console.error("Error fetching role form access:", error);

      openDialog({
        title: `${error.message}`,
        description: "Failed to fetch form access rights for this role",
        destructive: true,
      });
      setSelectedForms([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelect = (role) => {
    setRoleDetails({
      ROLE_NAME: role.ROLE_NAME,
      ROLE_ID: role.ROLE_ID,
      ROLE_DESCRIPTION: role.ROLE_DESCRIPTION || "",
    });
    setOpenRolePopover(false);
    fetchRoleFormAccess(role.ROLE_ID);
  };

  const handleFormSelect = (node) => {
    const isAlreadySelected = selectedForms.some((form) => form.id === node.id);

    if (!isAlreadySelected) {
      setSelectedForms((prev) => [...prev, node]);

      openDialog({
        title: "Form added",
        description: `${node.label} added to selection`,
      });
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

      if (roleDetails.ROLE_ID) {
        try {
          const payload = {
            UserName: userData.userEmail,
            DataModelName: "USER_RIGHTS_ROLES",
            WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}' AND FORM_NAME = '${node.id}'`,
          };

          await callSoapService(
            userData.clientURL,
            "DataModel_DeleteData",
            payload,
          );
        } catch (deleteError) {
          console.error("Error removing from database:", deleteError);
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

      if (roleDetails.ROLE_ID) {
        for (const node of forms) {
          try {
            const payload = {
              UserName: userData.userEmail,
              DataModelName: "USER_RIGHTS_ROLES",
              WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}' AND FORM_NAME = '${node.id}'`,
            };

            await callSoapService(
              userData.clientURL,
              "DataModel_DeleteData",
              payload,
            );
          } catch (deleteError) {
            console.error(
              `Error removing form ${node.id} from database:`,
              deleteError,
            );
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
    if (!roleDetails.ROLE_ID || selectedForms.length === 0) {
      openDialog({
        title: "Validation Error",
        description: "Please select both a role and at least one rights item",
        destructive: true,
      });
      return;
    }

    setSaving(true);
    try {
      for (const form of selectedForms) {
        const formAccessData = {
          ROLE_ID: roleDetails.ROLE_ID,
          MODULE_NAME: form.formData.MODULE_NAME,
          FORM_NAME: form.id,
          CAN_CUSTOMIZE: "F",
        };

        const data = convertDataModelToStringData(
          "USER_RIGHTS_ROLES",
          formAccessData,
        );

        const savePayload = {
          UserName: userData.userEmail,
          DModelData: data,
        };

        const saveResponse = await callSoapService(
          userData.clientURL,
          "DataModel_SaveData",
          savePayload,
        );

        if (
          saveResponse === null ||
          saveResponse === undefined ||
          (typeof saveResponse === "object" && saveResponse.error)
        ) {
          throw new Error(
            `Failed to save category ${form.label} to role ${roleDetails.ROLE_NAME}`,
          );
        }
      }

      await fetchRoleFormAccess(roleDetails.ROLE_ID);

      openDialog({
        title: "Success",
        description: `Saved rights items to role ${roleDetails.ROLE_NAME}`,
      });
    } catch (error) {
      console.error("Save error:", error);

      openDialog({
        title: "Save failed",
        description: error.message || "Failed to save rights access rights",
        destructive: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setRoleDetails({ ROLE_NAME: "", ROLE_ID: "", ROLE_DESCRIPTION: "" });
    setSelectedForms([]);
    setAssignedFormsTreeData([]);
    setRoleSearchInput("");
    // setTreeData([]);
    // setFilteredTreeData([]);
  };

  const getSelectedModulesCount = () => {
    const uniqueModules = new Set(
      selectedForms.map((form) => form.formData.MODULE_NAME),
    );
    return uniqueModules.size;
  };

  return (
    <div className="flex flex-col gap-2 min-h-[calc(100vh-120px)]">
      {!userData?.isAdmin ? (
        <AccessDenied />
      ) : (
        <>
          {/* Header Section */}
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <h1 className="text-lg font-semibold tracking-tight">
                Role Access Rights Management
              </h1>
            </div>
            {roleDetails.ROLE_ID && (
              <Badge variant="secondary" className="text-[10px]">
                Selected Role: {roleDetails.ROLE_NAME}
              </Badge>
            )}
          </div>

          {/* Role Selection Card */}
          <Card className="border shadow-lg  p-2">
            <CardContent className="p-2">
              <div className="flex flex-col md:flex-row gap-3 items-start">
                <div className="flex-grow">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    {/* Role Selector */}
                    <div className="md:col-span-2">
                      <Label className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5 block">
                        Select Role
                      </Label>
                      <Popover
                        open={openRolePopover}
                        onOpenChange={setOpenRolePopover}
                      >
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "justify-between font-normal w-full h-8 text-xs",
                              "border-muted-foreground/20 hover:border-primary/50 transition-colors",
                              !roleDetails.ROLE_ID && "text-muted-foreground",
                            )}
                          >
                            <span className="truncate">
                              {roleDetails.ROLE_NAME || "Select role name"}
                            </span>
                            <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 shadow-lg z-50">
                          <Command className="rounded-lg border-0">
                            <div className="flex items-center border-b px-3">
                              <Search className="mr-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                              <CommandInput
                                placeholder="Search role name..."
                                value={roleSearchInput}
                                onValueChange={setRoleSearchInput}
                                className="h-8 text-xs border-0 focus:ring-0"
                              />
                            </div>
                            <CommandList>
                              <CommandGroup className="p-1">
                                {loadingRoles ? (
                                  <div className="flex items-center justify-center p-4">
                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                    <span className="ml-2 text-xs text-muted-foreground">
                                      Loading roles...
                                    </span>
                                  </div>
                                ) : (
                                  rolesList
                                    .filter((role) =>
                                      role.ROLE_NAME.toLowerCase().includes(
                                        roleSearchInput.toLowerCase(),
                                      ),
                                    )
                                    .map((role) => (
                                      <CommandItem
                                        key={`role-${role.ROLE_ID}`}
                                        value={role.ROLE_NAME}
                                        onSelect={() => handleRoleSelect(role)}
                                        className="text-xs py-1.5 px-2 cursor-pointer rounded-md aria-selected:bg-primary/10"
                                      >
                                        <div className="flex items-center gap-2">
                                          <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                                          <span>{role.ROLE_NAME}</span>
                                        </div>
                                        <Check
                                          className={cn(
                                            "ml-auto h-3.5 w-3.5",
                                            roleDetails.ROLE_ID === role.ROLE_ID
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
                    </div>

                    {/* Description */}
                    <div className="md:col-span-3">
                      <Label className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5 block">
                        Role Description
                      </Label>
                      <div className="flex items-center h-8 px-3 rounded-md border bg-muted/30">
                        <span className="text-xs truncate">
                          {roleDetails.ROLE_DESCRIPTION ||
                            "No description available"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          {/* {roleDetails.ROLE_ID && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="border shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Total Forms
                      </p>
                      <p className="text-lg font-semibold mt-1">
                        {selectedForms.length}
                      </p>
                    </div>
                    <FileText className="h-5 w-5 text-muted-foreground/50" />
                  </div>
                </CardContent>
              </Card>
              <Card className="border shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Modules
                      </p>
                      <p className="text-lg font-semibold mt-1">
                        {getSelectedModulesCount()}
                      </p>
                    </div>
                    <Package className="h-5 w-5 text-muted-foreground/50" />
                  </div>
                </CardContent>
              </Card>
              <Card className="border shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Available
                      </p>
                      <p className="text-lg font-semibold mt-1">
                        {filteredTreeData.reduce((acc, module) => {
                          let count = 0;
                          module.children?.forEach((type) => {
                            count += type.children?.length || 0;
                          });
                          return acc + count;
                        }, 0)}
                      </p>
                    </div>
                    <PlusCircle className="h-5 w-5 text-muted-foreground/50" />
                  </div>
                </CardContent>
              </Card>
              <Card className="border shadow-sm">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Role ID
                      </p>
                      <p className="text-xs font-mono mt-1">
                        {roleDetails.ROLE_ID}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[10px]">
                      Active
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          )} */}

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-1">
            {/* Add Rights Panel */}
            <div
              className={cn(
                "transition-opacity duration-200",
                !roleDetails.ROLE_ID && "opacity-50 pointer-events-none",
              )}
            >
              <Card className="border shadow-lg h-full p-0">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between p-3 bg-muted/20 border-b">
                    <div className="flex items-center gap-2">
                      <PlusCircle className="h-4 w-4 text-primary" />
                      <Label className="text-xs font-semibold">
                        Add Access Rights
                      </Label>
                    </div>
                    <Badge variant="secondary" className="text-[10px]">
                      Available Forms
                    </Badge>
                  </div>
                  <div className="h-[50vh] overflow-hidden">
                    {loadingForms ? (
                      <div className="flex flex-col items-center justify-center h-full gap-2">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Loading forms...
                        </span>
                      </div>
                    ) : filteredTreeData.length > 0 ? (
                      <ScrollArea className="h-full w-full">
                        <div className="p-2">
                          <TreeView
                            data={filteredTreeData}
                            onSelect={handleFormSelect}
                            selectedItems={selectedForms}
                            useCheckbox={true}
                            onSelectAll={handleBulkFormsSelection}
                            isSelectAllMode={true}
                          />
                        </div>
                      </ScrollArea>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full gap-2">
                        <CheckCircle className="h-8 w-8 text-muted-foreground/30" />
                        <span className="text-xs text-muted-foreground text-center px-4">
                          All available forms are already added
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Remove Rights Panel */}
            <div
              className={cn(
                "transition-opacity duration-200",
                !roleDetails.ROLE_ID && "opacity-50 pointer-events-none",
              )}
            >
              <Card className="border shadow-lg h-full p-0">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between p-3 bg-muted/20 border-b">
                    <div className="flex items-center gap-2">
                      <MinusCircle className="h-4 w-4 text-destructive" />
                      <Label className="text-xs font-semibold">
                        Remove Access Rights
                      </Label>
                    </div>
                    <Badge variant="secondary" className="text-[10px]">
                      {selectedForms.length} Assigned
                    </Badge>
                  </div>
                  <div className="h-[50vh] overflow-hidden">
                    {loading ? (
                      <div className="flex flex-col items-center justify-center h-full gap-2">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          Loading assigned forms...
                        </span>
                      </div>
                    ) : assignedFormsTreeData.length > 0 ? (
                      <ScrollArea className="h-full w-full">
                        <div className="p-2">
                          <TreeView
                            data={assignedFormsTreeData}
                            onRemove={handleRemoveSelectedForm}
                            isRemovable={true}
                            useCheckbox={true}
                            onSelectAll={handleRemoveMultipleSelectedForms}
                            isSelectAllMode={true}
                          />
                        </div>
                      </ScrollArea>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full gap-2">
                        <AlertCircle className="h-8 w-8 text-muted-foreground/30" />
                        <span className="text-xs text-muted-foreground text-center px-4">
                          No forms assigned to this role
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 mt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
              disabled={!roleDetails.ROLE_ID}
              className="h-7 px-3 text-xs border-muted-foreground/20 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20 transition-colors"
            >
              <XCircle className="h-3.5 w-3.5 mr-1.5" />
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={
                saving || !roleDetails.ROLE_ID || selectedForms.length === 0
              }
              className="h-7 px-3 text-xs bg-primary hover:bg-primary/90 transition-colors"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5 mr-1.5" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
