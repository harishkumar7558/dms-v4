// import AccessDenied from "@/components/AccessDenied";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
// import {
//   Command,
//   CommandEmpty,
//   CommandGroup,
//   CommandInput,
//   CommandItem,
//   CommandList,
// } from "@/components/ui/command";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Textarea } from "@/components/ui/textarea";
// import { useAuth } from "@/contexts/AuthContext";
// import { useToast } from "@/hooks/use-toast";
// import { cn } from "@/lib/utils";
// import { callSoapService } from "@/api/callSoapService";
// import { convertDataModelToStringData } from "@/utils/dataModelConverter";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@radix-ui/react-popover";
// import {
//   AlertTriangle,
//   Check,
//   ChevronsUpDown,
//   Edit,
//   Search,
//   Trash2,
// } from "lucide-react";
// import { useCallback, useEffect, useState } from "react";
// import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

// export const UserRolePage = () => {
//   const [roleDetails, setRoleDetails] = useState({
//     ROLE_NAME: "",
//     ROLE_ID: "New",
//     ROLE_DESCRIPTION: "",
//   });
//   const [selectedUsers, setSelectedUsers] = useState([]);
//   const [rolesList, setRolesList] = useState([]);
//   const [usersList, setUsersList] = useState([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [openRolePopover, setOpenRolePopover] = useState(false);
//   const [roleSearchInput, setRoleSearchInput] = useState("");
//   const [savedConfigs, setSavedConfigs] = useState([]);
//   const [isNewRole, setIsNewRole] = useState(false);
//   const [isRoleSaved, setIsRoleSaved] = useState(false);
//   const [isEditMode, setIsEditMode] = useState(false);
//   const [originalRoleName, setOriginalRoleName] = useState("");
//   const [loadingUsers, setLoadingUsers] = useState(false);
//   const [loadingRoles, setLoadingRoles] = useState(false);
//   const [hasFetchedUsers, setHasFetchedUsers] = useState(false);
//   const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
//   const [roleToDelete, setRoleToDelete] = useState(null);
//   const [isDeleting, setIsDeleting] = useState(false);
//   const { toast } = useToast();
//   const { openDialog } = useGlobalDialog();
//   const { userData } = useAuth();

//   useEffect(() => {
//     if (!hasFetchedUsers && userData.clientURL) {
//       fetchRolesData();
//       fetchUsersData();
//       setHasFetchedUsers(true);
//     }
//   }, [userData.clientURL, hasFetchedUsers]);

//   const fetchRolesData = async () => {
//     setLoadingRoles(true);
//     try {
//       const payload = {
//         DataModelName: "general_roles_master",
//         WhereCondition: "",
//         Orderby: "ROLE_ID",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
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

//   const fetchUsersForRole = async (ROLE_ID) => {
//     setLoadingUsers(true);
//     try {
//       const payload = {
//         DataModelName: "general_roles_users",
//         WhereCondition: `ROLE_ID = '${ROLE_ID}'`,
//         Orderby: "USER_NAME",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       const usersArray = Array.isArray(response)
//         ? response
//         : response?.data || [];
//       const formattedUsers = usersArray.map((user) => ({
//         id: user.USER_NAME, // Using USER_NAME as ID for consistency
//         name: user.USER_NAME?.trim() || `User`,
//       }));

//       setSelectedUsers(formattedUsers);
//     } catch (error) {
//       openDialog({
//         title: "Error fetching users for role",
//         description: error.message || "Failed to fetch users",
//         destructive: true,
//       });
//       setSelectedUsers([]);
//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   const fetchUsersData = async () => {
//     setLoadingUsers(true);
//     try {
//       const payload = {
//         DataModelName: "user_master",
//         WhereCondition: "",
//         Orderby: "USER_NAME",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       const usersArray = Array.isArray(response)
//         ? response
//         : response?.data || [];
//       const formattedUsers = usersArray.map((user) => ({
//         id: user.USER_NAME,
//         name: user.USER_NAME?.trim() || `User`,
//       }));

//       setUsersList(formattedUsers);
//     } catch (error) {
//       setUsersList([]);

//       openDialog({
//         title: "Error fetching users data",
//         description: error.message || "Failed to fetch users",
//         destructive: true,
//       });
//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   const handleRoleSelect = (role) => {
//     setRoleDetails({
//       ROLE_NAME: role.ROLE_NAME,
//       ROLE_ID: role.ROLE_ID,
//       ROLE_DESCRIPTION: role.ROLE_DESCRIPTION || "",
//     });
//     setOriginalRoleName(role.ROLE_NAME);
//     setIsRoleSaved(role.ROLE_ID !== "New");
//     setIsNewRole(role.ROLE_ID === "New");
//     setIsEditMode(false);
//     setSelectedUsers([]);

//     if (role.ROLE_ID !== "New") {
//       fetchUsersForRole(role.ROLE_ID);
//     } else {
//       setSelectedUsers([]);
//     }
//     setOpenRolePopover(false);
//   };

//   const handleUserSelect = useCallback((user) => {
//     setSelectedUsers((prev) => {
//       const exists = prev.some((u) => u.id === user.id);
//       if (exists) {
//         return prev.filter((u) => u.id !== user.id);
//       } else {
//         return [...prev, user];
//       }
//     });
//   }, []);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setRoleDetails((prev) => {
//       const newDetails = { ...prev, [name]: value };
//       if (
//         !isEditMode &&
//         (name === "ROLE_DESCRIPTION" || name === "ROLE_NAME")
//       ) {
//         setIsRoleSaved(false);
//       }
//       return newDetails;
//     });
//   };

//   const enableEditMode = () => {
//     setIsEditMode(true);
//     setIsRoleSaved(false);
//   };

//   const cancelEdit = () => {
//     // Reset to original values
//     const originalRole = rolesList.find(
//       (role) => role.ROLE_ID === roleDetails.ROLE_ID,
//     );
//     if (originalRole) {
//       setRoleDetails({
//         ROLE_ID: originalRole.ROLE_ID,
//         ROLE_NAME: originalRole.ROLE_NAME,
//         ROLE_DESCRIPTION: originalRole.ROLE_DESCRIPTION,
//       });
//     }
//     setIsEditMode(false);
//     setIsRoleSaved(true);
//   };

//   const showDeleteConfirmation = (role) => {
//     setRoleToDelete(role);
//     setShowDeleteConfirm(true);
//   };

//   const hideDeleteConfirmation = () => {
//     setShowDeleteConfirm(false);
//     setRoleToDelete(null);
//   };

//   const handleDelete = async (role) => {
//     setIsDeleting(true);
//     try {
//       const deleteUsersPayload = {
//         UserName: userData.currentUserLogin,
//         DataModelName: "general_roles_users",
//         WhereCondition: `ROLE_ID = '${role.ROLE_ID}'`,
//       };

//       await callSoapService(
//         userData.clientURL,
//         "DataModel_DeleteData",
//         deleteUsersPayload,
//       );

//       const deleteRolePayLoad = {
//         UserName: userData.currentUserLogin,
//         DataModelName: "general_roles_master",
//         WhereCondition: `ROLE_ID = '${role.ROLE_ID}'`,
//       };

//       const deleteResponse = await callSoapService(
//         userData.clientURL,
//         "DataModel_DeleteData",
//         deleteRolePayLoad,
//       );

//       setRolesList((prev) => prev.filter((r) => r.ROLE_ID !== role.ROLE_ID));
//       setSavedConfigs((prev) =>
//         prev.filter((config) => config.role.ROLE_ID !== role.ROLE_ID),
//       );

//       if (roleDetails.ROLE_ID === role.ROLE_ID) {
//         setRoleDetails({ ROLE_NAME: "", ROLE_ID: "NEW", ROLE_DESCRIPTION: "" });
//         setSelectedUsers([]);
//         setIsRoleSaved(false);
//         setIsNewRole(false);
//         setIsEditMode(false);
//       }

//       openDialog({
//         title: "Role deleted successfully",
//         description:
//           deleteResponse || "Role and associated users have been removed",
//         duration: 2000,
//       });
//     } catch (error) {
//       openDialog({
//         title: "Error deleting role",
//         description: error.message || "Failed to delete role",
//         destructive: true,
//       });
//     } finally {
//       setIsDeleting(false);
//       hideDeleteConfirmation();
//     }
//   };

//   const toTitleCase = (str) => {
//     if (!str) return "";
//     return str.replace(
//       /\w\S*/g,
//       (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(),
//     );
//   };

//   const handleSaveRoleDetails = async () => {
//     if (!roleDetails.ROLE_NAME.trim()) {
//       openDialog({ title: "Role name is required", destructive: true });
//       return;
//     }

//     if (!roleDetails.ROLE_DESCRIPTION.trim()) {
//       openDialog({ title: "Role description is required", destructive: true });
//       return;
//     }

//     if (isNewRole) {
//       const roleExists = rolesList.some(
//         (role) =>
//           role.ROLE_NAME.toLowerCase() === roleDetails.ROLE_NAME.toLowerCase(),
//       );

//       if (roleExists) {
//         openDialog({
//           title: "Role already exists",
//           description: "Please choose a different role name",
//           destructive: true,
//         });
//         return;
//       }
//     }

//     // For edit mode, check if another role with same name exists (not counting the current role)
//     if (isEditMode) {
//       const roleExists = rolesList.some(
//         (role) =>
//           role.ROLE_NAME.toLowerCase() ===
//             roleDetails.ROLE_NAME.toLowerCase() &&
//           role.ROLE_ID !== roleDetails.ROLE_ID,
//       );

//       if (roleExists) {
//         openDialog({
//           title: "Role name already taken",
//           description: "Please choose a different role name",
//           destructive: true,
//         });
//         return;
//       }
//     }

//     try {
//       const roleFormData = {
//         ROLE_ID: isNewRole ? -1 : roleDetails.ROLE_ID, // -1 for new, existing ID for edit
//         ROLE_NAME: roleDetails.ROLE_NAME,
//         ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
//         USER_NAME: userData.currentUserName,
//         ENT_DATE: "",
//       };

//       const convertedDataModel = convertDataModelToStringData(
//         "general_roles_master",
//         roleFormData,
//       );

//       const roleSavePayload = {
//         UserName: userData.currentUserLogin,
//         DModelData: convertedDataModel,
//       };

//       const saveResponse = await callSoapService(
//         userData.clientURL,
//         "DataModel_SaveData",
//         roleSavePayload,
//       );

//       let newRoleId = roleDetails.ROLE_ID;

//       // Update UI state
//       if (isNewRole) {
//         try {
//           if (
//             typeof saveResponse === "string" &&
//             saveResponse.includes("ID:")
//           ) {
//             const idMatch = saveResponse.match(/ID:\s*(\d+)/i);
//             if (idMatch && idMatch[1]) {
//               newRoleId = idMatch[1];
//             }
//           }
//         } catch (error) {
//           // Silently handle parsing error
//         }

//         if (newRoleId === "New" || newRoleId === -1 || !newRoleId) {
//           const existingIds = rolesList
//             .map((role) => parseInt(role.ROLE_ID))
//             .filter((id) => !isNaN(id));
//           const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0;
//           newRoleId = (maxId + 1).toString();
//         }

//         const newRole = {
//           ROLE_NAME: roleDetails.ROLE_NAME,
//           ROLE_ID: newRoleId,
//           ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
//         };

//         setRolesList((prev) => [...prev, newRole]);
//       } else if (isEditMode) {
//         // Update the local state for edited role
//         setRolesList((prev) =>
//           prev.map((role) =>
//             role.ROLE_ID === roleDetails.ROLE_ID
//               ? {
//                   ...role,
//                   ROLE_NAME: roleDetails.ROLE_NAME,
//                   ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
//                 }
//               : role,
//           ),
//         );

//         // Update saved configs to reflect the name change
//         setSavedConfigs((prev) =>
//           prev.map((config) =>
//             config.role.ROLE_ID === roleDetails.ROLE_ID
//               ? {
//                   ...config,
//                   role: {
//                     ...config.role,
//                     ROLE_NAME: roleDetails.ROLE_NAME,
//                     ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
//                   },
//                 }
//               : config,
//           ),
//         );
//       }

//       setRoleDetails((prev) => ({ ...prev, ROLE_ID: newRoleId }));
//       setIsRoleSaved(true);
//       setIsNewRole(false);
//       setIsEditMode(false);
//       setOriginalRoleName(roleDetails.ROLE_NAME);

//       openDialog({
//         title: isEditMode
//           ? "Role details updated successfully"
//           : "Role details saved successfully",
//         description: saveResponse || `Changes have been saved to the database`,
//       });

//       fetchRolesData();
//     } catch (error) {
//       openDialog({
//         title: isEditMode
//           ? "Error updating role details"
//           : "Error saving role details",
//         description: error.message || "Please try again.",
//         destructive: true,
//       });
//     }
//   };

//   const handleSave = async () => {
//     if (selectedUsers.length === 0) {
//       openDialog({
//         title: "No users selected",
//         description: "Please select at least one user",
//         destructive: true,
//       });
//       return;
//     }

//     try {
//       for (const user of selectedUsers) {
//         const userRoleData = {
//           ROLE_ID: roleDetails.ROLE_ID,
//           USER_NAME: user.name,
//           IS_ACTIVE: "T",
//         };

//         const data = convertDataModelToStringData(
//           "general_roles_users",
//           userRoleData,
//         );

//         const savePayload = {
//           UserName: userData.currentUserLogin,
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
//             `Failed to save user ${user.name} to role ${roleDetails.ROLE_NAME}`,
//           );
//         }
//       }

//       const config = {
//         role: roleDetails,
//         users: selectedUsers.map((user) => ({ name: user.name })),
//       };

//       setSavedConfigs((prev) => [...prev, config]);

//       openDialog({
//         title: "Success",
//         description: `Saved ${selectedUsers.length} user(s) to role ${roleDetails.ROLE_NAME}`,
//       });
//     } catch (error) {
//       console.error("Save error:", error);

//       openDialog({
//         title: "Save failed",
//         description: error.message || "Failed to save user-role mappings",
//         destructive: true,
//       });
//     }
//   };

//   const handleUserDelete = async (userId, userName) => {
//     try {
//       if (roleDetails.ROLE_ID !== "New") {
//         const deletePayload = {
//           UserName: userData.currentUserLogin,
//           DataModelName: "general_roles_users",
//           WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}' AND USER_NAME = '${userName}'`,
//         };

//         await callSoapService(
//           userData.clientURL,
//           "DataModel_DeleteData",
//           deletePayload,
//         );
//       }

//       // Update UI state
//       setSelectedUsers((prev) => prev.filter((u) => u.id !== userId));

//       setSavedConfigs((prev) =>
//         prev.map((config) => {
//           if (config.role.ROLE_ID === roleDetails.ROLE_ID) {
//             return {
//               ...config,
//               users: config.users.filter((u) => u.name !== userName),
//             };
//           }
//           return config;
//         }),
//       );

//       openDialog({
//         title: "User removed",
//         description: `User ${userName} has been removed from role ${roleDetails.ROLE_NAME}`,
//       });
//     } catch (error) {
//       openDialog({
//         title: "Error removing user",
//         description: error.message || "Failed to remove user from role",
//         destructive: true,
//       });
//     }
//   };

//   const canSaveConfiguration = isRoleSaved && selectedUsers.length > 0;

//   if (!userData?.isAdmin) {
//     return <AccessDenied />;
//   }

//   return (
//     <div className="flex flex-col ">
//       <div className="grid grid-cols-1 items-start gap-2 lg:grid-cols-2">
//         {/* Role Details */}
//         <Card className="p-3 w-full h-[calc(100vh-19vh)]">
//           <CardTitle className=" text-lg font-semibold">Role Details</CardTitle>

//           <CardContent className="h-full w-full px-1 space-y-2">
//             <div className="flex w-full gap-2">
//               <div className="w-full space-y-1">
//                 <Label htmlFor="ROLE_ID">Role ID</Label>
//                 <Input
//                   name="ROLE_ID"
//                   className="h-9 bg-transparent dark:bg-transparent "
//                   value={roleDetails.ROLE_ID}
//                   disabled
//                 />
//               </div>

//               <div className="w-full space-y-1">
//                 <Label>Select Role Name</Label>
//                 {isEditMode ? (
//                   <Input
//                     name="ROLE_NAME"
//                     value={roleDetails.ROLE_NAME}
//                     className="h-9 bg-transparent dark:bg-transparent "
//                     onChange={handleInputChange}
//                     placeholder="Enter role name"
//                   />
//                 ) : (
//                   <Popover
//                     open={openRolePopover}
//                     onOpenChange={setOpenRolePopover}
//                   >
//                     <PopoverTrigger asChild>
//                       <Button
//                         variant="outline"
//                         role="combobox"
//                         className="w-full h-9 bg-transparent dark:bg-transparent justify-between text-left font-normal"
//                       >
//                         {roleDetails.ROLE_NAME || "Select role name"}
//                         <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
//                       </Button>
//                     </PopoverTrigger>
//                     <PopoverContent className="z-50 h-[200px] w-[var(--radix-popover-trigger-width)] p-0">
//                       <Command>
//                         <CommandInput
//                           placeholder="Search role name"
//                           value={roleSearchInput}
//                           onValueChange={setRoleSearchInput}
//                         />
//                         <CommandList>
//                           <CommandEmpty>
//                             <div className="flex items-center justify-between px-2">
//                               <span>No role found.</span>
//                               {roleSearchInput && (
//                                 <Button
//                                   size="sm"
//                                   onClick={() => {
//                                     const newRole = toTitleCase(
//                                       roleSearchInput.trim(),
//                                     );
//                                     setRoleDetails({
//                                       ROLE_NAME: newRole,
//                                       ROLE_ID: "New",
//                                       ROLE_DESCRIPTION: "",
//                                     });
//                                     setIsNewRole(true);
//                                     setOpenRolePopover(false);
//                                   }}
//                                 >
//                                   Add "{roleSearchInput}"
//                                 </Button>
//                               )}
//                             </div>
//                           </CommandEmpty>

//                           <CommandGroup>
//                             {loadingRoles ? (
//                               <div className="p-4 text-center text-sm text-muted-foreground">
//                                 Loading roles...
//                               </div>
//                             ) : (
//                               rolesList.map((role) => (
//                                 <CommandItem
//                                   key={`role-${role.ROLE_ID}`}
//                                   value={role.ROLE_NAME}
//                                   onSelect={() => handleRoleSelect(role)}
//                                 >
//                                   {role.ROLE_NAME}
//                                   <Check
//                                     className={cn(
//                                       "ml-auto h-4 w-4",
//                                       roleDetails.ROLE_NAME === role.ROLE_NAME
//                                         ? "opacity-100"
//                                         : "opacity-0",
//                                     )}
//                                   />
//                                 </CommandItem>
//                               ))
//                             )}
//                           </CommandGroup>
//                         </CommandList>
//                       </Command>
//                     </PopoverContent>
//                   </Popover>
//                 )}
//               </div>
//             </div>

//             <div className="space-y-1">
//               <Label htmlFor="ROLE_DESCRIPTION">Description</Label>
//               <Textarea
//                 name="ROLE_DESCRIPTION"
//                 value={roleDetails.ROLE_DESCRIPTION}
//                 onChange={handleInputChange}
//                 placeholder="Enter role description"
//                 className="min-h-[60px] bg-transparent dark:bg-transparent "
//               />
//             </div>
//           </CardContent>

//           <CardFooter className="justify-end px-1 gap-2">
//             {!isEditMode && isRoleSaved && roleDetails.ROLE_ID !== "New" && (
//               <>
//                 <Button
//                   size="icon"
//                   variant="ghost"
//                   onClick={() => showDeleteConfirmation(roleDetails)}
//                 >
//                   <Trash2 className="h-4 w-4 text-red-500" />
//                 </Button>
//                 <Button
//                   variant="outline"
//                   className="bg-transparent dark:bg-transparent"
//                   onClick={enableEditMode}
//                 >
//                   <Edit className="mr-2 h-4 w-4" /> Edit Role
//                 </Button>
//               </>
//             )}

//             {isEditMode && (
//               <Button variant="outline" onClick={cancelEdit}>
//                 Cancel
//               </Button>
//             )}

//             {(!isRoleSaved || isNewRole || isEditMode) && (
//               <Button
//                 onClick={handleSaveRoleDetails}
//                 disabled={
//                   !roleDetails.ROLE_NAME || !roleDetails.ROLE_DESCRIPTION
//                 }
//               >
//                 {isEditMode ? "Update" : "Save"}
//               </Button>
//             )}
//           </CardFooter>
//         </Card>

//         {/* Select Users */}
//         <Card
//           className={cn(
//             "p-3 w-full h-[calc(100vh-19vh)]",
//             !isRoleSaved && "pointer-events-none opacity-50",
//           )}
//         >
//           <CardTitle className=" text-lg font-semibold">Select Users</CardTitle>

//           <CardContent className="h-[calc(100vh-32vh)] space-y-1 px-1">
//             {!isRoleSaved && (
//               <div className="mb-4 text-sm text-muted-foreground">
//                 Please save the Role Details first to enable this section.
//               </div>
//             )}

//             {/* Top Section - Search and Selection */}
//             <div className="mb-4 flex flex-col gap-4 md:flex-row">
//               {/* Left Side - User Selection Popover */}
//               <div className="w-full md:w-1/2">
//                 <Popover>
//                   <PopoverTrigger asChild>
//                     <Button
//                       variant="outline"
//                       className="w-full justify-between text-left"
//                     >
//                       {selectedUsers.length > 0
//                         ? `${selectedUsers.length} user(s) selected`
//                         : "Select users"}
//                       <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
//                     </Button>
//                   </PopoverTrigger>
//                   <PopoverContent className="z-50 h-[200px] w-[var(--radix-popover-trigger-width)] p-0">
//                     <Command>
//                       <CommandInput placeholder="Search users..." />
//                       <CommandList>
//                         <CommandGroup>
//                           {loadingUsers ? (
//                             <div className="p-4 text-center text-sm text-muted-foreground">
//                               Loading users...
//                             </div>
//                           ) : (
//                             usersList.map((user) => (
//                               <CommandItem
//                                 key={`${user.id}`}
//                                 onSelect={() => handleUserSelect(user)}
//                               >
//                                 <div className="flex w-full items-center justify-between">
//                                   <span>{user.name}</span>
//                                   {selectedUsers.some(
//                                     (u) => u.id === user.id,
//                                   ) && (
//                                     <Check className="h-4 w-4 text-primary" />
//                                   )}
//                                 </div>
//                               </CommandItem>
//                             ))
//                           )}
//                         </CommandGroup>
//                       </CommandList>
//                     </Command>
//                   </PopoverContent>
//                 </Popover>
//               </div>

//               {/* Right Side - Search Box (filters table) */}
//               <div className="relative w-full sm:w-[200px] md:w-[220px]">
//                 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform" />
//                 <Input
//                   placeholder="Search Users..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   className="w-full pl-9 h-9 font-medium"
//                 />
//               </div>
//             </div>

//             {/* Bottom Section - Selected Users Table */}
//             {selectedUsers.length > 0 ? (
//               <div className="h-[calc(100vh-48vh)] rounded-lg border dark:border-gray-800">
//                 <ScrollArea className="h-full">
//                   <Table>
//                     <TableHeader className="sticky top-0 bg-background">
//                       <TableRow className="text-xs font-medium dark:border-gray-800">
//                         <TableHead className="w-[70%]">Name</TableHead>
//                         <TableHead className="w-[30%] text-right">
//                           Action
//                         </TableHead>
//                       </TableRow>
//                     </TableHeader>
//                     <TableBody className="text-xs font-medium">
//                       {selectedUsers
//                         .filter((user) =>
//                           user.name
//                             .toLowerCase()
//                             .includes(searchQuery.toLowerCase()),
//                         )
//                         .map((user) => (
//                           <TableRow
//                             key={user.id}
//                             className="dark:border-gray-800"
//                           >
//                             <TableCell className="max-w-[180px] truncate">
//                               {user.name}
//                             </TableCell>
//                             <TableCell className="text-right">
//                               <Button
//                                 size="icon"
//                                 variant="ghost"
//                                 onClick={() =>
//                                   handleUserDelete(user.id, user.name)
//                                 }
//                                 className="ml-auto"
//                               >
//                                 <Trash2 className="text-red-500" />
//                               </Button>
//                             </TableCell>
//                           </TableRow>
//                         ))}
//                     </TableBody>
//                   </Table>
//                 </ScrollArea>
//               </div>
//             ) : (
//               <div className="flex h-[calc(100vh-48vh)] items-center justify-center rounded-md border">
//                 <div className="p-4 text-center text-sm text-muted-foreground">
//                   No users selected yet. Select users from above to display them
//                   here.
//                 </div>
//               </div>
//             )}
//           </CardContent>
//         </Card>
//       </div>

//       <div className="flex justify-end">
//         {canSaveConfiguration && (
//           <Button
//             onClick={() => {
//               handleSave();
//               // Reset form after successful save
//               setRoleDetails({
//                 ROLE_NAME: "",
//                 ROLE_ID: "New",
//                 ROLE_DESCRIPTION: "",
//               });
//               setSelectedUsers([]);
//               setIsRoleSaved(false);
//               setIsNewRole(false);
//               setIsEditMode(false);
//             }}
//             className="mt-2"
//           >
//             Save Configuration
//           </Button>
//         )}
//       </div>

//       <div>
//         {/* ConfigurationTable */}
//         {savedConfigs.length > 0 && (
//           <div>
//             <Label className="text-lg font-semibold">
//               Saved Configurations
//             </Label>

//             <div className="h-[120px] space-y-0 p-2">
//               <div className="overflow-auto rounded-md border">
//                 <Table>
//                   <TableHeader>
//                     <TableRow className="text-xs font-medium">
//                       <TableHead>Role Name</TableHead>
//                       <TableHead>Users</TableHead>
//                     </TableRow>
//                   </TableHeader>
//                   <TableBody className="text-xs font-medium">
//                     {savedConfigs.map((config, index) => (
//                       <TableRow key={`${config.role.ROLE_ID}-${index}`}>
//                         <TableCell className="max-w-[220px] truncate">
//                           {config.role.ROLE_NAME}
//                         </TableCell>
//                         <TableCell>
//                           {config.users.map((user) => user.name).join(", ")}
//                         </TableCell>
//                       </TableRow>
//                     ))}
//                   </TableBody>
//                 </Table>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Custom Delete Confirmation Modal */}
//       {showDeleteConfirm && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
//           <div className="mx-4 w-full max-w-md rounded-lg bg-white p-6">
//             <div className="mb-4 flex items-center">
//               <AlertTriangle className="mr-2 h-5 w-5 text-red-500" />
//               <h3 className="text-lg font-semibold">Delete Role</h3>
//             </div>

//             <p className="mb-6 text-sm text-gray-600">
//               Are you sure you want to delete the role "
//               {roleToDelete?.ROLE_NAME}"?
//             </p>

//             <div className="flex justify-end gap-2">
//               <Button
//                 variant="outline"
//                 onClick={hideDeleteConfirmation}
//                 disabled={isDeleting}
//               >
//                 Cancel
//               </Button>
//               <Button
//                 variant="destructive"
//                 onClick={() => roleToDelete && handleDelete(roleToDelete)}
//                 disabled={isDeleting}
//                 className="bg-red-500 hover:bg-red-600"
//               >
//                 {isDeleting ? "Deleting..." : "Delete Role"}
//               </Button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };
// import AccessDenied from "@/components/AccessDenied";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardFooter,
//   CardHeader,
//   CardTitle,
//   CardDescription,
// } from "@/components/ui/card";
// import {
//   Command,
//   CommandEmpty,
//   CommandGroup,
//   CommandInput,
//   CommandItem,
//   CommandList,
//   CommandSeparator,
// } from "@/components/ui/command";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Textarea } from "@/components/ui/textarea";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import { Skeleton } from "@/components/ui/skeleton";
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from "@/components/ui/tooltip";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogTrigger,
// } from "@/components/ui/alert-dialog";
// import {
//   AlertTriangle,
//   BadgeCheck,
//   Check,
//   ChevronDown,
//   ChevronsUpDown,
//   Edit,
//   Filter,
//   Loader2,
//   Plus,
//   Search,
//   Trash2,
//   UserPlus,
//   Users,
//   Shield,
//   ShieldCheck,
//   ShieldAlert,
//   Save,
//   X,
// } from "lucide-react";
// import { useAuth } from "@/contexts/AuthContext";
// import { useToast } from "@/hooks/use-toast";
// import { cn } from "@/lib/utils";
// import { callSoapService } from "@/api/callSoapService";
// import { convertDataModelToStringData } from "@/utils/dataModelConverter";
// import { useCallback, useEffect, useState } from "react";
// import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

// export const UserRolePage = () => {
//   const [roleDetails, setRoleDetails] = useState({
//     ROLE_NAME: "",
//     ROLE_ID: "New",
//     ROLE_DESCRIPTION: "",
//   });
//   const [selectedUsers, setSelectedUsers] = useState([]);
//   const [rolesList, setRolesList] = useState([]);
//   const [usersList, setUsersList] = useState([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [openRolePopover, setOpenRolePopover] = useState(false);
//   const [roleSearchInput, setRoleSearchInput] = useState("");
//   const [savedConfigs, setSavedConfigs] = useState([]);
//   const [isNewRole, setIsNewRole] = useState(false);
//   const [isRoleSaved, setIsRoleSaved] = useState(false);
//   const [isEditMode, setIsEditMode] = useState(false);
//   const [originalRoleName, setOriginalRoleName] = useState("");
//   const [loadingUsers, setLoadingUsers] = useState(false);
//   const [loadingRoles, setLoadingRoles] = useState(false);
//   const [hasFetchedUsers, setHasFetchedUsers] = useState(false);
//   const [activeTab, setActiveTab] = useState("role-details");
//   const { toast } = useToast();
//   const { openDialog } = useGlobalDialog();
//   const { userData } = useAuth();

//   useEffect(() => {
//     if (!hasFetchedUsers && userData.clientURL) {
//       fetchRolesData();
//       fetchUsersData();
//       setHasFetchedUsers(true);
//     }
//   }, [userData.clientURL, hasFetchedUsers]);

//   const fetchRolesData = async () => {
//     setLoadingRoles(true);
//     try {
//       const payload = {
//         DataModelName: "general_roles_master",
//         WhereCondition: "",
//         Orderby: "ROLE_ID",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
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

//   const fetchUsersForRole = async (ROLE_ID) => {
//     setLoadingUsers(true);
//     try {
//       const payload = {
//         DataModelName: "general_roles_users",
//         WhereCondition: `ROLE_ID = '${ROLE_ID}'`,
//         Orderby: "USER_NAME",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       const usersArray = Array.isArray(response)
//         ? response
//         : response?.data || [];
//       const formattedUsers = usersArray.map((user) => ({
//         id: user.USER_NAME,
//         name: user.USER_NAME?.trim() || `User`,
//       }));

//       setSelectedUsers(formattedUsers);
//     } catch (error) {
//       openDialog({
//         title: "Error fetching users for role",
//         description: error.message || "Failed to fetch users",
//         destructive: true,
//       });
//       setSelectedUsers([]);
//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   const fetchUsersData = async () => {
//     setLoadingUsers(true);
//     try {
//       const payload = {
//         DataModelName: "user_master",
//         WhereCondition: "",
//         Orderby: "USER_NAME",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       const usersArray = Array.isArray(response)
//         ? response
//         : response?.data || [];
//       const formattedUsers = usersArray.map((user) => ({
//         id: user.USER_NAME,
//         name: user.USER_NAME?.trim() || `User`,
//       }));

//       setUsersList(formattedUsers);
//     } catch (error) {
//       setUsersList([]);
//       openDialog({
//         title: "Error fetching users data",
//         description: error.message || "Failed to fetch users",
//         destructive: true,
//       });
//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   const handleRoleSelect = (role) => {
//     setRoleDetails({
//       ROLE_NAME: role.ROLE_NAME,
//       ROLE_ID: role.ROLE_ID,
//       ROLE_DESCRIPTION: role.ROLE_DESCRIPTION || "",
//     });
//     setOriginalRoleName(role.ROLE_NAME);
//     setIsRoleSaved(role.ROLE_ID !== "New");
//     setIsNewRole(role.ROLE_ID === "New");
//     setIsEditMode(false);
//     setSelectedUsers([]);

//     if (role.ROLE_ID !== "New") {
//       fetchUsersForRole(role.ROLE_ID);
//     } else {
//       setSelectedUsers([]);
//     }
//     setOpenRolePopover(false);
//   };

//   const handleUserSelect = useCallback((user) => {
//     setSelectedUsers((prev) => {
//       const exists = prev.some((u) => u.id === user.id);
//       if (exists) {
//         return prev.filter((u) => u.id !== user.id);
//       } else {
//         return [...prev, user];
//       }
//     });
//   }, []);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setRoleDetails((prev) => {
//       const newDetails = { ...prev, [name]: value };
//       if (
//         !isEditMode &&
//         (name === "ROLE_DESCRIPTION" || name === "ROLE_NAME")
//       ) {
//         setIsRoleSaved(false);
//       }
//       return newDetails;
//     });
//   };

//   const enableEditMode = () => {
//     setIsEditMode(true);
//     setIsRoleSaved(false);
//   };

//   const cancelEdit = () => {
//     const originalRole = rolesList.find(
//       (role) => role.ROLE_ID === roleDetails.ROLE_ID,
//     );
//     if (originalRole) {
//       setRoleDetails({
//         ROLE_ID: originalRole.ROLE_ID,
//         ROLE_NAME: originalRole.ROLE_NAME,
//         ROLE_DESCRIPTION: originalRole.ROLE_DESCRIPTION,
//       });
//     }
//     setIsEditMode(false);
//     setIsRoleSaved(true);
//   };

//   const showDeleteConfirmation = (role) => {
//     setRoleToDelete(role);
//   };

//   const handleDelete = async (role) => {
//     setIsDeleting(true);
//     try {
//       const deleteUsersPayload = {
//         UserName: userData.currentUserLogin,
//         DataModelName: "general_roles_users",
//         WhereCondition: `ROLE_ID = '${role.ROLE_ID}'`,
//       };

//       await callSoapService(
//         userData.clientURL,
//         "DataModel_DeleteData",
//         deleteUsersPayload,
//       );

//       const deleteRolePayLoad = {
//         UserName: userData.currentUserLogin,
//         DataModelName: "general_roles_master",
//         WhereCondition: `ROLE_ID = '${role.ROLE_ID}'`,
//       };

//       const deleteResponse = await callSoapService(
//         userData.clientURL,
//         "DataModel_DeleteData",
//         deleteRolePayLoad,
//       );

//       setRolesList((prev) => prev.filter((r) => r.ROLE_ID !== role.ROLE_ID));
//       setSavedConfigs((prev) =>
//         prev.filter((config) => config.role.ROLE_ID !== role.ROLE_ID),
//       );

//       if (roleDetails.ROLE_ID === role.ROLE_ID) {
//         setRoleDetails({ ROLE_NAME: "", ROLE_ID: "NEW", ROLE_DESCRIPTION: "" });
//         setSelectedUsers([]);
//         setIsRoleSaved(false);
//         setIsNewRole(false);
//         setIsEditMode(false);
//       }

//       openDialog({
//         title: "Role deleted successfully",
//         description:
//           deleteResponse || "Role and associated users have been removed",
//         duration: 2000,
//       });
//     } catch (error) {
//       openDialog({
//         title: "Error deleting role",
//         description: error.message || "Failed to delete role",
//         destructive: true,
//       });
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const toTitleCase = (str) => {
//     if (!str) return "";
//     return str.replace(
//       /\w\S*/g,
//       (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(),
//     );
//   };

//   const handleSaveRoleDetails = async () => {
//     if (!roleDetails.ROLE_NAME.trim()) {
//       openDialog({ title: "Role name is required", destructive: true });
//       return;
//     }

//     if (!roleDetails.ROLE_DESCRIPTION.trim()) {
//       openDialog({ title: "Role description is required", destructive: true });
//       return;
//     }

//     if (isNewRole) {
//       const roleExists = rolesList.some(
//         (role) =>
//           role.ROLE_NAME.toLowerCase() === roleDetails.ROLE_NAME.toLowerCase(),
//       );

//       if (roleExists) {
//         openDialog({
//           title: "Role already exists",
//           description: "Please choose a different role name",
//           destructive: true,
//         });
//         return;
//       }
//     }

//     if (isEditMode) {
//       const roleExists = rolesList.some(
//         (role) =>
//           role.ROLE_NAME.toLowerCase() ===
//             roleDetails.ROLE_NAME.toLowerCase() &&
//           role.ROLE_ID !== roleDetails.ROLE_ID,
//       );

//       if (roleExists) {
//         openDialog({
//           title: "Role name already taken",
//           description: "Please choose a different role name",
//           destructive: true,
//         });
//         return;
//       }
//     }

//     try {
//       const roleFormData = {
//         ROLE_ID: isNewRole ? -1 : roleDetails.ROLE_ID,
//         ROLE_NAME: roleDetails.ROLE_NAME,
//         ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
//         USER_NAME: userData.currentUserName,
//         ENT_DATE: "",
//       };

//       const convertedDataModel = convertDataModelToStringData(
//         "general_roles_master",
//         roleFormData,
//       );

//       const roleSavePayload = {
//         UserName: userData.currentUserLogin,
//         DModelData: convertedDataModel,
//       };

//       const saveResponse = await callSoapService(
//         userData.clientURL,
//         "DataModel_SaveData",
//         roleSavePayload,
//       );

//       let newRoleId = roleDetails.ROLE_ID;

//       if (isNewRole) {
//         try {
//           if (
//             typeof saveResponse === "string" &&
//             saveResponse.includes("ID:")
//           ) {
//             const idMatch = saveResponse.match(/ID:\s*(\d+)/i);
//             if (idMatch && idMatch[1]) {
//               newRoleId = idMatch[1];
//             }
//           }
//         } catch (error) {
//           // Silently handle parsing error
//         }

//         if (newRoleId === "New" || newRoleId === -1 || !newRoleId) {
//           const existingIds = rolesList
//             .map((role) => parseInt(role.ROLE_ID))
//             .filter((id) => !isNaN(id));
//           const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0;
//           newRoleId = (maxId + 1).toString();
//         }

//         const newRole = {
//           ROLE_NAME: roleDetails.ROLE_NAME,
//           ROLE_ID: newRoleId,
//           ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
//         };

//         setRolesList((prev) => [...prev, newRole]);
//       } else if (isEditMode) {
//         setRolesList((prev) =>
//           prev.map((role) =>
//             role.ROLE_ID === roleDetails.ROLE_ID
//               ? {
//                   ...role,
//                   ROLE_NAME: roleDetails.ROLE_NAME,
//                   ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
//                 }
//               : role,
//           ),
//         );

//         setSavedConfigs((prev) =>
//           prev.map((config) =>
//             config.role.ROLE_ID === roleDetails.ROLE_ID
//               ? {
//                   ...config,
//                   role: {
//                     ...config.role,
//                     ROLE_NAME: roleDetails.ROLE_NAME,
//                     ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
//                   },
//                 }
//               : config,
//           ),
//         );
//       }

//       setRoleDetails((prev) => ({ ...prev, ROLE_ID: newRoleId }));
//       setIsRoleSaved(true);
//       setIsNewRole(false);
//       setIsEditMode(false);
//       setOriginalRoleName(roleDetails.ROLE_NAME);

//       openDialog({
//         title: isEditMode
//           ? "Role details updated successfully"
//           : "Role details saved successfully",
//         description: saveResponse || `Changes have been saved to the database`,
//       });

//       fetchRolesData();
//     } catch (error) {
//       openDialog({
//         title: isEditMode
//           ? "Error updating role details"
//           : "Error saving role details",
//         description: error.message || "Please try again.",
//         destructive: true,
//       });
//     }
//   };

//   const handleSave = async () => {
//     if (selectedUsers.length === 0) {
//       openDialog({
//         title: "No users selected",
//         description: "Please select at least one user",
//         destructive: true,
//       });
//       return;
//     }

//     try {
//       for (const user of selectedUsers) {
//         const userRoleData = {
//           ROLE_ID: roleDetails.ROLE_ID,
//           USER_NAME: user.name,
//           IS_ACTIVE: "T",
//         };

//         const data = convertDataModelToStringData(
//           "general_roles_users",
//           userRoleData,
//         );

//         const savePayload = {
//           UserName: userData.currentUserLogin,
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
//             `Failed to save user ${user.name} to role ${roleDetails.ROLE_NAME}`,
//           );
//         }
//       }

//       const config = {
//         role: roleDetails,
//         users: selectedUsers.map((user) => ({ name: user.name })),
//       };

//       setSavedConfigs((prev) => [...prev, config]);

//       openDialog({
//         title: "Success",
//         description: `Saved ${selectedUsers.length} user(s) to role ${roleDetails.ROLE_NAME}`,
//       });
//     } catch (error) {
//       console.error("Save error:", error);

//       openDialog({
//         title: "Save failed",
//         description: error.message || "Failed to save user-role mappings",
//         destructive: true,
//       });
//     }
//   };

//   const handleUserDelete = async (userId, userName) => {
//     try {
//       if (roleDetails.ROLE_ID !== "New") {
//         const deletePayload = {
//           UserName: userData.currentUserLogin,
//           DataModelName: "general_roles_users",
//           WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}' AND USER_NAME = '${userName}'`,
//         };

//         await callSoapService(
//           userData.clientURL,
//           "DataModel_DeleteData",
//           deletePayload,
//         );
//       }

//       setSelectedUsers((prev) => prev.filter((u) => u.id !== userId));

//       setSavedConfigs((prev) =>
//         prev.map((config) => {
//           if (config.role.ROLE_ID === roleDetails.ROLE_ID) {
//             return {
//               ...config,
//               users: config.users.filter((u) => u.name !== userName),
//             };
//           }
//           return config;
//         }),
//       );

//       openDialog({
//         title: "User removed",
//         description: `User ${userName} has been removed from role ${roleDetails.ROLE_NAME}`,
//       });
//     } catch (error) {
//       openDialog({
//         title: "Error removing user",
//         description: error.message || "Failed to remove user from role",
//         destructive: true,
//       });
//     }
//   };

//   const canSaveConfiguration = isRoleSaved && selectedUsers.length > 0;

//   if (!userData?.isAdmin) {
//     return <AccessDenied />;
//   }

//   return (
//     <div className=" p-0">
//       <div className="mx-auto space-y-6">
//         {/* Header */}
//         <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//           <div className="space-y-2">
//             <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
//               User Role Management
//             </h1>
//             <p className="text-gray-600 dark:text-gray-400">
//               Create and manage user roles with specific permissions and access
//               controls
//             </p>
//           </div>
//           <Badge variant="outline" className="gap-2 px-3 py-1">
//             <Shield className="h-4 w-4" />
//             <span>Admin Access Required</span>
//           </Badge>
//         </div>

//         {/* Main Content */}
//         <Tabs
//           defaultValue="role-details"
//           className="space-y-6"
//           onValueChange={setActiveTab}
//         >
//           <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-flex">
//             <TabsTrigger value="role-details" className="gap-2">
//               <ShieldCheck className="h-4 w-4" />
//               Role Details
//             </TabsTrigger>
//             <TabsTrigger value="assign-users" className="gap-2">
//               <UserPlus className="h-4 w-4" />
//               Assign Users
//             </TabsTrigger>
//           </TabsList>

//           <TabsContent value="role-details" className="space-y-6">
//             <Card className="border shadow-lg">
//               <CardHeader className="pb-3">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <CardTitle className="text-xl flex items-center gap-2">
//                       <Shield className="h-6 w-6 text-primary" />
//                       Role Configuration
//                     </CardTitle>
//                     <CardDescription>
//                       Create or edit role details and descriptions
//                     </CardDescription>
//                   </div>
//                   <Badge
//                     variant={isNewRole ? "default" : "secondary"}
//                     className="gap-1"
//                   >
//                     {isNewRole ? (
//                       <>
//                         <Plus className="h-3 w-3" />
//                         New Role
//                       </>
//                     ) : (
//                       <>
//                         <BadgeCheck className="h-3 w-3" />
//                         Existing Role
//                       </>
//                     )}
//                   </Badge>
//                 </div>
//               </CardHeader>
//               <CardContent className="space-y-6">
//                 {/* Role Selection */}
//                 <div className="space-y-4">
//                   <div className="flex items-center gap-2">
//                     <Label className="text-sm font-medium">Select Role</Label>
//                     {loadingRoles && (
//                       <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
//                     )}
//                   </div>

//                   <Popover
//                     open={openRolePopover}
//                     onOpenChange={setOpenRolePopover}
//                   >
//                     <PopoverTrigger asChild>
//                       <Button
//                         variant="outline"
//                         role="combobox"
//                         className="w-full justify-between h-12 px-4 text-base border-2"
//                       >
//                         <div className="flex items-center gap-3">
//                           {roleDetails.ROLE_NAME ? (
//                             <>
//                               <Shield className="h-5 w-5 text-primary" />
//                               <span className="font-medium">
//                                 {roleDetails.ROLE_NAME}
//                               </span>
//                               {roleDetails.ROLE_ID !== "New" && (
//                                 <Badge variant="secondary" className="ml-2">
//                                   ID: {roleDetails.ROLE_ID}
//                                 </Badge>
//                               )}
//                             </>
//                           ) : (
//                             <span className="text-muted-foreground">
//                               Select a role or create new...
//                             </span>
//                           )}
//                         </div>
//                         <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
//                       </Button>
//                     </PopoverTrigger>
//                     <PopoverContent className="w-[400px] p-0" align="start">
//                       <Command>
//                         <div className="border-b px-3 py-2">
//                           <CommandInput
//                             placeholder="Search roles or type to create new..."
//                             value={roleSearchInput}
//                             onValueChange={setRoleSearchInput}
//                           />
//                         </div>
//                         <CommandList>
//                           <CommandEmpty className="py-6 text-center">
//                             <div className="space-y-3">
//                               <ShieldAlert className="mx-auto h-8 w-8 text-muted-foreground" />
//                               <p className="text-sm">No role found</p>
//                               {roleSearchInput.trim() && (
//                                 <Button
//                                   onClick={() => {
//                                     const newRole = toTitleCase(
//                                       roleSearchInput.trim(),
//                                     );
//                                     setRoleDetails({
//                                       ROLE_NAME: newRole,
//                                       ROLE_ID: "New",
//                                       ROLE_DESCRIPTION: "",
//                                     });
//                                     setIsNewRole(true);
//                                     setOpenRolePopover(false);
//                                   }}
//                                   className="gap-2"
//                                 >
//                                   <Plus className="h-4 w-4" />
//                                   Create "{roleSearchInput}"
//                                 </Button>
//                               )}
//                             </div>
//                           </CommandEmpty>
//                           <CommandGroup>
//                             <CommandItem
//                               value="new-role"
//                               onSelect={() => {
//                                 setRoleDetails({
//                                   ROLE_NAME: "",
//                                   ROLE_ID: "New",
//                                   ROLE_DESCRIPTION: "",
//                                 });
//                                 setIsNewRole(true);
//                                 setOpenRolePopover(false);
//                               }}
//                               className="gap-3"
//                             >
//                               <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
//                                 <Plus className="h-4 w-4 text-primary" />
//                               </div>
//                               <div>
//                                 <p className="font-medium">Create New Role</p>
//                                 <p className="text-xs text-muted-foreground">
//                                   Start fresh with a new role
//                                 </p>
//                               </div>
//                             </CommandItem>
//                             <CommandSeparator />
//                             {rolesList.map((role) => (
//                               <CommandItem
//                                 key={role.ROLE_ID}
//                                 value={role.ROLE_NAME}
//                                 onSelect={() => handleRoleSelect(role)}
//                                 className="gap-3 py-3"
//                               >
//                                 <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
//                                   <Shield className="h-4 w-4" />
//                                 </div>
//                                 <div className="flex-1">
//                                   <div className="flex items-center gap-2">
//                                     <p className="font-medium">
//                                       {role.ROLE_NAME}
//                                     </p>
//                                     <Badge
//                                       variant="outline"
//                                       className="text-xs"
//                                     >
//                                       ID: {role.ROLE_ID}
//                                     </Badge>
//                                   </div>
//                                   {role.ROLE_DESCRIPTION && (
//                                     <p className="text-xs text-muted-foreground truncate">
//                                       {role.ROLE_DESCRIPTION}
//                                     </p>
//                                   )}
//                                 </div>
//                                 <Check
//                                   className={cn(
//                                     "h-4 w-4",
//                                     roleDetails.ROLE_ID === role.ROLE_ID
//                                       ? "opacity-100"
//                                       : "opacity-0",
//                                   )}
//                                 />
//                               </CommandItem>
//                             ))}
//                           </CommandGroup>
//                         </CommandList>
//                       </Command>
//                     </PopoverContent>
//                   </Popover>
//                 </div>

//                 {/* Role Details Form */}
//                 {roleDetails.ROLE_NAME && (
//                   <div className="space-y-6 rounded-lg border bg-card p-6">
//                     <div className="flex items-center justify-between">
//                       <h3 className="text-lg font-semibold">Role Details</h3>
//                       {isRoleSaved &&
//                         roleDetails.ROLE_ID !== "New" &&
//                         !isEditMode && (
//                           <Badge
//                             variant="outline"
//                             className="gap-1 bg-green-50 text-green-700 dark:bg-green-900/20"
//                           >
//                             <Check className="h-3 w-3" />
//                             Saved
//                           </Badge>
//                         )}
//                     </div>

//                     <div className="grid gap-6 md:grid-cols-2">
//                       <div className="space-y-3">
//                         <Label
//                           htmlFor="ROLE_ID"
//                           className="text-sm font-medium"
//                         >
//                           Role ID
//                         </Label>
//                         <div className="relative">
//                           <Input
//                             id="ROLE_ID"
//                             value={roleDetails.ROLE_ID}
//                             disabled
//                             className="h-11 bg-muted/50 font-mono"
//                           />
//                           <Badge
//                             variant="secondary"
//                             className="absolute right-3 top-1/2 -translate-y-1/2"
//                           >
//                             Auto-generated
//                           </Badge>
//                         </div>
//                       </div>

//                       <div className="space-y-3">
//                         <Label
//                           htmlFor="ROLE_NAME"
//                           className="text-sm font-medium"
//                         >
//                           Role Name
//                         </Label>
//                         <Input
//                           id="ROLE_NAME"
//                           name="ROLE_NAME"
//                           value={roleDetails.ROLE_NAME}
//                           onChange={handleInputChange}
//                           disabled={!isEditMode && isRoleSaved}
//                           placeholder="Enter role name"
//                           className="h-11"
//                         />
//                       </div>
//                     </div>

//                     <div className="space-y-3">
//                       <Label
//                         htmlFor="ROLE_DESCRIPTION"
//                         className="text-sm font-medium"
//                       >
//                         Description
//                       </Label>
//                       <Textarea
//                         id="ROLE_DESCRIPTION"
//                         name="ROLE_DESCRIPTION"
//                         value={roleDetails.ROLE_DESCRIPTION}
//                         onChange={handleInputChange}
//                         disabled={!isEditMode && isRoleSaved}
//                         placeholder="Describe the role's purpose and permissions..."
//                         className="min-h-[120px] resize-none"
//                       />
//                       <p className="text-xs text-muted-foreground">
//                         Provide a clear description of what this role entails
//                       </p>
//                     </div>
//                   </div>
//                 )}
//               </CardContent>
//               <CardFooter className="flex flex-col gap-3 border-t px-6 py-4 sm:flex-row sm:justify-between">
//                 <div className="text-sm text-muted-foreground">
//                   {isRoleSaved ? (
//                     <span className="flex items-center gap-2">
//                       <Check className="h-4 w-4 text-green-600" />
//                       Role details saved. You can now assign users.
//                     </span>
//                   ) : (
//                     "Complete the form to save role details"
//                   )}
//                 </div>
//                 <div className="flex gap-2">
//                   {!isEditMode &&
//                     isRoleSaved &&
//                     roleDetails.ROLE_ID !== "New" && (
//                       <>
//                         <AlertDialog>
//                           <AlertDialogTrigger asChild>
//                             <Button
//                               variant="ghost"
//                               size="sm"
//                               className="text-red-600 hover:text-red-700 hover:bg-red-50"
//                             >
//                               <Trash2 className="mr-2 h-4 w-4" />
//                               Delete
//                             </Button>
//                           </AlertDialogTrigger>
//                           <AlertDialogContent>
//                             <AlertDialogHeader>
//                               <AlertDialogTitle className="flex items-center gap-2">
//                                 <AlertTriangle className="h-5 w-5 text-red-500" />
//                                 Delete Role
//                               </AlertDialogTitle>
//                               <AlertDialogDescription>
//                                 This will permanently delete the role "
//                                 {roleDetails.ROLE_NAME}" and remove all user
//                                 assignments. This action cannot be undone.
//                               </AlertDialogDescription>
//                             </AlertDialogHeader>
//                             <AlertDialogFooter>
//                               <AlertDialogCancel>Cancel</AlertDialogCancel>
//                               <AlertDialogAction
//                                 onClick={() => handleDelete(roleDetails)}
//                                 className="bg-red-500 hover:bg-red-600"
//                               >
//                                 Delete Role
//                               </AlertDialogAction>
//                             </AlertDialogFooter>
//                           </AlertDialogContent>
//                         </AlertDialog>
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           onClick={enableEditMode}
//                           className="gap-2"
//                         >
//                           <Edit className="h-4 w-4" />
//                           Edit Role
//                         </Button>
//                       </>
//                     )}

//                   {isEditMode && (
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={cancelEdit}
//                       className="gap-2"
//                     >
//                       <X className="h-4 w-4" />
//                       Cancel Edit
//                     </Button>
//                   )}

//                   {(!isRoleSaved || isNewRole || isEditMode) && (
//                     <Button
//                       onClick={handleSaveRoleDetails}
//                       disabled={
//                         !roleDetails.ROLE_NAME || !roleDetails.ROLE_DESCRIPTION
//                       }
//                       className="gap-2"
//                     >
//                       <Save className="h-4 w-4" />
//                       {isEditMode ? "Update Role" : "Save Role"}
//                     </Button>
//                   )}
//                 </div>
//               </CardFooter>
//             </Card>
//           </TabsContent>

//           <TabsContent value="assign-users" className="space-y-6">
//             <Card
//               className={cn(
//                 "border shadow-lg transition-all duration-300",
//                 !isRoleSaved && "opacity-60 pointer-events-none",
//               )}
//             >
//               <CardHeader className="pb-3">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <CardTitle className="text-xl flex items-center gap-2">
//                       <Users className="h-6 w-6 text-primary" />
//                       User Assignment
//                     </CardTitle>
//                     <CardDescription>
//                       {isRoleSaved
//                         ? `Assign users to ${roleDetails.ROLE_NAME || "selected role"}`
//                         : "Save role details first to assign users"}
//                     </CardDescription>
//                   </div>
//                   {isRoleSaved && selectedUsers.length > 0 && (
//                     <Badge variant="default" className="gap-1">
//                       <Users className="h-3 w-3" />
//                       {selectedUsers.length} user
//                       {selectedUsers.length !== 1 ? "s" : ""} selected
//                     </Badge>
//                   )}
//                 </div>
//               </CardHeader>
//               <CardContent className="space-y-6">
//                 {!isRoleSaved ? (
//                   <div className="rounded-lg border-2 border-dashed border-muted p-8 text-center">
//                     <ShieldAlert className="mx-auto h-12 w-12 text-muted-foreground" />
//                     <h3 className="mt-4 text-lg font-semibold">
//                       Role Not Saved
//                     </h3>
//                     <p className="mt-2 text-sm text-muted-foreground">
//                       Please save the role details first before assigning users.
//                     </p>
//                   </div>
//                 ) : (
//                   <>
//                     {/* User Search and Selection */}
//                     <div className="grid gap-6 lg:grid-cols-2">
//                       <div className="space-y-4">
//                         <div className="space-y-2">
//                           <Label className="text-sm font-medium">
//                             Available Users
//                           </Label>
//                           <div className="relative">
//                             <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//                             <Input
//                               placeholder="Search users..."
//                               value={searchQuery}
//                               onChange={(e) => setSearchQuery(e.target.value)}
//                               className="h-11 pl-10"
//                             />
//                           </div>
//                         </div>

//                         <Popover>
//                           <PopoverTrigger asChild>
//                             <Button
//                               variant="outline"
//                               className="w-full justify-between h-11"
//                             >
//                               <div className="flex items-center gap-2">
//                                 <UserPlus className="h-4 w-4" />
//                                 <span>Select Users</span>
//                               </div>
//                               <ChevronDown className="h-4 w-4 opacity-50" />
//                             </Button>
//                           </PopoverTrigger>
//                           <PopoverContent
//                             className="w-[400px] p-0"
//                             align="start"
//                           >
//                             <Command>
//                               <CommandInput placeholder="Type to search users..." />
//                               <CommandList>
//                                 <CommandEmpty>
//                                   <div className="p-6 text-center">
//                                     <Users className="mx-auto h-8 w-8 text-muted-foreground" />
//                                     <p className="mt-2 text-sm">
//                                       No users found
//                                     </p>
//                                   </div>
//                                 </CommandEmpty>
//                                 <CommandGroup className="max-h-[300px] overflow-y-auto">
//                                   {loadingUsers ? (
//                                     <div className="p-4 text-center">
//                                       <Loader2 className="mx-auto h-6 w-6 animate-spin" />
//                                       <p className="mt-2 text-sm">
//                                         Loading users...
//                                       </p>
//                                     </div>
//                                   ) : (
//                                     usersList
//                                       .filter((user) =>
//                                         user.name
//                                           .toLowerCase()
//                                           .includes(searchQuery.toLowerCase()),
//                                       )
//                                       .map((user) => (
//                                         <CommandItem
//                                           key={user.id}
//                                           onSelect={() =>
//                                             handleUserSelect(user)
//                                           }
//                                           className="py-3"
//                                         >
//                                           <div className="flex w-full items-center justify-between">
//                                             <div className="flex items-center gap-3">
//                                               <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
//                                                 <span className="text-xs font-medium">
//                                                   {user.name
//                                                     .charAt(0)
//                                                     .toUpperCase()}
//                                                 </span>
//                                               </div>
//                                               <span className="font-medium">
//                                                 {user.name}
//                                               </span>
//                                             </div>
//                                             {selectedUsers.some(
//                                               (u) => u.id === user.id,
//                                             ) && (
//                                               <Check className="h-4 w-4 text-primary" />
//                                             )}
//                                           </div>
//                                         </CommandItem>
//                                       ))
//                                   )}
//                                 </CommandGroup>
//                               </CommandList>
//                             </Command>
//                           </PopoverContent>
//                         </Popover>
//                       </div>

//                       <div className="space-y-4">
//                         <div className="flex items-center justify-between">
//                           <Label className="text-sm font-medium">
//                             Selected Users
//                           </Label>
//                           {selectedUsers.length > 0 && (
//                             <Button
//                               variant="ghost"
//                               size="sm"
//                               onClick={() => setSelectedUsers([])}
//                               className="h-8 text-sm text-red-600"
//                             >
//                               <Trash2 className="mr-1 h-3 w-3" />
//                               Clear All
//                             </Button>
//                           )}
//                         </div>

//                         {selectedUsers.length > 0 ? (
//                           <ScrollArea className="h-[200px] rounded-lg border">
//                             <div className="p-4">
//                               <div className="space-y-2">
//                                 {selectedUsers.map((user) => (
//                                   <div
//                                     key={user.id}
//                                     className="flex items-center justify-between rounded-lg border bg-card p-3"
//                                   >
//                                     <div className="flex items-center gap-3">
//                                       <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20">
//                                         <span className="text-xs font-medium">
//                                           {user.name.charAt(0).toUpperCase()}
//                                         </span>
//                                       </div>
//                                       <span className="font-medium">
//                                         {user.name}
//                                       </span>
//                                     </div>
//                                     <TooltipProvider>
//                                       <Tooltip>
//                                         <TooltipTrigger asChild>
//                                           <Button
//                                             variant="ghost"
//                                             size="icon"
//                                             onClick={() =>
//                                               handleUserDelete(
//                                                 user.id,
//                                                 user.name,
//                                               )
//                                             }
//                                             className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
//                                           >
//                                             <X className="h-4 w-4" />
//                                           </Button>
//                                         </TooltipTrigger>
//                                         <TooltipContent>
//                                           <p>Remove user</p>
//                                         </TooltipContent>
//                                       </Tooltip>
//                                     </TooltipProvider>
//                                   </div>
//                                 ))}
//                               </div>
//                             </div>
//                           </ScrollArea>
//                         ) : (
//                           <div className="flex h-[200px] items-center justify-center rounded-lg border-2 border-dashed border-muted">
//                             <div className="text-center">
//                               <Users className="mx-auto h-8 w-8 text-muted-foreground" />
//                               <p className="mt-2 text-sm text-muted-foreground">
//                                 No users selected yet
//                               </p>
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     </div>

//                     {/* Selected Users Table */}
//                     {selectedUsers.length > 0 && (
//                       <div className="space-y-4">
//                         <div className="flex items-center justify-between">
//                           <h3 className="text-lg font-semibold">
//                             Assignment Summary
//                           </h3>
//                           <Badge variant="secondary" className="gap-1">
//                             <Filter className="h-3 w-3" />
//                             {selectedUsers.length} of {usersList.length} users
//                           </Badge>
//                         </div>
//                         <div className="rounded-lg border">
//                           <Table>
//                             <TableHeader className="bg-muted/50">
//                               <TableRow>
//                                 <TableHead className="w-[60%]">
//                                   User Name
//                                 </TableHead>
//                                 <TableHead className="w-[30%]">
//                                   Status
//                                 </TableHead>
//                                 <TableHead className="w-[10%] text-right">
//                                   Action
//                                 </TableHead>
//                               </TableRow>
//                             </TableHeader>
//                             <TableBody>
//                               {selectedUsers.map((user) => (
//                                 <TableRow key={user.id}>
//                                   <TableCell className="font-medium">
//                                     <div className="flex items-center gap-3">
//                                       <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
//                                         <span className="text-xs font-medium">
//                                           {user.name.charAt(0).toUpperCase()}
//                                         </span>
//                                       </div>
//                                       {user.name}
//                                     </div>
//                                   </TableCell>
//                                   <TableCell>
//                                     <Badge
//                                       variant="outline"
//                                       className="gap-1 bg-green-50 text-green-700 dark:bg-green-900/20"
//                                     >
//                                       <Check className="h-3 w-3" />
//                                       Selected
//                                     </Badge>
//                                   </TableCell>
//                                   <TableCell className="text-right">
//                                     <Button
//                                       variant="ghost"
//                                       size="icon"
//                                       onClick={() =>
//                                         handleUserDelete(user.id, user.name)
//                                       }
//                                       className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
//                                     >
//                                       <Trash2 className="h-4 w-4" />
//                                     </Button>
//                                   </TableCell>
//                                 </TableRow>
//                               ))}
//                             </TableBody>
//                           </Table>
//                         </div>
//                       </div>
//                     )}
//                   </>
//                 )}
//               </CardContent>
//               <CardFooter className="flex flex-col gap-3 border-t px-6 py-4 sm:flex-row sm:justify-between">
//                 <div className="text-sm text-muted-foreground">
//                   {isRoleSaved ? (
//                     selectedUsers.length > 0 ? (
//                       <span className="flex items-center gap-2">
//                         <Check className="h-4 w-4 text-green-600" />
//                         Ready to save {selectedUsers.length} user assignment
//                         {selectedUsers.length !== 1 ? "s" : ""}
//                       </span>
//                     ) : (
//                       "Select users to assign them to this role"
//                     )
//                   ) : (
//                     "Save role details to enable user assignment"
//                   )}
//                 </div>
//                 {isRoleSaved && selectedUsers.length > 0 && (
//                   <Button onClick={handleSave} className="gap-2" size="lg">
//                     <Save className="h-5 w-5" />
//                     Save User Assignments
//                   </Button>
//                 )}
//               </CardFooter>
//             </Card>
//           </TabsContent>
//         </Tabs>

//         {/* Saved Configurations */}
//         {savedConfigs.length > 0 && (
//           <Card className="border shadow-lg">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <BadgeCheck className="h-5 w-5 text-primary" />
//                 Saved Configurations
//               </CardTitle>
//               <CardDescription>
//                 Previously saved role-user assignments
//               </CardDescription>
//             </CardHeader>
//             <CardContent>
//               <ScrollArea className="h-[300px]">
//                 <div className="space-y-4">
//                   {savedConfigs.map((config, index) => (
//                     <div
//                       key={`${config.role.ROLE_ID}-${index}`}
//                       className="rounded-lg border bg-card p-4"
//                     >
//                       <div className="flex items-start justify-between">
//                         <div className="space-y-2">
//                           <div className="flex items-center gap-3">
//                             <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
//                               <Shield className="h-5 w-5 text-primary" />
//                             </div>
//                             <div>
//                               <h4 className="font-semibold">
//                                 {config.role.ROLE_NAME}
//                               </h4>
//                               <p className="text-sm text-muted-foreground">
//                                 {config.role.ROLE_DESCRIPTION}
//                               </p>
//                             </div>
//                           </div>
//                           <div className="ml-12">
//                             <div className="flex items-center gap-2">
//                               <Users className="h-4 w-4 text-muted-foreground" />
//                               <span className="text-sm font-medium">
//                                 Assigned Users:
//                               </span>
//                               <Badge variant="secondary">
//                                 {config.users.length} user
//                                 {config.users.length !== 1 ? "s" : ""}
//                               </Badge>
//                             </div>
//                             {config.users.length > 0 && (
//                               <div className="mt-2 flex flex-wrap gap-2">
//                                 {config.users.map((user, idx) => (
//                                   <Badge
//                                     key={idx}
//                                     variant="outline"
//                                     className="gap-1"
//                                   >
//                                     <span className="text-xs">{user.name}</span>
//                                   </Badge>
//                                 ))}
//                               </div>
//                             )}
//                           </div>
//                         </div>
//                         <Badge variant="outline" className="ml-2">
//                           ID: {config.role.ROLE_ID}
//                         </Badge>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </ScrollArea>
//             </CardContent>
//           </Card>
//         )}

//         {/* Statistics Footer */}
//         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//           <div className="rounded-lg border bg-card p-4">
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
//                 <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" />
//               </div>
//               <div>
//                 <p className="text-sm font-medium text-muted-foreground">
//                   Total Roles
//                 </p>
//                 <p className="text-2xl font-bold">{rolesList.length}</p>
//               </div>
//             </div>
//           </div>
//           <div className="rounded-lg border bg-card p-4">
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
//                 <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
//               </div>
//               <div>
//                 <p className="text-sm font-medium text-muted-foreground">
//                   Total Users
//                 </p>
//                 <p className="text-2xl font-bold">{usersList.length}</p>
//               </div>
//             </div>
//           </div>
//           <div className="rounded-lg border bg-card p-4">
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
//                 <UserPlus className="h-5 w-5 text-purple-600 dark:text-purple-400" />
//               </div>
//               <div>
//                 <p className="text-sm font-medium text-muted-foreground">
//                   Assigned Users
//                 </p>
//                 <p className="text-2xl font-bold">{selectedUsers.length}</p>
//               </div>
//             </div>
//           </div>
//           <div className="rounded-lg border bg-card p-4">
//             <div className="flex items-center gap-3">
//               <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/30">
//                 <BadgeCheck className="h-5 w-5 text-orange-600 dark:text-orange-400" />
//               </div>
//               <div>
//                 <p className="text-sm font-medium text-muted-foreground">
//                   Saved Configs
//                 </p>
//                 <p className="text-2xl font-bold">{savedConfigs.length}</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };
import AccessDenied from "@/components/AccessDenied";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { callSoapService } from "@/api/callSoapService";
import { convertDataModelToStringData } from "@/utils/dataModelConverter";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@radix-ui/react-popover";
import {
  AlertTriangle,
  Check,
  ChevronsUpDown,
  Edit,
  Search,
  Trash2,
  Save,
  X,
  UserPlus,
  Users,
  Shield,
  Plus,
  Loader2,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

export const UserRolePage = () => {
  const [roleDetails, setRoleDetails] = useState({
    ROLE_NAME: "",
    ROLE_ID: "New",
    ROLE_DESCRIPTION: "",
  });
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [rolesList, setRolesList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [openRolePopover, setOpenRolePopover] = useState(false);
  const [roleSearchInput, setRoleSearchInput] = useState("");
  const [savedConfigs, setSavedConfigs] = useState([]);
  const [isNewRole, setIsNewRole] = useState(false);
  const [isRoleSaved, setIsRoleSaved] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [originalRoleName, setOriginalRoleName] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [hasFetchedUsers, setHasFetchedUsers] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const { userData } = useAuth();

  useEffect(() => {
    if (!hasFetchedUsers && userData.clientURL) {
      fetchRolesData();
      fetchUsersData();
      setHasFetchedUsers(true);
    }
  }, [userData.clientURL, hasFetchedUsers]);

  const fetchRolesData = async () => {
    setLoadingRoles(true);
    try {
      const payload = {
        DataModelName: "general_roles_master",
        WhereCondition: "",
        Orderby: "ROLE_ID",
      };
      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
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

  const fetchUsersForRole = async (ROLE_ID) => {
    setLoadingUsers(true);
    try {
      const payload = {
        DataModelName: "general_roles_users",
        WhereCondition: `ROLE_ID = '${ROLE_ID}'`,
        Orderby: "USER_NAME",
      };
      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );
      const usersArray = Array.isArray(response)
        ? response
        : response?.data || [];
      const formattedUsers = usersArray.map((user) => ({
        id: user.USER_NAME,
        name: user.USER_NAME?.trim() || `User`,
      }));
      setSelectedUsers(formattedUsers);
    } catch (error) {
      openDialog({
        title: "Error fetching users for role",
        description: error.message || "Failed to fetch users",
        destructive: true,
      });
      setSelectedUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchUsersData = async () => {
    setLoadingUsers(true);
    try {
      const payload = {
        DataModelName: "user_master",
        WhereCondition: "",
        Orderby: "USER_NAME",
      };
      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );
      const usersArray = Array.isArray(response)
        ? response
        : response?.data || [];
      const formattedUsers = usersArray.map((user) => ({
        id: user.USER_NAME,
        name: user.USER_NAME?.trim() || `User`,
      }));
      setUsersList(formattedUsers);
    } catch (error) {
      setUsersList([]);
      openDialog({
        title: "Error fetching users data",
        description: error.message || "Failed to fetch users",
        destructive: true,
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleRoleSelect = (role) => {
    setRoleDetails({
      ROLE_NAME: role.ROLE_NAME,
      ROLE_ID: role.ROLE_ID,
      ROLE_DESCRIPTION: role.ROLE_DESCRIPTION || "",
    });
    setOriginalRoleName(role.ROLE_NAME);
    setIsRoleSaved(role.ROLE_ID !== "New");
    setIsNewRole(role.ROLE_ID === "New");
    setIsEditMode(false);
    setSelectedUsers([]);
    if (role.ROLE_ID !== "New") {
      fetchUsersForRole(role.ROLE_ID);
    } else {
      setSelectedUsers([]);
    }
    setOpenRolePopover(false);
  };

  const handleUserSelect = useCallback((user) => {
    setSelectedUsers((prev) => {
      const exists = prev.some((u) => u.id === user.id);
      if (exists) {
        return prev.filter((u) => u.id !== user.id);
      } else {
        return [...prev, user];
      }
    });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRoleDetails((prev) => {
      const newDetails = { ...prev, [name]: value };
      if (
        !isEditMode &&
        (name === "ROLE_DESCRIPTION" || name === "ROLE_NAME")
      ) {
        setIsRoleSaved(false);
      }
      return newDetails;
    });
  };

  const enableEditMode = () => {
    setIsEditMode(true);
    setIsRoleSaved(false);
  };

  const cancelEdit = () => {
    const originalRole = rolesList.find(
      (role) => role.ROLE_ID === roleDetails.ROLE_ID,
    );
    if (originalRole) {
      setRoleDetails({
        ROLE_ID: originalRole.ROLE_ID,
        ROLE_NAME: originalRole.ROLE_NAME,
        ROLE_DESCRIPTION: originalRole.ROLE_DESCRIPTION,
      });
    }
    setIsEditMode(false);
    setIsRoleSaved(true);
  };

  const showDeleteConfirmation = (role) => {
    setRoleToDelete(role);
    setShowDeleteConfirm(true);
  };

  const hideDeleteConfirmation = () => {
    setShowDeleteConfirm(false);
    setRoleToDelete(null);
  };

  const handleDelete = async (role) => {
    setIsDeleting(true);
    try {
      const deleteUsersPayload = {
        UserName: userData.currentUserLogin,
        DataModelName: "general_roles_users",
        WhereCondition: `ROLE_ID = '${role.ROLE_ID}'`,
      };
      await callSoapService(
        userData.clientURL,
        "DataModel_DeleteData",
        deleteUsersPayload,
      );

      const deleteRolePayLoad = {
        UserName: userData.currentUserLogin,
        DataModelName: "general_roles_master",
        WhereCondition: `ROLE_ID = '${role.ROLE_ID}'`,
      };
      const deleteResponse = await callSoapService(
        userData.clientURL,
        "DataModel_DeleteData",
        deleteRolePayLoad,
      );

      setRolesList((prev) => prev.filter((r) => r.ROLE_ID !== role.ROLE_ID));
      setSavedConfigs((prev) =>
        prev.filter((config) => config.role.ROLE_ID !== role.ROLE_ID),
      );

      if (roleDetails.ROLE_ID === role.ROLE_ID) {
        setRoleDetails({ ROLE_NAME: "", ROLE_ID: "NEW", ROLE_DESCRIPTION: "" });
        setSelectedUsers([]);
        setIsRoleSaved(false);
        setIsNewRole(false);
        setIsEditMode(false);
      }

      openDialog({
        title: "Role deleted successfully",
        description:
          deleteResponse || "Role and associated users have been removed",
        duration: 2000,
      });
    } catch (error) {
      openDialog({
        title: "Error deleting role",
        description: error.message || "Failed to delete role",
        destructive: true,
      });
    } finally {
      setIsDeleting(false);
      hideDeleteConfirmation();
    }
  };

  const toTitleCase = (str) => {
    if (!str) return "";
    return str.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(),
    );
  };

  const handleSaveRoleDetails = async () => {
    if (!roleDetails.ROLE_NAME.trim()) {
      openDialog({ title: "Role name is required", destructive: true });
      return;
    }
    if (!roleDetails.ROLE_DESCRIPTION.trim()) {
      openDialog({ title: "Role description is required", destructive: true });
      return;
    }

    if (isNewRole) {
      const roleExists = rolesList.some(
        (role) =>
          role.ROLE_NAME.toLowerCase() === roleDetails.ROLE_NAME.toLowerCase(),
      );
      if (roleExists) {
        openDialog({
          title: "Role already exists",
          description: "Please choose a different role name",
          destructive: true,
        });
        return;
      }
    }

    if (isEditMode) {
      const roleExists = rolesList.some(
        (role) =>
          role.ROLE_NAME.toLowerCase() ===
            roleDetails.ROLE_NAME.toLowerCase() &&
          role.ROLE_ID !== roleDetails.ROLE_ID,
      );
      if (roleExists) {
        openDialog({
          title: "Role name already taken",
          description: "Please choose a different role name",
          destructive: true,
        });
        return;
      }
    }

    try {
      const roleFormData = {
        ROLE_ID: isNewRole ? -1 : roleDetails.ROLE_ID,
        ROLE_NAME: roleDetails.ROLE_NAME,
        ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
        USER_NAME: userData.currentUserName,
        ENT_DATE: "",
      };

      const convertedDataModel = convertDataModelToStringData(
        "general_roles_master",
        roleFormData,
      );

      const roleSavePayload = {
        UserName: userData.currentUserLogin,
        DModelData: convertedDataModel,
      };

      const saveResponse = await callSoapService(
        userData.clientURL,
        "DataModel_SaveData",
        roleSavePayload,
      );

      let newRoleId = roleDetails.ROLE_ID;

      if (isNewRole) {
        try {
          if (
            typeof saveResponse === "string" &&
            saveResponse.includes("ID:")
          ) {
            const idMatch = saveResponse.match(/ID:\s*(\d+)/i);
            if (idMatch && idMatch[1]) {
              newRoleId = idMatch[1];
            }
          }
        } catch (error) {}

        if (newRoleId === "New" || newRoleId === -1 || !newRoleId) {
          const existingIds = rolesList
            .map((role) => parseInt(role.ROLE_ID))
            .filter((id) => !isNaN(id));
          const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0;
          newRoleId = (maxId + 1).toString();
        }

        const newRole = {
          ROLE_NAME: roleDetails.ROLE_NAME,
          ROLE_ID: newRoleId,
          ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
        };
        setRolesList((prev) => [...prev, newRole]);
      } else if (isEditMode) {
        setRolesList((prev) =>
          prev.map((role) =>
            role.ROLE_ID === roleDetails.ROLE_ID
              ? {
                  ...role,
                  ROLE_NAME: roleDetails.ROLE_NAME,
                  ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
                }
              : role,
          ),
        );

        setSavedConfigs((prev) =>
          prev.map((config) =>
            config.role.ROLE_ID === roleDetails.ROLE_ID
              ? {
                  ...config,
                  role: {
                    ...config.role,
                    ROLE_NAME: roleDetails.ROLE_NAME,
                    ROLE_DESCRIPTION: roleDetails.ROLE_DESCRIPTION,
                  },
                }
              : config,
          ),
        );
      }

      setRoleDetails((prev) => ({ ...prev, ROLE_ID: newRoleId }));
      setIsRoleSaved(true);
      setIsNewRole(false);
      setIsEditMode(false);
      setOriginalRoleName(roleDetails.ROLE_NAME);

      openDialog({
        title: isEditMode
          ? "Role details updated successfully"
          : "Role details saved successfully",
        description: saveResponse || `Changes have been saved to the database`,
      });

      fetchRolesData();
    } catch (error) {
      openDialog({
        title: isEditMode
          ? "Error updating role details"
          : "Error saving role details",
        description: error.message || "Please try again.",
        destructive: true,
      });
    }
  };

  const handleSave = async () => {
    if (selectedUsers.length === 0) {
      openDialog({
        title: "No users selected",
        description: "Please select at least one user",
        destructive: true,
      });
      return;
    }

    try {
      for (const user of selectedUsers) {
        const userRoleData = {
          ROLE_ID: roleDetails.ROLE_ID,
          USER_NAME: user.name,
          IS_ACTIVE: "T",
        };

        const data = convertDataModelToStringData(
          "general_roles_users",
          userRoleData,
        );

        const savePayload = {
          UserName: userData.currentUserLogin,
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
            `Failed to save user ${user.name} to role ${roleDetails.ROLE_NAME}`,
          );
        }
      }

      const config = {
        role: roleDetails,
        users: selectedUsers.map((user) => ({ name: user.name })),
      };

      setSavedConfigs((prev) => [...prev, config]);

      openDialog({
        title: "Success",
        description: `Saved ${selectedUsers.length} user(s) to role ${roleDetails.ROLE_NAME}`,
      });
    } catch (error) {
      console.error("Save error:", error);
      openDialog({
        title: "Save failed",
        description: error.message || "Failed to save user-role mappings",
        destructive: true,
      });
    }
  };

  const handleUserDelete = async (userId, userName) => {
    try {
      if (roleDetails.ROLE_ID !== "New") {
        const deletePayload = {
          UserName: userData.currentUserLogin,
          DataModelName: "general_roles_users",
          WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}' AND USER_NAME = '${userName}'`,
        };
        await callSoapService(
          userData.clientURL,
          "DataModel_DeleteData",
          deletePayload,
        );
      }

      setSelectedUsers((prev) => prev.filter((u) => u.id !== userId));

      setSavedConfigs((prev) =>
        prev.map((config) => {
          if (config.role.ROLE_ID === roleDetails.ROLE_ID) {
            return {
              ...config,
              users: config.users.filter((u) => u.name !== userName),
            };
          }
          return config;
        }),
      );

      openDialog({
        title: "User removed",
        description: `User ${userName} has been removed from role ${roleDetails.ROLE_NAME}`,
      });
    } catch (error) {
      openDialog({
        title: "Error removing user",
        description: error.message || "Failed to remove user from role",
        destructive: true,
      });
    }
  };

  const canSaveConfiguration = isRoleSaved && selectedUsers.length > 0;

  if (!userData?.isAdmin) {
    return <AccessDenied />;
  }

  return (
    <div className="h-full w-full overflow-auto  p-3">
      <div className="mx-auto max-w-7xl space-y-3">
        {/* Header */}
        <div className="flex items-center gap-2 pb-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 shadow-sm">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Role Management
            </h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Configure roles and assign users
            </p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-3 lg:grid-cols-2">
          {/* Role Details Card */}
          <Card className="border-slate-200/60 bg-white/80 shadow-sm backdrop-blur-sm dark:border-slate-800/60 dark:bg-slate-900/80">
            <CardHeader className="px-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  <CardTitle className="text-sm font-semibold">
                    Role Details
                  </CardTitle>
                </div>
                {isRoleSaved && !isEditMode && (
                  <Badge
                    variant="secondary"
                    className="h-5 px-2 text-[9px] font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  >
                    <CheckCircle2 className="mr-1 h-2.5 w-2.5" />
                    Saved
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-2 px-3">
              {/* Role ID */}
              <div className="space-y-1">
                <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Role ID
                </Label>
                <Input
                  value={roleDetails.ROLE_ID}
                  disabled
                  className="h-10 text-sm bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                />
              </div>

              {/* Role Name */}
              <div className="space-y-1">
                <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Role Name <span className="text-red-500">*</span>
                </Label>
                {isEditMode ? (
                  <Input
                    name="ROLE_NAME"
                    value={roleDetails.ROLE_NAME}
                    onChange={handleInputChange}
                    placeholder="Enter role name"
                    className="h-10 text-sm border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500"
                  />
                ) : (
                  <Popover
                    open={openRolePopover}
                    onOpenChange={setOpenRolePopover}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "h-10 w-full justify-between text-sm font-normal border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800",
                          !roleDetails.ROLE_NAME && "text-slate-400",
                        )}
                      >
                        {roleDetails.ROLE_NAME || "Select role name"}
                        <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="z-50 w-[var(--radix-popover-trigger-width)] p-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md shadow-lg">
                      <Command>
                        <CommandInput
                          placeholder="Search or create role..."
                          value={roleSearchInput}
                          onValueChange={setRoleSearchInput}
                          className="h-7 text-[10px]"
                        />
                        <CommandList>
                          <CommandEmpty className="py-4 text-[10px] text-slate-500">
                            No role found.
                            {roleSearchInput && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="mt-2 h-6 w-full text-[10px] text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                onClick={() => {
                                  const newRole = toTitleCase(
                                    roleSearchInput.trim(),
                                  );
                                  setRoleDetails({
                                    ROLE_NAME: newRole,
                                    ROLE_ID: "New",
                                    ROLE_DESCRIPTION: "",
                                  });
                                  setIsNewRole(true);
                                  setOpenRolePopover(false);
                                }}
                              >
                                <Plus className="mr-1 h-3 w-3" />
                                Add "{roleSearchInput}"
                              </Button>
                            )}
                          </CommandEmpty>
                          <CommandGroup>
                            {loadingRoles ? (
                              <div className="flex items-center justify-center py-4">
                                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                              </div>
                            ) : (
                              rolesList.map((role) => (
                                <CommandItem
                                  key={role.ROLE_ID}
                                  value={role.ROLE_NAME}
                                  onSelect={() => handleRoleSelect(role)}
                                  className="text-sm py-1.5"
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-3 w-3",
                                      roleDetails.ROLE_ID === role.ROLE_ID
                                        ? "opacity-100"
                                        : "opacity-0",
                                    )}
                                  />
                                  {role.ROLE_NAME}
                                </CommandItem>
                              ))
                            )}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1">
                <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  name="ROLE_DESCRIPTION"
                  value={roleDetails.ROLE_DESCRIPTION}
                  onChange={handleInputChange}
                  placeholder="Enter role description"
                  disabled={
                    !isEditMode && isRoleSaved && roleDetails.ROLE_ID !== "New"
                  }
                  className="min-h-[120px] text-sm resize-none border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </CardContent>

            <CardFooter className="flex justify-end ">
              {!isEditMode && isRoleSaved && roleDetails.ROLE_ID !== "New" && (
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => showDeleteConfirmation(roleDetails)}
                    className="h-7 px-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <Trash2 className="mr-1 h-3 w-3" />
                    Delete
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={enableEditMode}
                    className="h-7 px-2.5 text-sm border-slate-200 dark:border-slate-700"
                  >
                    <Edit className="mr-1 h-3 w-3" />
                    Edit
                  </Button>
                </>
              )}
              {isEditMode && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={cancelEdit}
                  className="h-7 px-2.5 text-sm border-slate-200 dark:border-slate-700"
                >
                  <X className="mr-1 h-3 w-3" />
                  Cancel
                </Button>
              )}
              {(!isRoleSaved || isNewRole || isEditMode) && (
                <Button
                  size="sm"
                  onClick={handleSaveRoleDetails}
                  disabled={
                    !roleDetails.ROLE_NAME || !roleDetails.ROLE_DESCRIPTION
                  }
                  className="h-7 px-2.5 text-sm bg-blue-600 hover:bg-blue-700"
                >
                  <Save className="mr-1 h-3 w-3" />
                  {isEditMode ? "Update" : "Save"}
                </Button>
              )}
            </CardFooter>
          </Card>

          {/* Select Users Card */}
          <Card
            className={cn(
              "border-slate-200/60 bg-white/80 shadow-sm backdrop-blur-sm dark:border-slate-800/60 dark:bg-slate-900/80",
              !isRoleSaved && "pointer-events-none opacity-50",
            )}
          >
            <CardHeader className="px-3">
              <div className="flex items-center gap-2">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                <CardTitle className="text-sm font-semibold">
                  Assign Users
                </CardTitle>
                {selectedUsers.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-auto h-5 px-2 text-[9px] font-medium"
                  >
                    {selectedUsers.length} selected
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-2 px-3 pb-3">
              {!isRoleSaved && (
                <div className="rounded-md border border-amber-200 bg-amber-50 p-2.5 dark:border-amber-900/50 dark:bg-amber-900/20">
                  <p className="text-[10px] text-amber-800 dark:text-amber-200">
                    Please save the Role Details first to enable user
                    assignment.
                  </p>
                </div>
              )}

              {/* User Selection & Search */}
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-10 flex-1 justify-between text-sm border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <span className="flex items-center gap-1.5">
                        <UserPlus className="h-4 w-4" />
                        {selectedUsers.length > 0
                          ? `${selectedUsers.length} user(s) selected`
                          : "Select users"}
                      </span>
                      <ChevronsUpDown className="ml-2 h-3 w-3 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="z-50 w-[var(--radix-popover-trigger-width)] p-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md shadow-lg">
                    <Command>
                      <CommandInput
                        placeholder="Search users..."
                        className="h-10 text-sm"
                      />
                      <CommandList className="max-h-[200px]">
                        <CommandGroup>
                          {loadingUsers ? (
                            <div className="flex items-center justify-center py-4">
                              <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                            </div>
                          ) : (
                            usersList.map((user) => (
                              <CommandItem
                                key={user.id}
                                onSelect={() => handleUserSelect(user)}
                                className="text-sm py-1.5"
                              >
                                <div className="flex w-full items-center justify-between">
                                  <span>{user.name}</span>
                                  {selectedUsers.some(
                                    (u) => u.id === user.id,
                                  ) && (
                                    <Check className="h-3 w-3 text-blue-600" />
                                  )}
                                </div>
                              </CommandItem>
                            ))
                          )}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                <div className="relative w-32">
                  <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-10 pl-7 text-sm border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              {/* Users Table */}
              {selectedUsers.length > 0 ? (
                <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <ScrollArea className="h-[250px]">
                    <Table>
                      <TableHeader className="sticky top-0 bg-slate-50 dark:bg-slate-800">
                        <TableRow className="border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                          <TableHead className="h-7 text-sm font-semibold">
                            Name
                          </TableHead>
                          <TableHead className="h-7 w-14 text-right text-sm font-semibold">
                            Action
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedUsers
                          .filter((user) =>
                            user.name
                              .toLowerCase()
                              .includes(searchQuery.toLowerCase()),
                          )
                          .map((user) => (
                            <TableRow
                              key={user.id}
                              className="border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                            >
                              <TableCell className="py-1.5 text-sm">
                                {user.name}
                              </TableCell>
                              <TableCell className="py-1.5 text-right">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    handleUserDelete(user.id, user.name)
                                  }
                                  className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>
              ) : (
                <div className="flex h-[200px] items-center justify-center rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30">
                  <div className="text-center">
                    <Users className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
                    <p className="mt-2 text-[10px] text-slate-500 dark:text-slate-400">
                      No users selected
                    </p>
                    <p className="text-[9px] text-slate-400 dark:text-slate-500">
                      Select users from above to assign them
                    </p>
                  </div>
                </div>
              )}

              {/* Save Configuration Button */}
              {canSaveConfiguration && (
                <div className="flex justify-end">
                  <Button
                    onClick={() => {
                      handleSave();
                      setRoleDetails({
                        ROLE_NAME: "",
                        ROLE_ID: "New",
                        ROLE_DESCRIPTION: "",
                      });
                      setSelectedUsers([]);
                      setIsRoleSaved(false);
                      setIsNewRole(false);
                      setIsEditMode(false);
                    }}
                    className="h-8 px-4 text-[10px] bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-sm"
                  >
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                    Save Configuration
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Saved Configurations */}
        {savedConfigs.length > 0 && (
          <Card className="border-slate-200/60 bg-white/80 shadow-sm backdrop-blur-sm dark:border-slate-800/60 dark:bg-slate-900/80">
            <CardHeader className="pb-2 pt-3 px-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                <CardTitle className="text-[13px] font-semibold">
                  Saved Configurations
                </CardTitle>
                <Badge
                  variant="secondary"
                  className="ml-auto h-5 px-2 text-[9px] font-medium"
                >
                  {savedConfigs.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="px-3 pb-3">
              <div className="rounded-md border border-slate-200 dark:border-slate-800">
                <ScrollArea className="h-[120px]">
                  <Table>
                    <TableHeader className="sticky top-0 bg-slate-50 dark:bg-slate-800">
                      <TableRow className="border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                        <TableHead className="h-7 text-[10px] font-semibold">
                          Role Name
                        </TableHead>
                        <TableHead className="h-7 text-[10px] font-semibold">
                          Assigned Users
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {savedConfigs.map((config, index) => (
                        <TableRow
                          key={`${config.role.ROLE_ID}-${index}`}
                          className="border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <TableCell className="py-1.5 text-[10px] font-medium">
                            {config.role.ROLE_NAME}
                          </TableCell>
                          <TableCell className="py-1.5 text-[10px] text-slate-600 dark:text-slate-400">
                            {config.users.map((user) => user.name).join(", ")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                Delete Role
              </h3>
            </div>
            <Separator className="my-3" />
            <p className="mb-4 text-[10px] text-slate-600 dark:text-slate-400">
              Are you sure you want to delete the role{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                "{roleToDelete?.ROLE_NAME}"
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={hideDeleteConfirmation}
                disabled={isDeleting}
                className="h-7 px-3 text-[10px]"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => roleToDelete && handleDelete(roleToDelete)}
                disabled={isDeleting}
                className="h-7 px-3 text-[10px] bg-red-600 hover:bg-red-700"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-1 h-3 w-3" />
                    Delete Role
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
