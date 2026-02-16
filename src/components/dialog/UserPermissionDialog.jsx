// // // import { callSoapService } from "@/api/callSoapService";
// // // import { useAuth } from "@/contexts/AuthContext";
// // // import { useToast } from "@/hooks/useToast";
// // // import { convertDataModelToStringData } from "@/utils/dataModelConverter";
// // // import { convertServiceDate } from "@/utils/dateUtils";
// // // import { Plus, Shield, Trash2, User } from "lucide-react";
// // // import { useEffect, useState } from "react";
// // // import {
// // //   Dialog,
// // //   DialogContent,
// // //   DialogDescription,
// // //   DialogFooter,
// // //   DialogHeader,
// // //   DialogTitle,
// // // } from "@/components/ui/dialog";
// // // import { Label } from "../ui/label";
// // // import {
// // //   Select,
// // //   SelectContent,
// // //   SelectGroup,
// // //   SelectItem,
// // //   SelectTrigger,
// // //   SelectValue,
// // // } from "@/components/ui/select";
// // // import { Badge, Button, Checkbox, Input } from "../ui";
// // // import {
// // //   Table,
// // //   TableBody,
// // //   TableCaption,
// // //   TableCell,
// // //   TableHead,
// // //   TableHeader,
// // //   TableRow,
// // // } from "@/components/ui/table";
// // // import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

// // // const UserPermissionsDialog = ({ isOpen, onClose, document }) => {
// // //   const [users, setUsers] = useState([]);
// // //   const [permissions, setPermissions] = useState([]);
// // //   const [loading, setLoading] = useState(false);
// // //   const [saving, setSaving] = useState(false);
// // //   const [loadingUsers, setLoadingUsers] = useState(false);
// // //   const [selectedUser, setSelectedUser] = useState("");
// // //   const [selectedPermission, setSelectedPermission] = useState(["R"]);
// // //   const [validTill, setValidTill] = useState("");
// // //   const [permissionToDelete, setPermissionToDelete] = useState(null);
// // //   const [isDeleting, setIsDeleting] = useState(false);
// // //   const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
// // //   const [error, setError] = useState("");
// // //   const { userData } = useAuth();
// // //   const { toast } = useToast();
// // //   const { openDialog } = useGlobalDialog();

// // //   const permissionOptions = [
// // //     { value: "R", label: "Read", color: "bg-blue-100 text-blue-800" },
// // //     { value: "W", label: "Write", color: "bg-green-100 text-green-800" },
// // //     { value: "D", label: "Delete", color: "bg-red-100 text-red-800" },
// // //   ];

// // //   useEffect(() => {
// // //     if (isOpen && document) {
// // //       fetchUsers();
// // //       fetchExistingPermissions();
// // //       setError("");
// // //     }
// // //   }, [isOpen, document]);

// // //   if (!isOpen || !document) return null;

// // //   const fetchUsers = async () => {
// // //     if (!userData?.clientURL) {
// // //       setError("No client URL available");
// // //       return;
// // //     }

// // //     try {
// // //       setLoadingUsers(true);
// // //       setError("");

// // //       const payload = {
// // //         DataModelName: "USER_MASTER",
// // //         WhereCondition: "",
// // //         Orderby: "USER_NAME ASC",
// // //       };

// // //       const response = await callSoapService(
// // //         userData.clientURL,
// // //         "DataModel_GetData",
// // //         payload,
// // //       );

// // //       let usersData = [];
// // //       if (Array.isArray(response)) {
// // //         usersData = response;
// // //       } else if (response?.data && Array.isArray(response.data)) {
// // //         usersData = response.data;
// // //       } else if (response?.result && Array.isArray(response.result)) {
// // //         usersData = response.result;
// // //       }

// // //       if (usersData.length === 0) {
// // //         setError("No users found");
// // //       }

// // //       setUsers(usersData);
// // //     } catch (error) {
// // //       console.error("Error fetching users:", error);
// // //       setError("Failed to load users");
// // //     } finally {
// // //       setLoadingUsers(false);
// // //     }
// // //   };

// // //   const fetchExistingPermissions = async () => {
// // //     if (!userData?.clientURL || !document?.REF_SEQ_NO) {
// // //       setError("Missing required data for fetching permissions");
// // //       return;
// // //     }

// // //     try {
// // //       setLoading(true);
// // //       setError("");

// // //       const payload = {
// // //         DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
// // //         WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO}`,
// // //         Orderby: "PERMISSION_USER_NAME ASC",
// // //       };

// // //       const response = await callSoapService(
// // //         userData.clientURL,
// // //         "DataModel_GetData",
// // //         payload,
// // //       );

// // //       let permissionsData = [];
// // //       if (Array.isArray(response)) {
// // //         permissionsData = response;
// // //       } else if (response?.data && Array.isArray(response.data)) {
// // //         permissionsData = response.data;
// // //       } else if (response?.result && Array.isArray(response.result)) {
// // //         permissionsData = response.result;
// // //       }

// // //       const mappedPermissions = permissionsData.map((perm, index) => {
// // //         const user = users.find(
// // //           (u) => u.USER_NAME === perm.PERMISSION_USER_NAME,
// // //         );
// // //         return {
// // //           id: `existing_${perm.PERMISSION_USER_NAME}_${index}`,
// // //           PERMISSION_USER_NAME: perm.PERMISSION_USER_NAME,
// // //           PERMISSION_RIGHTS: perm.PERMISSION_RIGHTS,
// // //           PERMISSION_VALID_TILL: formatDateForDisplay(
// // //             perm.PERMISSION_VALID_TILL,
// // //           ),
// // //           ENT_DATE: formatDateForDisplay(perm.ENT_DATE),
// // //           displayName: user?.DISPLAY_NAME || perm.PERMISSION_USER_NAME,
// // //           isNew: false,
// // //         };
// // //       });

// // //       setPermissions(mappedPermissions);
// // //     } catch (error) {
// // //       console.error("Error fetching existing permissions:", error);
// // //       setError("Failed to load existing permissions");
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   const formatDateForDisplay = (dateString) => {
// // //     if (!dateString) return "";
// // //     try {
// // //       const date = new Date(dateString);
// // //       return date.toISOString().split("T")[0];
// // //     } catch (e) {
// // //       return dateString;
// // //     }
// // //   };

// // //   const addNewPermission = () => {
// // //     if (!selectedUser) {
// // //       setError("Please select a user first");
// // //       return;
// // //     }

// // //     if (selectedPermission.length === 0) {
// // //       setError("Please select at least one permission");
// // //       return;
// // //     }

// // //     const user = users.find((u) => u.USER_NAME === selectedUser);
// // //     const permissionsString = selectedPermission.join(",");

// // //     const newPermission = {
// // //       id: `new_${Date.now()}`,
// // //       PERMISSION_USER_NAME: selectedUser,
// // //       PERMISSION_RIGHTS: permissionsString,
// // //       PERMISSION_VALID_TILL: validTill,
// // //       ENT_DATE: new Date().toISOString().split("T")[0],
// // //       displayName: user?.DISPLAY_NAME || selectedUser,
// // //       isNew: true,
// // //     };

// // //     const existingPermission = permissions.find(
// // //       (p) => p.PERMISSION_USER_NAME === selectedUser,
// // //     );
// // //     if (existingPermission) {
// // //       setError(
// // //         "This user already has permissions. Please edit the existing permission instead.",
// // //       );
// // //       return;
// // //     }

// // //     setPermissions([...permissions, newPermission]);
// // //     setError("");
// // //     setSelectedUser("");
// // //     setSelectedPermission(["R"]);
// // //     setValidTill("");
// // //   };

// // //   const handleDelete = async () => {
// // //     if (!permissionToDelete || !document?.REF_SEQ_NO || !userData?.userName) {
// // //       openDialog({
// // //         title: "Missing required data",
// // //         description: "Missing required data for deletion",
// // //         destructive: true,
// // //       });
// // //       return;
// // //     }

// // //     setIsDeleting(true);
// // //     try {
// // //       const deletePayload = {
// // //         UserName: userData.userName,
// // //         DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
// // //         WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO} AND PERMISSION_USER_NAME = '${permissionToDelete.PERMISSION_USER_NAME}'`,
// // //       };

// // //       await callSoapService(
// // //         userData.clientURL,
// // //         "DataModel_DeleteData",
// // //         deletePayload,
// // //       );

// // //       setPermissions((prev) =>
// // //         prev.filter((p) => p.id !== permissionToDelete.id),
// // //       );

// // //       openDialog({
// // //         title: "Permission deleted successfully",
// // //         description: `Permission for ${permissionToDelete.displayName} has been removed`,
// // //         duration: 2000,
// // //       });
// // //     } catch (error) {
// // //       openDialog({
// // //         title: "Error deleting permission",
// // //         description:
// // //           error instanceof Error
// // //             ? error.message
// // //             : "Failed to delete permission",
// // //         destructive: true,
// // //       });
// // //     } finally {
// // //       setIsDeleting(false);
// // //       setPermissionToDelete(null);
// // //       setShowDeleteConfirmation(false);
// // //     }
// // //   };

// // //   const handleSave = async () => {
// // //     if (!userData?.clientURL || !document?.REF_SEQ_NO || !userData?.userName) {
// // //       setError("Missing required authentication data");
// // //       return;
// // //     }

// // //     try {
// // //       setSaving(true);
// // //       setError("");

// // //       const validPermissions = permissions.filter(
// // //         (perm) => perm.PERMISSION_USER_NAME && perm.PERMISSION_RIGHTS,
// // //       );

// // //       if (validPermissions.length === 0) {
// // //         setError("Please add at least one valid permission.");
// // //         return;
// // //       }

// // //       const newPermissions = validPermissions.filter((perm) => perm.isNew);

// // //       if (newPermissions.length === 0) {
// // //         setError("No new permissions to save.");
// // //         return;
// // //       }

// // //       for (const permission of newPermissions) {
// // //         const insertPayload = {
// // //           REF_SEQ_NO: document.REF_SEQ_NO,
// // //           PERMISSION_USER_NAME: permission.PERMISSION_USER_NAME,
// // //           PERMISSION_RIGHTS: permission.PERMISSION_RIGHTS,
// // //           PERMISSION_VALID_TILL: permission.PERMISSION_VALID_TILL,
// // //           USER_NAME: userData.userName,
// // //           ENT_DATE: new Date().toISOString().split("T")[0],
// // //         };

// // //         const data = convertDataModelToStringData(
// // //           "SYNM_DMS_DOC_USER_RIGHTS",
// // //           insertPayload,
// // //         );

// // //         const payload = {
// // //           UserName: userData.userEmail,
// // //           DModelData: data,
// // //         };

// // //         const response = await callSoapService(
// // //           userData.clientURL,
// // //           "DataModel_SaveData",
// // //           payload,
// // //         );

// // //         if (response?.error || (response && response.success === false)) {
// // //           throw new Error(
// // //             `Failed to save permission for ${permission.PERMISSION_USER_NAME}: ${response?.error || "Unknown error"}`,
// // //           );
// // //         }
// // //       }

// // //       alert("Permissions saved successfully!");
// // //       await fetchExistingPermissions();
// // //     } catch (error) {
// // //       console.error("Error saving permissions:", error);
// // //       const errorMessage =
// // //         error instanceof Error
// // //           ? error.message
// // //           : "Failed to save permissions. Please try again.";
// // //       setError(errorMessage);
// // //     } finally {
// // //       setSaving(false);
// // //     }
// // //   };

// // //   const getPermissionBadgeColor = (rights) => {
// // //     const option = permissionOptions.find((opt) => opt.value === rights);
// // //     return option?.color || "bg-gray-100 text-gray-800";
// // //   };

// // //   const getPermissionLabel = (rights) => {
// // //     const option = permissionOptions.find((opt) => opt.value === rights);
// // //     return option?.label || rights;
// // //   };

// // //   if (!document) return null;

// // //   const hasNewPermissions = permissions.some((perm) => perm.isNew);

// // //   return (
// // //     <Dialog open={isOpen} onOpenChange={onClose}>
// // //       <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
// // //         <DialogHeader className="flex-shrink-0">
// // //           <DialogTitle className="flex items-center gap-3">
// // //             <Shield className="w-5 h-5 text-blue-600" />
// // //             <div>
// // //               <span>Document Permissions</span>
// // //               <p className="text-sm font-normal text-gray-500 mt-1">
// // //                 {document.DOCUMENT_NO} - {document.DOCUMENT_DESCRIPTION}
// // //               </p>
// // //             </div>
// // //           </DialogTitle>
// // //         </DialogHeader>

// // //         <div className="flex-1 overflow-y-auto space-y-6 py-4 px-1">
// // //           {error && (
// // //             <div className="p-3 bg-red-50 border border-red-200 rounded-md">
// // //               <p className="text-sm text-red-600">{error}</p>
// // //             </div>
// // //           )}

// // //           <div className="flex flex-col gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
// // //             <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
// // //               Add New Permission
// // //             </h3>

// // //             <div className="flex flex-col md:flex-row gap-4">
// // //               <div className="w-full md:w-[40%]">
// // //                 <Label className="block text-xs font-medium mb-1">User</Label>
// // //                 <Select
// // //                   value={selectedUser}
// // //                   onValueChange={setSelectedUser}
// // //                   disabled={loadingUsers}
// // //                 >
// // //                   <SelectTrigger>
// // //                     <SelectValue placeholder="Select user..." />
// // //                   </SelectTrigger>
// // //                   <SelectContent>
// // //                     {users.map((user) => (
// // //                       <SelectItem key={user.USER_NAME} value={user.USER_NAME}>
// // //                         <div className="flex items-center gap-2">
// // //                           <User className="w-4 h-4 text-gray-400" />
// // //                           <span>{user.DISPLAY_NAME || user.USER_NAME}</span>
// // //                         </div>
// // //                       </SelectItem>
// // //                     ))}
// // //                   </SelectContent>
// // //                 </Select>
// // //               </div>

// // //               <div className="w-full md:w-[60%]">
// // //                 <Label className="block text-xs font-medium mb-2">
// // //                   Permission Level
// // //                 </Label>
// // //                 <div className="flex flex-wrap gap-x-3 gap-y-1">
// // //                   {permissionOptions.map((option) => (
// // //                     <div
// // //                       key={option.value}
// // //                       className="flex items-center space-x-2"
// // //                     >
// // //                       <Checkbox
// // //                         id={`permission-${option.value}`}
// // //                         checked={selectedPermission.includes(option.value)}
// // //                         onCheckedChange={(checked) => {
// // //                           if (checked) {
// // //                             setSelectedPermission([
// // //                               ...selectedPermission,
// // //                               option.value,
// // //                             ]);
// // //                           } else {
// // //                             setSelectedPermission(
// // //                               selectedPermission.filter(
// // //                                 (p) => p !== option.value,
// // //                               ),
// // //                             );
// // //                           }
// // //                         }}
// // //                       />
// // //                       <Label htmlFor={`permission-${option.value}`}>
// // //                         <Badge className={option.color}>{option.label}</Badge>
// // //                       </Label>
// // //                     </div>
// // //                   ))}
// // //                 </div>
// // //               </div>
// // //             </div>

// // //             <div className="flex flex-col md:flex-row gap-4">
// // //               <div className="w-full md:w-[35%]">
// // //                 <Label className="block text-xs font-medium mb-1">
// // //                   Valid Till
// // //                 </Label>
// // //                 <Input
// // //                   type="date"
// // //                   min={new Date().toISOString().split("T")[0]}
// // //                   value={validTill}
// // //                   onChange={(e) => setValidTill(e.target.value)}
// // //                 />
// // //               </div>

// // //               <div className="w-full md:w-[65%] flex items-end justify-end">
// // //                 <Button
// // //                   onClick={addNewPermission}
// // //                   className="w-full md:w-auto text-white"
// // //                   disabled={loadingUsers || !selectedUser}
// // //                 >
// // //                   <Plus className="w-4 h-4 mr-2" />
// // //                   Add Permission
// // //                 </Button>
// // //               </div>
// // //             </div>
// // //           </div>

// // //           {(loading || loadingUsers) && (
// // //             <div className="flex items-center justify-center py-8">
// // //               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
// // //               <span className="ml-3 text-gray-500">
// // //                 {loadingUsers ? "Loading users..." : "Loading permissions..."}
// // //               </span>
// // //             </div>
// // //           )}

// // //           {!loading && !loadingUsers && (
// // //             <div className="space-y-4">
// // //               {permissions.length === 0 ? (
// // //                 <div className="text-center py-8 text-gray-500">
// // //                   <Shield className="w-12 h-12 mx-auto mb-3 text-gray-300" />
// // //                   <p>No permissions set for this document</p>
// // //                 </div>
// // //               ) : (
// // //                 <div className="relative rounded-md border dark:border-gray-800">
// // //                   <div className="overflow-auto max-h-[300px]">
// // //                     <Table className="min-w-full">
// // //                       <TableHeader className="sticky top-0 bg-background z-10">
// // //                         <TableRow className="text-xs font-medium dark:border-gray-800">
// // //                           <TableHead className="w-[20%]">Users</TableHead>
// // //                           <TableHead className="w-[15%]">Permission</TableHead>
// // //                           <TableHead className="w-[20%]">Valid Till</TableHead>
// // //                           <TableHead className="w-[20%]">Created On</TableHead>
// // //                           <TableHead className="w-[5%] sticky right-0 bg-background z-20"></TableHead>
// // //                         </TableRow>
// // //                       </TableHeader>
// // //                       <TableBody className="text-xs font-medium">
// // //                         {permissions.map((permission) => (
// // //                           <TableRow
// // //                             key={permission.id}
// // //                             className="dark:border-gray-800"
// // //                           >
// // //                             <TableCell className="w-[20%]">
// // //                               <div className="flex items-center gap-2">
// // //                                 <User className="w-4 h-4 text-gray-400" />
// // //                                 <span>{permission.displayName}</span>
// // //                               </div>
// // //                             </TableCell>
// // //                             <TableCell className="w-[15%]">
// // //                               <div className="flex gap-1">
// // //                                 {permission.PERMISSION_RIGHTS.split(",").map(
// // //                                   (right) => (
// // //                                     <Badge
// // //                                       key={right}
// // //                                       className={getPermissionBadgeColor(right)}
// // //                                     >
// // //                                       {getPermissionLabel(right)}
// // //                                     </Badge>
// // //                                   ),
// // //                                 )}
// // //                               </div>
// // //                             </TableCell>
// // //                             <TableCell className="w-[20%]">
// // //                               <div className="flex items-center gap-2 text-red-500">
// // //                                 {convertServiceDate(
// // //                                   permission.PERMISSION_VALID_TILL,
// // //                                 )}
// // //                               </div>
// // //                             </TableCell>
// // //                             <TableCell className="w-[20%]">
// // //                               <div className="flex items-center gap-2 text-green-500">
// // //                                 {convertServiceDate(permission.ENT_DATE)}
// // //                               </div>
// // //                             </TableCell>
// // //                             <TableCell className="w-[5%] sticky right-0 bg-background z-10">
// // //                               <Button
// // //                                 size="sm"
// // //                                 variant="ghost"
// // //                                 onClick={(e) => {
// // //                                   e.stopPropagation();
// // //                                   setPermissionToDelete(permission);
// // //                                   setShowDeleteConfirmation(true);
// // //                                 }}
// // //                                 className="p-1 h-auto"
// // //                               >
// // //                                 <Trash2 className="w-4 h-4 text-red-500" />
// // //                               </Button>
// // //                             </TableCell>
// // //                           </TableRow>
// // //                         ))}
// // //                       </TableBody>
// // //                     </Table>
// // //                   </div>
// // //                 </div>
// // //               )}
// // //             </div>
// // //           )}
// // //         </div>

// // //         {showDeleteConfirmation && (
// // //           <Dialog
// // //             open={showDeleteConfirmation}
// // //             onOpenChange={setShowDeleteConfirmation}
// // //           >
// // //             <DialogContent>
// // //               <DialogHeader>
// // //                 <DialogTitle>Confirm Deletion</DialogTitle>
// // //               </DialogHeader>
// // //               <div className="py-4">
// // //                 Are you sure you want to remove permissions for{" "}
// // //                 {permissionToDelete?.displayName}?
// // //               </div>
// // //               <DialogFooter>
// // //                 <Button
// // //                   variant="outline"
// // //                   onClick={() => setShowDeleteConfirmation(false)}
// // //                 >
// // //                   Cancel
// // //                 </Button>
// // //                 <Button
// // //                   variant="destructive"
// // //                   onClick={handleDelete}
// // //                   disabled={isDeleting}
// // //                 >
// // //                   {isDeleting ? "Deleting..." : "Delete Permission"}
// // //                 </Button>
// // //               </DialogFooter>
// // //             </DialogContent>
// // //           </Dialog>
// // //         )}

// // //         <DialogFooter className="flex-shrink-0 pt-4 border-t">
// // //           <Button onClick={onClose} variant="outline" disabled={saving}>
// // //             Cancel
// // //           </Button>
// // //           <Button
// // //             onClick={handleSave}
// // //             disabled={saving || !hasNewPermissions}
// // //             className="flex items-center gap-2"
// // //           >
// // //             {saving ? (
// // //               <>
// // //                 <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
// // //                 Saving...
// // //               </>
// // //             ) : (
// // //               <>
// // //                 <Shield className="w-4 h-4" />
// // //                 Save Permissions ({permissions.filter((p) => p.isNew).length})
// // //               </>
// // //             )}
// // //           </Button>
// // //         </DialogFooter>
// // //       </DialogContent>
// // //     </Dialog>
// // //   );
// // // };

// // // export default UserPermissionsDialog;

// // import { callSoapService } from "@/api/callSoapService";
// // import { useAuth } from "@/contexts/AuthContext";
// // import { useToast } from "@/hooks/useToast";
// // import { convertDataModelToStringData } from "@/utils/dataModelConverter";
// // import { convertDayMonthYear, convertServiceDate } from "@/utils/dateUtils";
// // import {
// //   Plus,
// //   Shield,
// //   Trash2,
// //   User,
// //   X,
// //   CheckCircle2,
// //   AlertCircle,
// //   Users,
// //   Calendar,
// //   Key,
// //   Save,
// //   Clock,
// //   UserPlus,
// //   Lock,
// //   ChevronDown,
// // } from "lucide-react";
// // import { useEffect, useState } from "react";
// // import {
// //   Dialog,
// //   DialogContent,
// //   DialogDescription,
// //   DialogFooter,
// //   DialogHeader,
// //   DialogTitle,
// // } from "@/components/ui/dialog";
// // import { Label } from "../ui/label";
// // import {
// //   Select,
// //   SelectContent,
// //   SelectGroup,
// //   SelectItem,
// //   SelectTrigger,
// //   SelectValue,
// // } from "@/components/ui/select";
// // import { Badge, Button, Checkbox, Input } from "../ui";
// // import {
// //   Table,
// //   TableBody,
// //   TableCaption,
// //   TableCell,
// //   TableHead,
// //   TableHeader,
// //   TableRow,
// // } from "@/components/ui/table";
// // import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
// // import { motion, AnimatePresence } from "framer-motion";
// // import SingleDatePicker from "../SingleDatePicker";

// // const UserPermissionsDialog = ({ isOpen, onClose, document }) => {
// //   const [users, setUsers] = useState([]);
// //   const [permissions, setPermissions] = useState([]);
// //   const [loading, setLoading] = useState(false);
// //   const [saving, setSaving] = useState(false);
// //   const [loadingUsers, setLoadingUsers] = useState(false);
// //   const [selectedUser, setSelectedUser] = useState("");
// //   const [selectedPermission, setSelectedPermission] = useState(["R"]);
// //   const [validTill, setValidTill] = useState("");
// //   const [permissionToDelete, setPermissionToDelete] = useState(null);
// //   const [isDeleting, setIsDeleting] = useState(false);
// //   const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
// //   const [error, setError] = useState("");
// //   const [successMessage, setSuccessMessage] = useState("");
// //   const { userData } = useAuth();
// //   const { toast } = useToast();
// //   const { openDialog } = useGlobalDialog();

// //   const permissionOptions = [
// //     {
// //       value: "R",
// //       label: "Read",
// //       color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
// //       icon: "👁️",
// //     },
// //     {
// //       value: "W",
// //       label: "Write",
// //       color:
// //         "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
// //       icon: "✏️",
// //     },
// //     {
// //       value: "D",
// //       label: "Delete",
// //       color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
// //       icon: "🗑️",
// //     },
// //   ];

// //   useEffect(() => {
// //     if (isOpen && document) {
// //       fetchUsers();
// //       fetchExistingPermissions();
// //       setError("");
// //       setSuccessMessage("");
// //     }
// //   }, [isOpen, document]);

// //   if (!isOpen || !document) return null;

// //   const fetchUsers = async () => {
// //     if (!userData?.clientURL) {
// //       setError("No client URL available");
// //       return;
// //     }

// //     try {
// //       setLoadingUsers(true);
// //       setError("");

// //       const payload = {
// //         DataModelName: "USER_MASTER",
// //         WhereCondition: "",
// //         Orderby: "USER_NAME ASC",
// //       };

// //       const response = await callSoapService(
// //         userData.clientURL,
// //         "DataModel_GetData",
// //         payload,
// //       );

// //       let usersData = [];
// //       if (Array.isArray(response)) {
// //         usersData = response;
// //       } else if (response?.data && Array.isArray(response.data)) {
// //         usersData = response.data;
// //       } else if (response?.result && Array.isArray(response.result)) {
// //         usersData = response.result;
// //       }

// //       if (usersData.length === 0) {
// //         setError("No users found");
// //       }

// //       setUsers(usersData);
// //     } catch (error) {
// //       console.error("Error fetching users:", error);
// //       setError("Failed to load users");
// //     } finally {
// //       setLoadingUsers(false);
// //     }
// //   };

// //   const fetchExistingPermissions = async () => {
// //     if (!userData?.clientURL || !document?.REF_SEQ_NO) {
// //       setError("Missing required data for fetching permissions");
// //       return;
// //     }

// //     try {
// //       setLoading(true);
// //       setError("");

// //       const payload = {
// //         DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
// //         WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO}`,
// //         Orderby: "PERMISSION_USER_NAME ASC",
// //       };

// //       const response = await callSoapService(
// //         userData.clientURL,
// //         "DataModel_GetData",
// //         payload,
// //       );

// //       let permissionsData = [];
// //       if (Array.isArray(response)) {
// //         permissionsData = response;
// //       } else if (response?.data && Array.isArray(response.data)) {
// //         permissionsData = response.data;
// //       } else if (response?.result && Array.isArray(response.result)) {
// //         permissionsData = response.result;
// //       }

// //       const mappedPermissions = permissionsData.map((perm, index) => {
// //         const user = users.find(
// //           (u) => u.USER_NAME === perm.PERMISSION_USER_NAME,
// //         );
// //         return {
// //           id: `existing_${perm.PERMISSION_USER_NAME}_${index}`,
// //           PERMISSION_USER_NAME: perm.PERMISSION_USER_NAME,
// //           PERMISSION_RIGHTS: perm.PERMISSION_RIGHTS,
// //           PERMISSION_VALID_TILL: formatDateForDisplay(
// //             perm.PERMISSION_VALID_TILL,
// //           ),
// //           ENT_DATE: formatDateForDisplay(perm.ENT_DATE),
// //           displayName: user?.DISPLAY_NAME || perm.PERMISSION_USER_NAME,
// //           isNew: false,
// //         };
// //       });

// //       setPermissions(mappedPermissions);
// //     } catch (error) {
// //       console.error("Error fetching existing permissions:", error);
// //       setError("Failed to load existing permissions");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const formatDateForDisplay = (dateString) => {
// //     if (!dateString) return "";
// //     try {
// //       const date = new Date(dateString);
// //       return date.toISOString().split("T")[0];
// //     } catch (e) {
// //       return dateString;
// //     }
// //   };

// //   const addNewPermission = () => {
// //     if (!selectedUser) {
// //       setError("Please select a user first");
// //       return;
// //     }

// //     if (selectedPermission.length === 0) {
// //       setError("Please select at least one permission");
// //       return;
// //     }

// //     const user = users.find((u) => u.USER_NAME === selectedUser);
// //     const permissionsString = selectedPermission.join(",");

// //     const newPermission = {
// //       id: `new_${Date.now()}`,
// //       PERMISSION_USER_NAME: selectedUser,
// //       PERMISSION_RIGHTS: permissionsString,
// //       PERMISSION_VALID_TILL: validTill,
// //       ENT_DATE: new Date().toISOString().split("T")[0],
// //       displayName: user?.DISPLAY_NAME || selectedUser,
// //       isNew: true,
// //     };

// //     const existingPermission = permissions.find(
// //       (p) => p.PERMISSION_USER_NAME === selectedUser,
// //     );
// //     if (existingPermission) {
// //       setError(
// //         "This user already has permissions. Please edit the existing permission instead.",
// //       );
// //       return;
// //     }

// //     setPermissions([...permissions, newPermission]);
// //     setError("");
// //     setSuccessMessage(`Permission added for ${newPermission.displayName}`);
// //     setTimeout(() => setSuccessMessage(""), 3000);
// //     setSelectedUser("");
// //     setSelectedPermission(["R"]);
// //     setValidTill("");
// //   };

// //   const handleDelete = async () => {
// //     if (!permissionToDelete || !document?.REF_SEQ_NO || !userData?.userName) {
// //       openDialog({
// //         title: "Missing required data",
// //         description: "Missing required data for deletion",
// //         destructive: true,
// //       });
// //       return;
// //     }

// //     setIsDeleting(true);
// //     try {
// //       const deletePayload = {
// //         UserName: userData.userName,
// //         DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
// //         WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO} AND PERMISSION_USER_NAME = '${permissionToDelete.PERMISSION_USER_NAME}'`,
// //       };

// //       await callSoapService(
// //         userData.clientURL,
// //         "DataModel_DeleteData",
// //         deletePayload,
// //       );

// //       setPermissions((prev) =>
// //         prev.filter((p) => p.id !== permissionToDelete.id),
// //       );

// //       openDialog({
// //         title: "Permission deleted successfully",
// //         description: `Permission for ${permissionToDelete.displayName} has been removed`,
// //         duration: 2000,
// //       });
// //     } catch (error) {
// //       openDialog({
// //         title: "Error deleting permission",
// //         description:
// //           error instanceof Error
// //             ? error.message
// //             : "Failed to delete permission",
// //         destructive: true,
// //       });
// //     } finally {
// //       setIsDeleting(false);
// //       setPermissionToDelete(null);
// //       setShowDeleteConfirmation(false);
// //     }
// //   };

// //   const handleSave = async () => {
// //     if (!userData?.clientURL || !document?.REF_SEQ_NO || !userData?.userName) {
// //       setError("Missing required authentication data");
// //       return;
// //     }

// //     try {
// //       setSaving(true);
// //       setError("");

// //       const validPermissions = permissions.filter(
// //         (perm) => perm.PERMISSION_USER_NAME && perm.PERMISSION_RIGHTS,
// //       );

// //       if (validPermissions.length === 0) {
// //         setError("Please add at least one valid permission.");
// //         return;
// //       }

// //       const newPermissions = validPermissions.filter((perm) => perm.isNew);

// //       if (newPermissions.length === 0) {
// //         setError("No new permissions to save.");
// //         return;
// //       }

// //       for (const permission of newPermissions) {
// //         const insertPayload = {
// //           REF_SEQ_NO: document.REF_SEQ_NO,
// //           PERMISSION_USER_NAME: permission.PERMISSION_USER_NAME,
// //           PERMISSION_RIGHTS: permission.PERMISSION_RIGHTS,
// //           PERMISSION_VALID_TILL: permission.PERMISSION_VALID_TILL,
// //           USER_NAME: userData.userName,
// //           ENT_DATE: new Date().toISOString().split("T")[0],
// //         };

// //         const data = convertDataModelToStringData(
// //           "SYNM_DMS_DOC_USER_RIGHTS",
// //           insertPayload,
// //         );

// //         const payload = {
// //           UserName: userData.userEmail,
// //           DModelData: data,
// //         };

// //         const response = await callSoapService(
// //           userData.clientURL,
// //           "DataModel_SaveData",
// //           payload,
// //         );

// //         if (response?.error || (response && response.success === false)) {
// //           throw new Error(
// //             `Failed to save permission for ${permission.PERMISSION_USER_NAME}: ${response?.error || "Unknown error"}`,
// //           );
// //         }
// //       }

// //       setSuccessMessage("Permissions saved successfully!");
// //       setTimeout(() => setSuccessMessage(""), 3000);
// //       await fetchExistingPermissions();
// //     } catch (error) {
// //       console.error("Error saving permissions:", error);
// //       const errorMessage =
// //         error instanceof Error
// //           ? error.message
// //           : "Failed to save permissions. Please try again.";
// //       setError(errorMessage);
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   const getPermissionBadgeColor = (rights) => {
// //     const option = permissionOptions.find((opt) => opt.value === rights);
// //     return (
// //       option?.color ||
// //       "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
// //     );
// //   };

// //   const getPermissionLabel = (rights) => {
// //     const option = permissionOptions.find((opt) => opt.value === rights);
// //     return option?.label || rights;
// //   };

// //   const getPermissionIcon = (rights) => {
// //     const option = permissionOptions.find((opt) => opt.value === rights);
// //     return option?.icon || "🔑";
// //   };

// //   if (!document) return null;

// //   const hasNewPermissions = permissions.some((perm) => perm.isNew);

// //   return (
// //     <Dialog open={isOpen} onOpenChange={onClose}>
// //       <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
// //         <DialogHeader className="flex-shrink-0 p-6 pb-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800">
// //           <DialogTitle className="flex items-center gap-3">
// //             <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
// //               <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
// //             </div>
// //             <div>
// //               <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
// //                 Document Permissions
// //               </span>
// //               <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 flex items-center gap-2">
// //                 <span className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
// //                   {document.DOCUMENT_NO}
// //                 </span>
// //                 <span>-</span>
// //                 <span className="truncate max-w-md">
// //                   {document.DOCUMENT_DESCRIPTION}
// //                 </span>
// //               </p>
// //             </div>
// //           </DialogTitle>
// //         </DialogHeader>

// //         <div className="flex-1 overflow-y-auto space-y-6 p-6">
// //           <AnimatePresence>
// //             {error && (
// //               <motion.div
// //                 initial={{ opacity: 0, y: -10 }}
// //                 animate={{ opacity: 1, y: 0 }}
// //                 exit={{ opacity: 0, y: -10 }}
// //                 className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3"
// //               >
// //                 <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
// //                 <p className="text-sm text-red-700 dark:text-red-300">
// //                   {error}
// //                 </p>
// //                 <Button
// //                   variant="ghost"
// //                   size="sm"
// //                   className="ml-auto p-1 h-auto"
// //                   onClick={() => setError("")}
// //                 >
// //                   <X className="w-4 h-4" />
// //                 </Button>
// //               </motion.div>
// //             )}

// //             {successMessage && (
// //               <motion.div
// //                 initial={{ opacity: 0, y: -10 }}
// //                 animate={{ opacity: 1, y: 0 }}
// //                 exit={{ opacity: 0, y: -10 }}
// //                 className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3"
// //               >
// //                 <CheckCircle2 className="w-5 h-5 text-green-500 dark:text-green-400 flex-shrink-0 mt-0.5" />
// //                 <p className="text-sm text-green-700 dark:text-green-300">
// //                   {successMessage}
// //                 </p>
// //                 <Button
// //                   variant="ghost"
// //                   size="sm"
// //                   className="ml-auto p-1 h-auto"
// //                   onClick={() => setSuccessMessage("")}
// //                 >
// //                   <X className="w-4 h-4" />
// //                 </Button>
// //               </motion.div>
// //             )}
// //           </AnimatePresence>

// //           <motion.div
// //             initial={{ opacity: 0, y: 20 }}
// //             animate={{ opacity: 1, y: 0 }}
// //             transition={{ delay: 0.1 }}
// //             className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 overflow-hidden"
// //           >
// //             <div className="p-5 border-b dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800">
// //               <div className="flex items-center gap-3">
// //                 <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
// //                   <UserPlus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
// //                 </div>
// //                 <div>
// //                   <h3 className="font-semibold text-gray-900 dark:text-gray-100">
// //                     Add New Permission
// //                   </h3>
// //                   <p className="text-xs text-gray-500 dark:text-gray-400">
// //                     Grant document access to additional users
// //                   </p>
// //                 </div>
// //               </div>
// //             </div>

// //             <div className="p-5 space-y-5">
// //               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
// //                 <div className="space-y-2">
// //                   <Label className="text-xs font-medium flex items-center gap-2">
// //                     <User className="w-3.5 h-3.5 text-gray-500" />
// //                     Select User
// //                   </Label>
// //                   <Select
// //                     value={selectedUser}
// //                     onValueChange={setSelectedUser}
// //                     disabled={loadingUsers}
// //                   >
// //                     <SelectTrigger className="h-10 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500/20">
// //                       <SelectValue placeholder="Choose a user..." />
// //                     </SelectTrigger>
// //                     <SelectContent>
// //                       <SelectGroup>
// //                         {users.map((user) => (
// //                           <SelectItem
// //                             key={user.USER_NAME}
// //                             value={user.USER_NAME}
// //                             className="cursor-pointer"
// //                           >
// //                             <div className="flex items-center gap-2 py-1">
// //                               <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xs font-medium">
// //                                 {user.DISPLAY_NAME?.charAt(0) ||
// //                                   user.USER_NAME?.charAt(0)}
// //                               </div>
// //                               <span>{user.DISPLAY_NAME || user.USER_NAME}</span>
// //                               <span className="text-xs text-gray-400 ml-1">
// //                                 (@{user.USER_NAME})
// //                               </span>
// //                             </div>
// //                           </SelectItem>
// //                         ))}
// //                       </SelectGroup>
// //                     </SelectContent>
// //                   </Select>
// //                 </div>

// //                 <div className="space-y-2">
// //                   <Label className="text-xs font-medium flex items-center gap-2">
// //                     <Lock className="w-3.5 h-3.5 text-gray-500" />
// //                     Permission Level
// //                   </Label>
// //                   <div className="flex flex-wrap gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border dark:border-gray-700">
// //                     {permissionOptions.map((option) => (
// //                       <motion.div
// //                         key={option.value}
// //                         whileHover={{ scale: 1.02 }}
// //                         whileTap={{ scale: 0.98 }}
// //                         className="flex items-center gap-2"
// //                       >
// //                         <Checkbox
// //                           id={`permission-${option.value}`}
// //                           checked={selectedPermission.includes(option.value)}
// //                           onCheckedChange={(checked) => {
// //                             if (checked) {
// //                               setSelectedPermission([
// //                                 ...selectedPermission,
// //                                 option.value,
// //                               ]);
// //                             } else {
// //                               setSelectedPermission(
// //                                 selectedPermission.filter(
// //                                   (p) => p !== option.value,
// //                                 ),
// //                               );
// //                             }
// //                           }}
// //                           className="border-gray-300 dark:border-gray-600"
// //                         />
// //                         <Label
// //                           htmlFor={`permission-${option.value}`}
// //                           className="cursor-pointer"
// //                         >
// //                           <Badge
// //                             className={`${option.color} px-3 py-1 text-xs font-medium`}
// //                           >
// //                             <span className="mr-1">{option.icon}</span>
// //                             {option.label}
// //                           </Badge>
// //                         </Label>
// //                       </motion.div>
// //                     ))}
// //                   </div>
// //                 </div>
// //               </div>

// //               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
// //                 <div className="space-y-2">
// //                   {/* <Label className="text-xs font-medium flex items-center gap-2">
// //                     <Calendar className="w-3.5 h-3.5 text-gray-500" />
// //                     Valid Until (Optional)
// //                   </Label> */}
// //                   <div className="relative">
// //                     {/* <Input
// //                       type="date"
// //                       min={new Date().toISOString().split("T")[0]}
// //                       value={validTill}
// //                       onChange={(e) => setValidTill(e.target.value)}
// //                       className="h-10 bg-white dark:bg-gray-800 pl-10"
// //                     /> */}
// //                     <SingleDatePicker
// //                       label="Valid Until (Optional)"
// //                       value={validTill}
// //                       name="validTill"
// //                       onChange={(e) => setValidTill(e.target.value)}
// //                       minDate={convertDayMonthYear(
// //                         new Date().toISOString().split("T")[0],
// //                       )}
// //                       className="h-10 bg-white dark:bg-gray-800 pl-10"
// //                     />

// //                     {/* <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-3" /> */}
// //                   </div>
// //                 </div>

// //                 <div className="flex items-end justify-end">
// //                   <motion.div
// //                     whileHover={{ scale: 1.02 }}
// //                     whileTap={{ scale: 0.98 }}
// //                   >
// //                     <Button
// //                       onClick={addNewPermission}
// //                       className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25"
// //                       disabled={loadingUsers || !selectedUser}
// //                     >
// //                       <Plus className="w-4 h-4 mr-2" />
// //                       Grant Access
// //                     </Button>
// //                   </motion.div>
// //                 </div>
// //               </div>
// //             </div>
// //           </motion.div>

// //           <AnimatePresence mode="wait">
// //             {(loading || loadingUsers) && (
// //               <motion.div
// //                 key="loading"
// //                 initial={{ opacity: 0 }}
// //                 animate={{ opacity: 1 }}
// //                 exit={{ opacity: 0 }}
// //                 className="flex flex-col items-center justify-center py-16 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700"
// //               >
// //                 <div className="relative">
// //                   <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 dark:border-gray-700 border-t-blue-600"></div>
// //                   <div className="absolute inset-0 flex items-center justify-center">
// //                     <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-pulse" />
// //                   </div>
// //                 </div>
// //                 <span className="mt-4 text-sm text-gray-600 dark:text-gray-400">
// //                   {loadingUsers ? "Loading users..." : "Loading permissions..."}
// //                 </span>
// //               </motion.div>
// //             )}

// //             {!loading && !loadingUsers && (
// //               <motion.div
// //                 key="content"
// //                 initial={{ opacity: 0 }}
// //                 animate={{ opacity: 1 }}
// //                 exit={{ opacity: 0 }}
// //                 className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 overflow-hidden"
// //               >
// //                 <div className="p-5 border-b dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800">
// //                   <div className="flex items-center justify-between">
// //                     <div className="flex items-center gap-3">
// //                       <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
// //                         <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
// //                       </div>
// //                       <div>
// //                         <h3 className="font-semibold text-gray-900 dark:text-gray-100">
// //                           Current Permissions
// //                         </h3>
// //                         <p className="text-xs text-gray-500 dark:text-gray-400">
// //                           {permissions.length} user
// //                           {permissions.length !== 1 ? "s" : ""} have access
// //                         </p>
// //                       </div>
// //                     </div>
// //                     {hasNewPermissions && (
// //                       <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 px-3 py-1">
// //                         <Clock className="w-3 h-3 mr-1" />
// //                         {permissions.filter((p) => p.isNew).length} unsaved
// //                       </Badge>
// //                     )}
// //                   </div>
// //                 </div>

// //                 {permissions.length === 0 ? (
// //                   <div className="text-center py-16 px-4">
// //                     <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
// //                       <Shield className="w-10 h-10 text-gray-400 dark:text-gray-500" />
// //                     </div>
// //                     <p className="text-gray-600 dark:text-gray-400 font-medium">
// //                       No permissions set
// //                     </p>
// //                     <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
// //                       Add users above to grant document access
// //                     </p>
// //                   </div>
// //                 ) : (
// //                   <div className="overflow-x-auto">
// //                     <Table>
// //                       <TableHeader className="bg-gray-50 dark:bg-gray-700/50">
// //                         <TableRow className="hover:bg-transparent">
// //                           <TableHead className="w-[25%] text-xs font-semibold uppercase tracking-wider">
// //                             User
// //                           </TableHead>
// //                           <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
// //                             Permission
// //                           </TableHead>
// //                           <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
// //                             Valid Till
// //                           </TableHead>
// //                           <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
// //                             Created On
// //                           </TableHead>
// //                           <TableHead className="w-[5%] text-xs font-semibold uppercase tracking-wider text-right">
// //                             Actions
// //                           </TableHead>
// //                         </TableRow>
// //                       </TableHeader>
// //                       <TableBody>
// //                         <AnimatePresence>
// //                           {permissions.map((permission, index) => (
// //                             <motion.tr
// //                               key={permission.id}
// //                               initial={{ opacity: 0, y: 20 }}
// //                               animate={{ opacity: 1, y: 0 }}
// //                               exit={{ opacity: 0, x: -20 }}
// //                               transition={{ delay: index * 0.05 }}
// //                               className="group border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
// //                             >
// //                               <TableCell className="font-medium">
// //                                 <div className="flex items-center gap-3">
// //                                   <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-300 font-medium text-sm">
// //                                     {permission.displayName?.charAt(0)}
// //                                   </div>
// //                                   <div>
// //                                     <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
// //                                       {permission.displayName}
// //                                     </p>
// //                                     <p className="text-xs text-gray-500 dark:text-gray-400">
// //                                       @{permission.PERMISSION_USER_NAME}
// //                                     </p>
// //                                   </div>
// //                                   {permission.isNew && (
// //                                     <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 text-xs">
// //                                       New
// //                                     </Badge>
// //                                   )}
// //                                 </div>
// //                               </TableCell>
// //                               <TableCell>
// //                                 <div className="flex gap-1.5">
// //                                   {permission.PERMISSION_RIGHTS.split(",").map(
// //                                     (right) => (
// //                                       <Badge
// //                                         key={right}
// //                                         className={`${getPermissionBadgeColor(right)} px-2.5 py-1 text-xs font-medium rounded-full`}
// //                                       >
// //                                         <span className="mr-1">
// //                                           {getPermissionIcon(right)}
// //                                         </span>
// //                                         {getPermissionLabel(right)}
// //                                       </Badge>
// //                                     ),
// //                                   )}
// //                                 </div>
// //                               </TableCell>
// //                               <TableCell>
// //                                 <div className="flex items-center gap-2">
// //                                   <Calendar className="w-3.5 h-3.5 text-gray-400" />
// //                                   <span
// //                                     className={`text-sm ${permission.PERMISSION_VALID_TILL && new Date(permission.PERMISSION_VALID_TILL) < new Date() ? "text-red-600 dark:text-red-400" : "text-gray-600 dark:text-gray-400"}`}
// //                                   >
// //                                     {permission.PERMISSION_VALID_TILL
// //                                       ? convertServiceDate(
// //                                           permission.PERMISSION_VALID_TILL,
// //                                         )
// //                                       : "Never"}
// //                                   </span>
// //                                 </div>
// //                               </TableCell>
// //                               <TableCell>
// //                                 <div className="flex items-center gap-2">
// //                                   <Clock className="w-3.5 h-3.5 text-gray-400" />
// //                                   <span className="text-sm text-gray-600 dark:text-gray-400">
// //                                     {convertServiceDate(permission.ENT_DATE)}
// //                                   </span>
// //                                 </div>
// //                               </TableCell>
// //                               <TableCell className="text-right">
// //                                 <motion.div
// //                                   whileHover={{ scale: 1.1 }}
// //                                   whileTap={{ scale: 0.9 }}
// //                                 >
// //                                   <Button
// //                                     size="sm"
// //                                     variant="ghost"
// //                                     onClick={(e) => {
// //                                       e.stopPropagation();
// //                                       setPermissionToDelete(permission);
// //                                       setShowDeleteConfirmation(true);
// //                                     }}
// //                                     className="p-2 h-auto opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-50 dark:hover:bg-red-900/20"
// //                                   >
// //                                     <Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" />
// //                                   </Button>
// //                                 </motion.div>
// //                               </TableCell>
// //                             </motion.tr>
// //                           ))}
// //                         </AnimatePresence>
// //                       </TableBody>
// //                     </Table>
// //                   </div>
// //                 )}
// //               </motion.div>
// //             )}
// //           </AnimatePresence>
// //         </div>

// //         {showDeleteConfirmation && (
// //           <Dialog
// //             open={showDeleteConfirmation}
// //             onOpenChange={setShowDeleteConfirmation}
// //           >
// //             <DialogContent className="sm:max-w-md">
// //               <DialogHeader>
// //                 <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
// //                   <AlertCircle className="w-5 h-5" />
// //                   Confirm Deletion
// //                 </DialogTitle>
// //               </DialogHeader>
// //               <div className="py-6">
// //                 <p className="text-gray-700 dark:text-gray-300">
// //                   Are you sure you want to remove permissions for{" "}
// //                   <span className="font-semibold text-gray-900 dark:text-white">
// //                     {permissionToDelete?.displayName}
// //                   </span>
// //                   ?
// //                 </p>
// //                 <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
// //                   This action cannot be undone.
// //                 </p>
// //               </div>
// //               <DialogFooter className="gap-2 sm:gap-0">
// //                 <Button
// //                   variant="outline"
// //                   onClick={() => setShowDeleteConfirmation(false)}
// //                   className="border-gray-200 dark:border-gray-700"
// //                 >
// //                   Cancel
// //                 </Button>
// //                 <Button
// //                   variant="destructive"
// //                   onClick={handleDelete}
// //                   disabled={isDeleting}
// //                   className="bg-red-600 hover:bg-red-700 text-white"
// //                 >
// //                   {isDeleting ? (
// //                     <>
// //                       <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
// //                       Deleting...
// //                     </>
// //                   ) : (
// //                     <>
// //                       <Trash2 className="w-4 h-4 mr-2" />
// //                       Delete Permission
// //                     </>
// //                   )}
// //                 </Button>
// //               </DialogFooter>
// //             </DialogContent>
// //           </Dialog>
// //         )}

// //         <DialogFooter className="flex-shrink-0 p-6 pt-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
// //           <div className="flex items-center justify-between w-full">
// //             <div className="text-xs text-gray-500 dark:text-gray-400">
// //               {hasNewPermissions && (
// //                 <span className="flex items-center gap-1">
// //                   <Clock className="w-3 h-3" />
// //                   {permissions.filter((p) => p.isNew).length} pending change
// //                   {permissions.filter((p) => p.isNew).length !== 1 ? "s" : ""}
// //                 </span>
// //               )}
// //             </div>
// //             <div className="flex gap-3">
// //               <Button
// //                 onClick={onClose}
// //                 variant="outline"
// //                 disabled={saving}
// //                 className="border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
// //               >
// //                 Cancel
// //               </Button>
// //               <motion.div
// //                 whileHover={{ scale: 1.02 }}
// //                 whileTap={{ scale: 0.98 }}
// //               >
// //                 <Button
// //                   onClick={handleSave}
// //                   disabled={saving || !hasNewPermissions}
// //                   className={`flex items-center gap-2 ${
// //                     hasNewPermissions
// //                       ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-500/25"
// //                       : "bg-gray-400 dark:bg-gray-600 cursor-not-allowed"
// //                   }`}
// //                 >
// //                   {saving ? (
// //                     <>
// //                       <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
// //                       Saving...
// //                     </>
// //                   ) : (
// //                     <>
// //                       <Save className="w-4 h-4" />
// //                       Save Changes ({permissions.filter((p) => p.isNew).length})
// //                     </>
// //                   )}
// //                 </Button>
// //               </motion.div>
// //             </div>
// //           </div>
// //         </DialogFooter>
// //       </DialogContent>
// //     </Dialog>
// //   );
// // };

// // export default UserPermissionsDialog;|

// import { callSoapService } from "@/api/callSoapService";
// import { useAuth } from "@/contexts/AuthContext";
// import { useToast } from "@/hooks/useToast";
// import { convertDataModelToStringData } from "@/utils/dataModelConverter";
// import { convertServiceDate } from "@/utils/dateUtils";
// import {
//   Plus,
//   Shield,
//   Trash2,
//   User,
//   X,
//   CheckCircle2,
//   AlertCircle,
//   Users,
//   Calendar,
//   Key,
//   Save,
//   Clock,
//   UserPlus,
//   Lock,
//   ChevronDown,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Label } from "../ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectGroup,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Badge, Button, Checkbox, Input } from "../ui";
// import {
//   Table,
//   TableBody,
//   TableCaption,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
// import { motion, AnimatePresence } from "framer-motion";

// const UserPermissionsDialog = ({ isOpen, onClose, document }) => {
//   const [users, setUsers] = useState([]);
//   const [permissions, setPermissions] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [loadingUsers, setLoadingUsers] = useState(false);
//   const [selectedUser, setSelectedUser] = useState("");
//   const [selectedPermission, setSelectedPermission] = useState(["R"]);
//   const [validTill, setValidTill] = useState("");
//   const [permissionToDelete, setPermissionToDelete] = useState(null);
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
//   const [error, setError] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");
//   const { userData } = useAuth();
//   const { toast } = useToast();
//   const { openDialog } = useGlobalDialog();

//   const permissionOptions = [
//     {
//       value: "R",
//       label: "Read",
//       color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
//       icon: "👁️",
//     },
//     {
//       value: "W",
//       label: "Write",
//       color:
//         "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
//       icon: "✏️",
//     },
//     {
//       value: "D",
//       label: "Delete",
//       color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
//       icon: "🗑️",
//     },
//   ];

//   useEffect(() => {
//     if (isOpen && document) {
//       fetchUsers();
//       fetchExistingPermissions();
//       setError("");
//       setSuccessMessage("");
//     }
//   }, [isOpen, document]);

//   if (!isOpen || !document) return null;

//   const fetchUsers = async () => {
//     if (!userData?.clientURL) {
//       setError("No client URL available");
//       return;
//     }

//     try {
//       setLoadingUsers(true);
//       setError("");

//       const payload = {
//         DataModelName: "USER_MASTER",
//         WhereCondition: "",
//         Orderby: "USER_NAME ASC",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       let usersData = [];
//       if (Array.isArray(response)) {
//         usersData = response;
//       } else if (response?.data && Array.isArray(response.data)) {
//         usersData = response.data;
//       } else if (response?.result && Array.isArray(response.result)) {
//         usersData = response.result;
//       }

//       if (usersData.length === 0) {
//         setError("No users found");
//       }

//       setUsers(usersData);
//     } catch (error) {
//       console.error("Error fetching users:", error);
//       setError("Failed to load users");
//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   const fetchExistingPermissions = async () => {
//     if (!userData?.clientURL || !document?.REF_SEQ_NO) {
//       setError("Missing required data for fetching permissions");
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");

//       const payload = {
//         DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
//         WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO}`,
//         Orderby: "PERMISSION_USER_NAME ASC",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       let permissionsData = [];
//       if (Array.isArray(response)) {
//         permissionsData = response;
//       } else if (response?.data && Array.isArray(response.data)) {
//         permissionsData = response.data;
//       } else if (response?.result && Array.isArray(response.result)) {
//         permissionsData = response.result;
//       }

//       const mappedPermissions = permissionsData.map((perm, index) => {
//         const user = users.find(
//           (u) => u.USER_NAME === perm.PERMISSION_USER_NAME,
//         );
//         return {
//           id: `existing_${perm.PERMISSION_USER_NAME}_${index}`,
//           PERMISSION_USER_NAME: perm.PERMISSION_USER_NAME,
//           PERMISSION_RIGHTS: perm.PERMISSION_RIGHTS,
//           PERMISSION_VALID_TILL: formatDateForDisplay(
//             perm.PERMISSION_VALID_TILL,
//           ),
//           ENT_DATE: formatDateForDisplay(perm.ENT_DATE),
//           displayName: user?.DISPLAY_NAME || perm.PERMISSION_USER_NAME,
//           isNew: false,
//         };
//       });

//       setPermissions(mappedPermissions);
//     } catch (error) {
//       console.error("Error fetching existing permissions:", error);
//       setError("Failed to load existing permissions");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const formatDateForDisplay = (dateString) => {
//     if (!dateString) return "";
//     try {
//       const date = new Date(dateString);
//       return date.toISOString().split("T")[0];
//     } catch (e) {
//       return dateString;
//     }
//   };

//   const addNewPermission = () => {
//     if (!selectedUser) {
//       setError("Please select a user first");
//       return;
//     }

//     if (selectedPermission.length === 0) {
//       setError("Please select at least one permission");
//       return;
//     }

//     const user = users.find((u) => u.USER_NAME === selectedUser);
//     const permissionsString = selectedPermission.join(",");

//     const newPermission = {
//       id: `new_${Date.now()}`,
//       PERMISSION_USER_NAME: selectedUser,
//       PERMISSION_RIGHTS: permissionsString,
//       PERMISSION_VALID_TILL: validTill,
//       ENT_DATE: new Date().toISOString().split("T")[0],
//       displayName: user?.DISPLAY_NAME || selectedUser,
//       isNew: true,
//     };

//     const existingPermission = permissions.find(
//       (p) => p.PERMISSION_USER_NAME === selectedUser,
//     );
//     if (existingPermission) {
//       setError(
//         "This user already has permissions. Please edit the existing permission instead.",
//       );
//       return;
//     }

//     setPermissions([...permissions, newPermission]);
//     setError("");
//     setSuccessMessage(`Permission added for ${newPermission.displayName}`);
//     setTimeout(() => setSuccessMessage(""), 3000);
//     setSelectedUser("");
//     setSelectedPermission(["R"]);
//     setValidTill("");
//   };

//   const handleDelete = async () => {
//     if (!permissionToDelete || !document?.REF_SEQ_NO || !userData?.userName) {
//       openDialog({
//         title: "Missing required data",
//         description: "Missing required data for deletion",
//         destructive: true,
//       });
//       return;
//     }

//     setIsDeleting(true);
//     try {
//       const deletePayload = {
//         UserName: userData.userName,
//         DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
//         WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO} AND PERMISSION_USER_NAME = '${permissionToDelete.PERMISSION_USER_NAME}'`,
//       };

//       await callSoapService(
//         userData.clientURL,
//         "DataModel_DeleteData",
//         deletePayload,
//       );

//       setPermissions((prev) =>
//         prev.filter((p) => p.id !== permissionToDelete.id),
//       );

//       openDialog({
//         title: "Permission deleted successfully",
//         description: `Permission for ${permissionToDelete.displayName} has been removed`,
//         duration: 2000,
//       });
//     } catch (error) {
//       openDialog({
//         title: "Error deleting permission",
//         description:
//           error instanceof Error
//             ? error.message
//             : "Failed to delete permission",
//         destructive: true,
//       });
//     } finally {
//       setIsDeleting(false);
//       setPermissionToDelete(null);
//       setShowDeleteConfirmation(false);
//     }
//   };

//   const handleSave = async () => {
//     if (!userData?.clientURL || !document?.REF_SEQ_NO || !userData?.userName) {
//       setError("Missing required authentication data");
//       return;
//     }

//     try {
//       setSaving(true);
//       setError("");

//       const validPermissions = permissions.filter(
//         (perm) => perm.PERMISSION_USER_NAME && perm.PERMISSION_RIGHTS,
//       );

//       if (validPermissions.length === 0) {
//         setError("Please add at least one valid permission.");
//         return;
//       }

//       const newPermissions = validPermissions.filter((perm) => perm.isNew);

//       if (newPermissions.length === 0) {
//         setError("No new permissions to save.");
//         return;
//       }

//       for (const permission of newPermissions) {
//         const insertPayload = {
//           REF_SEQ_NO: document.REF_SEQ_NO,
//           PERMISSION_USER_NAME: permission.PERMISSION_USER_NAME,
//           PERMISSION_RIGHTS: permission.PERMISSION_RIGHTS,
//           PERMISSION_VALID_TILL: permission.PERMISSION_VALID_TILL,
//           USER_NAME: userData.userName,
//           ENT_DATE: new Date().toISOString().split("T")[0],
//         };

//         const data = convertDataModelToStringData(
//           "SYNM_DMS_DOC_USER_RIGHTS",
//           insertPayload,
//         );

//         const payload = {
//           UserName: userData.userEmail,
//           DModelData: data,
//         };

//         const response = await callSoapService(
//           userData.clientURL,
//           "DataModel_SaveData",
//           payload,
//         );

//         if (response?.error || (response && response.success === false)) {
//           throw new Error(
//             `Failed to save permission for ${permission.PERMISSION_USER_NAME}: ${response?.error || "Unknown error"}`,
//           );
//         }
//       }

//       setSuccessMessage("Permissions saved successfully!");
//       setTimeout(() => setSuccessMessage(""), 3000);
//       await fetchExistingPermissions();
//     } catch (error) {
//       console.error("Error saving permissions:", error);
//       const errorMessage =
//         error instanceof Error
//           ? error.message
//           : "Failed to save permissions. Please try again.";
//       setError(errorMessage);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const getPermissionBadgeColor = (rights) => {
//     const option = permissionOptions.find((opt) => opt.value === rights);
//     return (
//       option?.color ||
//       "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
//     );
//   };

//   const getPermissionLabel = (rights) => {
//     const option = permissionOptions.find((opt) => opt.value === rights);
//     return option?.label || rights;
//   };

//   const getPermissionIcon = (rights) => {
//     const option = permissionOptions.find((opt) => opt.value === rights);
//     return option?.icon || "🔑";
//   };

//   if (!document) return null;

//   const hasNewPermissions = permissions.some((perm) => perm.isNew);

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="max-w-[90vw] w-[calc(90vw-10px)] max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
//         <DialogHeader className="flex-shrink-0 p-6 pb-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800">
//           <DialogTitle className="flex items-center gap-3">
//             <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
//               <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
//             </div>
//             <div>
//               <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
//                 Document Permissions
//               </span>
//               <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 flex items-center gap-2">
//                 <span className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
//                   {document.DOCUMENT_NO}
//                 </span>
//                 <span>-</span>
//                 <span className="truncate max-w-md">
//                   {document.DOCUMENT_DESCRIPTION}
//                 </span>
//               </p>
//             </div>
//           </DialogTitle>
//         </DialogHeader>

//         <div className="flex overflow-y-auto space-y-6 w-full p-6">
//           <AnimatePresence>
//             {error && (
//               <motion.div
//                 initial={{ opacity: 0, y: -10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -10 }}
//                 className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3"
//               >
//                 <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
//                 <p className="text-sm text-red-700 dark:text-red-300">
//                   {error}
//                 </p>
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   className="ml-auto p-1 h-auto"
//                   onClick={() => setError("")}
//                 >
//                   <X className="w-4 h-4" />
//                 </Button>
//               </motion.div>
//             )}

//             {successMessage && (
//               <motion.div
//                 initial={{ opacity: 0, y: -10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -10 }}
//                 className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3"
//               >
//                 <CheckCircle2 className="w-5 h-5 text-green-500 dark:text-green-400 flex-shrink-0 mt-0.5" />
//                 <p className="text-sm text-green-700 dark:text-green-300">
//                   {successMessage}
//                 </p>
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   className="ml-auto p-1 h-auto"
//                   onClick={() => setSuccessMessage("")}
//                 >
//                   <X className="w-4 h-4" />
//                 </Button>
//               </motion.div>
//             )}
//           </AnimatePresence>

//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.1 }}
//             className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 overflow-hidden"
//           >
//             <div className="p-5 border-b dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800">
//               <div className="flex items-center gap-3">
//                 <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
//                   <UserPlus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//                 </div>
//                 <div>
//                   <h3 className="font-semibold text-gray-900 dark:text-gray-100">
//                     Add New Permission
//                   </h3>
//                   <p className="text-xs text-gray-500 dark:text-gray-400">
//                     Grant document access to additional users
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="p-5 space-y-5">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 <div className="space-y-2">
//                   <Label className="text-xs font-medium flex items-center gap-2">
//                     <User className="w-3.5 h-3.5 text-gray-500" />
//                     Select User
//                   </Label>
//                   <Select
//                     value={selectedUser}
//                     onValueChange={setSelectedUser}
//                     disabled={loadingUsers}
//                   >
//                     <SelectTrigger className="h-10 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500/20">
//                       <SelectValue placeholder="Choose a user..." />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectGroup>
//                         {users.map((user) => (
//                           <SelectItem
//                             key={user.USER_NAME}
//                             value={user.USER_NAME}
//                             className="cursor-pointer"
//                           >
//                             <div className="flex items-center gap-2 py-1">
//                               <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xs font-medium">
//                                 {user.DISPLAY_NAME?.charAt(0) ||
//                                   user.USER_NAME?.charAt(0)}
//                               </div>
//                               <span>{user.DISPLAY_NAME || user.USER_NAME}</span>
//                               <span className="text-xs text-gray-400 ml-1">
//                                 (@{user.USER_NAME})
//                               </span>
//                             </div>
//                           </SelectItem>
//                         ))}
//                       </SelectGroup>
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-xs font-medium flex items-center gap-2">
//                     <Lock className="w-3.5 h-3.5 text-gray-500" />
//                     Permission Level
//                   </Label>
//                   <div className="flex flex-wrap gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border dark:border-gray-700">
//                     {permissionOptions.map((option) => (
//                       <motion.div
//                         key={option.value}
//                         whileHover={{ scale: 1.02 }}
//                         whileTap={{ scale: 0.98 }}
//                         className="flex items-center gap-2"
//                       >
//                         <Checkbox
//                           id={`permission-${option.value}`}
//                           checked={selectedPermission.includes(option.value)}
//                           onCheckedChange={(checked) => {
//                             if (checked) {
//                               setSelectedPermission([
//                                 ...selectedPermission,
//                                 option.value,
//                               ]);
//                             } else {
//                               setSelectedPermission(
//                                 selectedPermission.filter(
//                                   (p) => p !== option.value,
//                                 ),
//                               );
//                             }
//                           }}
//                           className="border-gray-300 dark:border-gray-600"
//                         />
//                         <Label
//                           htmlFor={`permission-${option.value}`}
//                           className="cursor-pointer"
//                         >
//                           <Badge
//                             className={`${option.color} px-3 py-1 text-xs font-medium`}
//                           >
//                             <span className="mr-1">{option.icon}</span>
//                             {option.label}
//                           </Badge>
//                         </Label>
//                       </motion.div>
//                     ))}
//                   </div>
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 <div className="space-y-2">
//                   <Label className="text-xs font-medium flex items-center gap-2">
//                     <Calendar className="w-3.5 h-3.5 text-gray-500" />
//                     Valid Until (Optional)
//                   </Label>
//                   <div className="relative">
//                     <Input
//                       type="date"
//                       min={new Date().toISOString().split("T")[0]}
//                       value={validTill}
//                       onChange={(e) => setValidTill(e.target.value)}
//                       className="h-10 bg-white dark:bg-gray-800 pl-10"
//                     />
//                     <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
//                   </div>
//                 </div>

//                 <div className="flex items-end justify-end">
//                   <motion.div
//                     whileHover={{ scale: 1.02 }}
//                     whileTap={{ scale: 0.98 }}
//                   >
//                     <Button
//                       onClick={addNewPermission}
//                       className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25"
//                       disabled={loadingUsers || !selectedUser}
//                     >
//                       <Plus className="w-4 h-4 mr-2" />
//                       Grant Access
//                     </Button>
//                   </motion.div>
//                 </div>
//               </div>
//             </div>
//           </motion.div>

//           <AnimatePresence mode="wait">
//             {(loading || loadingUsers) && (
//               <motion.div
//                 key="loading"
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//                 className="flex flex-col items-center justify-center py-16 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700"
//               >
//                 <div className="relative">
//                   <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 dark:border-gray-700 border-t-blue-600"></div>
//                   <div className="absolute inset-0 flex items-center justify-center">
//                     <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-pulse" />
//                   </div>
//                 </div>
//                 <span className="mt-4 text-sm text-gray-600 dark:text-gray-400">
//                   {loadingUsers ? "Loading users..." : "Loading permissions..."}
//                 </span>
//               </motion.div>
//             )}

//             {!loading && !loadingUsers && (
//               <motion.div
//                 key="content"
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//                 className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 overflow-hidden"
//               >
//                 <div className="p-5 border-b dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                       <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
//                         <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
//                       </div>
//                       <div>
//                         <h3 className="font-semibold text-gray-900 dark:text-gray-100">
//                           Current Permissions
//                         </h3>
//                         <p className="text-xs text-gray-500 dark:text-gray-400">
//                           {permissions.length} user
//                           {permissions.length !== 1 ? "s" : ""} have access
//                         </p>
//                       </div>
//                     </div>
//                     {hasNewPermissions && (
//                       <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 px-3 py-1">
//                         <Clock className="w-3 h-3 mr-1" />
//                         {permissions.filter((p) => p.isNew).length} unsaved
//                       </Badge>
//                     )}
//                   </div>
//                 </div>

//                 {permissions.length === 0 ? (
//                   <div className="text-center py-16 px-4">
//                     <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
//                       <Shield className="w-10 h-10 text-gray-400 dark:text-gray-500" />
//                     </div>
//                     <p className="text-gray-600 dark:text-gray-400 font-medium">
//                       No permissions set
//                     </p>
//                     <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
//                       Add users above to grant document access
//                     </p>
//                   </div>
//                 ) : (
//                   <div className="overflow-x-auto">
//                     <Table>
//                       <TableHeader className="bg-gray-50 dark:bg-gray-700/50">
//                         <TableRow className="hover:bg-transparent">
//                           <TableHead className="w-[25%] text-xs font-semibold uppercase tracking-wider">
//                             User
//                           </TableHead>
//                           <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
//                             Permission
//                           </TableHead>
//                           <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
//                             Valid Till
//                           </TableHead>
//                           <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
//                             Created On
//                           </TableHead>
//                           <TableHead className="w-[5%] text-xs font-semibold uppercase tracking-wider text-right">
//                             Actions
//                           </TableHead>
//                         </TableRow>
//                       </TableHeader>
//                       <TableBody>
//                         <AnimatePresence>
//                           {permissions.map((permission, index) => (
//                             <motion.tr
//                               key={permission.id}
//                               initial={{ opacity: 0, y: 20 }}
//                               animate={{ opacity: 1, y: 0 }}
//                               exit={{ opacity: 0, x: -20 }}
//                               transition={{ delay: index * 0.05 }}
//                               className="group border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
//                             >
//                               <TableCell className="font-medium">
//                                 <div className="flex items-center gap-3">
//                                   <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-300 font-medium text-sm">
//                                     {permission.displayName?.charAt(0)}
//                                   </div>
//                                   <div>
//                                     <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
//                                       {permission.displayName}
//                                     </p>
//                                     <p className="text-xs text-gray-500 dark:text-gray-400">
//                                       @{permission.PERMISSION_USER_NAME}
//                                     </p>
//                                   </div>
//                                   {permission.isNew && (
//                                     <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 text-xs">
//                                       New
//                                     </Badge>
//                                   )}
//                                 </div>
//                               </TableCell>
//                               <TableCell>
//                                 <div className="flex gap-1.5">
//                                   {permission.PERMISSION_RIGHTS.split(",").map(
//                                     (right) => (
//                                       <Badge
//                                         key={right}
//                                         className={`${getPermissionBadgeColor(right)} px-2.5 py-1 text-xs font-medium rounded-full`}
//                                       >
//                                         <span className="mr-1">
//                                           {getPermissionIcon(right)}
//                                         </span>
//                                         {getPermissionLabel(right)}
//                                       </Badge>
//                                     ),
//                                   )}
//                                 </div>
//                               </TableCell>
//                               <TableCell>
//                                 <div className="flex items-center gap-2">
//                                   <Calendar className="w-3.5 h-3.5 text-gray-400" />
//                                   <span
//                                     className={`text-sm ${permission.PERMISSION_VALID_TILL && new Date(permission.PERMISSION_VALID_TILL) < new Date() ? "text-red-600 dark:text-red-400" : "text-gray-600 dark:text-gray-400"}`}
//                                   >
//                                     {permission.PERMISSION_VALID_TILL
//                                       ? convertServiceDate(
//                                           permission.PERMISSION_VALID_TILL,
//                                         )
//                                       : "Never"}
//                                   </span>
//                                 </div>
//                               </TableCell>
//                               <TableCell>
//                                 <div className="flex items-center gap-2">
//                                   <Clock className="w-3.5 h-3.5 text-gray-400" />
//                                   <span className="text-sm text-gray-600 dark:text-gray-400">
//                                     {convertServiceDate(permission.ENT_DATE)}
//                                   </span>
//                                 </div>
//                               </TableCell>
//                               <TableCell className="text-right">
//                                 <motion.div
//                                   whileHover={{ scale: 1.1 }}
//                                   whileTap={{ scale: 0.9 }}
//                                 >
//                                   <Button
//                                     size="sm"
//                                     variant="ghost"
//                                     onClick={(e) => {
//                                       e.stopPropagation();
//                                       setPermissionToDelete(permission);
//                                       setShowDeleteConfirmation(true);
//                                     }}
//                                     className="p-2 h-auto opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-50 dark:hover:bg-red-900/20"
//                                   >
//                                     <Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" />
//                                   </Button>
//                                 </motion.div>
//                               </TableCell>
//                             </motion.tr>
//                           ))}
//                         </AnimatePresence>
//                       </TableBody>
//                     </Table>
//                   </div>
//                 )}
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>

//         {showDeleteConfirmation && (
//           <Dialog
//             open={showDeleteConfirmation}
//             onOpenChange={setShowDeleteConfirmation}
//           >
//             <DialogContent className="sm:max-w-md">
//               <DialogHeader>
//                 <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
//                   <AlertCircle className="w-5 h-5" />
//                   Confirm Deletion
//                 </DialogTitle>
//               </DialogHeader>
//               <div className="py-6">
//                 <p className="text-gray-700 dark:text-gray-300">
//                   Are you sure you want to remove permissions for{" "}
//                   <span className="font-semibold text-gray-900 dark:text-white">
//                     {permissionToDelete?.displayName}
//                   </span>
//                   ?
//                 </p>
//                 <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
//                   This action cannot be undone.
//                 </p>
//               </div>
//               <DialogFooter className="gap-2 sm:gap-0">
//                 <Button
//                   variant="outline"
//                   onClick={() => setShowDeleteConfirmation(false)}
//                   className="border-gray-200 dark:border-gray-700"
//                 >
//                   Cancel
//                 </Button>
//                 <Button
//                   variant="destructive"
//                   onClick={handleDelete}
//                   disabled={isDeleting}
//                   className="bg-red-600 hover:bg-red-700 text-white"
//                 >
//                   {isDeleting ? (
//                     <>
//                       <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
//                       Deleting...
//                     </>
//                   ) : (
//                     <>
//                       <Trash2 className="w-4 h-4 mr-2" />
//                       Delete Permission
//                     </>
//                   )}
//                 </Button>
//               </DialogFooter>
//             </DialogContent>
//           </Dialog>
//         )}

//         <DialogFooter className="flex-shrink-0 p-6 pt-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
//           <div className="flex items-center justify-between w-full">
//             <div className="text-xs text-gray-500 dark:text-gray-400">
//               {hasNewPermissions && (
//                 <span className="flex items-center gap-1">
//                   <Clock className="w-3 h-3" />
//                   {permissions.filter((p) => p.isNew).length} pending change
//                   {permissions.filter((p) => p.isNew).length !== 1 ? "s" : ""}
//                 </span>
//               )}
//             </div>
//             <div className="flex gap-3">
//               <Button
//                 onClick={onClose}
//                 variant="outline"
//                 disabled={saving}
//                 className="border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
//               >
//                 Cancel
//               </Button>
//               <motion.div
//                 whileHover={{ scale: 1.02 }}
//                 whileTap={{ scale: 0.98 }}
//               >
//                 <Button
//                   onClick={handleSave}
//                   disabled={saving || !hasNewPermissions}
//                   className={`flex items-center gap-2 ${
//                     hasNewPermissions
//                       ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-500/25"
//                       : "bg-gray-400 dark:bg-gray-600 cursor-not-allowed"
//                   }`}
//                 >
//                   {saving ? (
//                     <>
//                       <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
//                       Saving...
//                     </>
//                   ) : (
//                     <>
//                       <Save className="w-4 h-4" />
//                       Save Changes ({permissions.filter((p) => p.isNew).length})
//                     </>
//                   )}
//                 </Button>
//               </motion.div>
//             </div>
//           </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default UserPermissionsDialog;

// import { callSoapService } from "@/api/callSoapService";
// import { useAuth } from "@/contexts/AuthContext";
// import { useToast } from "@/hooks/useToast";
// import { convertDataModelToStringData } from "@/utils/dataModelConverter";
// import { convertServiceDate } from "@/utils/dateUtils";
// import {
//   Plus,
//   Shield,
//   Trash2,
//   User,
//   X,
//   CheckCircle2,
//   AlertCircle,
//   Users,
//   Calendar,
//   Key,
//   Save,
//   Clock,
//   UserPlus,
//   Lock,
//   ChevronDown,
//   FileText,
//   Info,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Label } from "../ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectGroup,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Badge, Button, Checkbox, Input } from "../ui";
// import {
//   Table,
//   TableBody,
//   TableCaption,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
// import { motion, AnimatePresence } from "framer-motion";

// const UserPermissionsDialog = ({ isOpen, onClose, document }) => {
//   const [users, setUsers] = useState([]);
//   const [permissions, setPermissions] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [loadingUsers, setLoadingUsers] = useState(false);
//   const [selectedUser, setSelectedUser] = useState("");
//   const [selectedPermission, setSelectedPermission] = useState(["R"]);
//   const [validTill, setValidTill] = useState("");
//   const [permissionToDelete, setPermissionToDelete] = useState(null);
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
//   const [error, setError] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");
//   const { userData } = useAuth();
//   const { toast } = useToast();
//   const { openDialog } = useGlobalDialog();

//   const permissionOptions = [
//     {
//       value: "R",
//       label: "Read",
//       color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
//       icon: "👁️",
//     },
//     {
//       value: "W",
//       label: "Write",
//       color:
//         "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
//       icon: "✏️",
//     },
//     {
//       value: "D",
//       label: "Delete",
//       color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
//       icon: "🗑️",
//     },
//   ];

//   useEffect(() => {
//     if (isOpen && document) {
//       fetchUsers();
//       fetchExistingPermissions();
//       setError("");
//       setSuccessMessage("");
//     }
//   }, [isOpen, document]);

//   if (!isOpen || !document) return null;

//   const fetchUsers = async () => {
//     if (!userData?.clientURL) {
//       setError("No client URL available");
//       return;
//     }

//     try {
//       setLoadingUsers(true);
//       setError("");

//       const payload = {
//         DataModelName: "USER_MASTER",
//         WhereCondition: "",
//         Orderby: "USER_NAME ASC",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       let usersData = [];
//       if (Array.isArray(response)) {
//         usersData = response;
//       } else if (response?.data && Array.isArray(response.data)) {
//         usersData = response.data;
//       } else if (response?.result && Array.isArray(response.result)) {
//         usersData = response.result;
//       }

//       if (usersData.length === 0) {
//         setError("No users found");
//       }

//       setUsers(usersData);
//     } catch (error) {
//       console.error("Error fetching users:", error);
//       setError("Failed to load users");
//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   const fetchExistingPermissions = async () => {
//     if (!userData?.clientURL || !document?.REF_SEQ_NO) {
//       setError("Missing required data for fetching permissions");
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");

//       const payload = {
//         DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
//         WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO}`,
//         Orderby: "PERMISSION_USER_NAME ASC",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       let permissionsData = [];
//       if (Array.isArray(response)) {
//         permissionsData = response;
//       } else if (response?.data && Array.isArray(response.data)) {
//         permissionsData = response.data;
//       } else if (response?.result && Array.isArray(response.result)) {
//         permissionsData = response.result;
//       }

//       const mappedPermissions = permissionsData.map((perm, index) => {
//         const user = users.find(
//           (u) => u.USER_NAME === perm.PERMISSION_USER_NAME,
//         );
//         return {
//           id: `existing_${perm.PERMISSION_USER_NAME}_${index}`,
//           PERMISSION_USER_NAME: perm.PERMISSION_USER_NAME,
//           PERMISSION_RIGHTS: perm.PERMISSION_RIGHTS,
//           PERMISSION_VALID_TILL: formatDateForDisplay(
//             perm.PERMISSION_VALID_TILL,
//           ),
//           ENT_DATE: formatDateForDisplay(perm.ENT_DATE),
//           displayName: user?.DISPLAY_NAME || perm.PERMISSION_USER_NAME,
//           isNew: false,
//         };
//       });

//       setPermissions(mappedPermissions);
//     } catch (error) {
//       console.error("Error fetching existing permissions:", error);
//       setError("Failed to load existing permissions");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const formatDateForDisplay = (dateString) => {
//     if (!dateString) return "";
//     try {
//       const date = new Date(dateString);
//       return date.toISOString().split("T")[0];
//     } catch (e) {
//       return dateString;
//     }
//   };

//   const addNewPermission = () => {
//     if (!selectedUser) {
//       setError("Please select a user first");
//       return;
//     }

//     if (selectedPermission.length === 0) {
//       setError("Please select at least one permission");
//       return;
//     }

//     const user = users.find((u) => u.USER_NAME === selectedUser);
//     const permissionsString = selectedPermission.join(",");

//     const newPermission = {
//       id: `new_${Date.now()}`,
//       PERMISSION_USER_NAME: selectedUser,
//       PERMISSION_RIGHTS: permissionsString,
//       PERMISSION_VALID_TILL: validTill,
//       ENT_DATE: new Date().toISOString().split("T")[0],
//       displayName: user?.DISPLAY_NAME || selectedUser,
//       isNew: true,
//     };

//     const existingPermission = permissions.find(
//       (p) => p.PERMISSION_USER_NAME === selectedUser,
//     );
//     if (existingPermission) {
//       setError(
//         "This user already has permissions. Please edit the existing permission instead.",
//       );
//       return;
//     }

//     setPermissions([...permissions, newPermission]);
//     setError("");
//     setSuccessMessage(`Permission added for ${newPermission.displayName}`);
//     setTimeout(() => setSuccessMessage(""), 3000);
//     setSelectedUser("");
//     setSelectedPermission(["R"]);
//     setValidTill("");
//   };

//   const handleDelete = async () => {
//     if (!permissionToDelete || !document?.REF_SEQ_NO || !userData?.userName) {
//       openDialog({
//         title: "Missing required data",
//         description: "Missing required data for deletion",
//         destructive: true,
//       });
//       return;
//     }

//     setIsDeleting(true);
//     try {
//       const deletePayload = {
//         UserName: userData.userName,
//         DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
//         WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO} AND PERMISSION_USER_NAME = '${permissionToDelete.PERMISSION_USER_NAME}'`,
//       };

//       await callSoapService(
//         userData.clientURL,
//         "DataModel_DeleteData",
//         deletePayload,
//       );

//       setPermissions((prev) =>
//         prev.filter((p) => p.id !== permissionToDelete.id),
//       );

//       openDialog({
//         title: "Permission deleted successfully",
//         description: `Permission for ${permissionToDelete.displayName} has been removed`,
//         duration: 2000,
//       });
//     } catch (error) {
//       openDialog({
//         title: "Error deleting permission",
//         description:
//           error instanceof Error
//             ? error.message
//             : "Failed to delete permission",
//         destructive: true,
//       });
//     } finally {
//       setIsDeleting(false);
//       setPermissionToDelete(null);
//       setShowDeleteConfirmation(false);
//     }
//   };

//   const handleSave = async () => {
//     if (!userData?.clientURL || !document?.REF_SEQ_NO || !userData?.userName) {
//       setError("Missing required authentication data");
//       return;
//     }

//     try {
//       setSaving(true);
//       setError("");

//       const validPermissions = permissions.filter(
//         (perm) => perm.PERMISSION_USER_NAME && perm.PERMISSION_RIGHTS,
//       );

//       if (validPermissions.length === 0) {
//         setError("Please add at least one valid permission.");
//         return;
//       }

//       const newPermissions = validPermissions.filter((perm) => perm.isNew);

//       if (newPermissions.length === 0) {
//         setError("No new permissions to save.");
//         return;
//       }

//       for (const permission of newPermissions) {
//         const insertPayload = {
//           REF_SEQ_NO: document.REF_SEQ_NO,
//           PERMISSION_USER_NAME: permission.PERMISSION_USER_NAME,
//           PERMISSION_RIGHTS: permission.PERMISSION_RIGHTS,
//           PERMISSION_VALID_TILL: permission.PERMISSION_VALID_TILL,
//           USER_NAME: userData.userName,
//           ENT_DATE: new Date().toISOString().split("T")[0],
//         };

//         const data = convertDataModelToStringData(
//           "SYNM_DMS_DOC_USER_RIGHTS",
//           insertPayload,
//         );

//         const payload = {
//           UserName: userData.userEmail,
//           DModelData: data,
//         };

//         const response = await callSoapService(
//           userData.clientURL,
//           "DataModel_SaveData",
//           payload,
//         );

//         if (response?.error || (response && response.success === false)) {
//           throw new Error(
//             `Failed to save permission for ${permission.PERMISSION_USER_NAME}: ${response?.error || "Unknown error"}`,
//           );
//         }
//       }

//       setSuccessMessage("Permissions saved successfully!");
//       setTimeout(() => setSuccessMessage(""), 3000);
//       await fetchExistingPermissions();
//     } catch (error) {
//       console.error("Error saving permissions:", error);
//       const errorMessage =
//         error instanceof Error
//           ? error.message
//           : "Failed to save permissions. Please try again.";
//       setError(errorMessage);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const getPermissionBadgeColor = (rights) => {
//     const option = permissionOptions.find((opt) => opt.value === rights);
//     return (
//       option?.color ||
//       "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
//     );
//   };

//   const getPermissionLabel = (rights) => {
//     const option = permissionOptions.find((opt) => opt.value === rights);
//     return option?.label || rights;
//   };

//   const getPermissionIcon = (rights) => {
//     const option = permissionOptions.find((opt) => opt.value === rights);
//     return option?.icon || "🔑";
//   };

//   if (!document) return null;

//   const hasNewPermissions = permissions.some((perm) => perm.isNew);

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       {/* Full width dialog content */}
//       <DialogContent className="max-w-[98vw] w-[calc(98vw-20px)] lg:max-w-[95vw] xl:max-w-[90vw] max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
//         <DialogHeader className="flex-shrink-0 p-6 pb-4 border-b bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
//           <DialogTitle className="flex items-center gap-3">
//             <div className="p-2.5 bg-white dark:bg-gray-800 rounded-xl shadow-md">
//               <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
//             </div>
//             <div className="flex-1">
//               <div className="flex items-center justify-between">
//                 <span className="text-xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
//                   Document Permissions
//                 </span>
//                 <Badge
//                   variant="outline"
//                   className="px-3 py-1 bg-white/50 dark:bg-gray-800/50"
//                 >
//                   <FileText className="w-3.5 h-3.5 mr-1" />
//                   REF: {document.REF_SEQ_NO}
//                 </Badge>
//               </div>
//               <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 flex items-center gap-2">
//                 <span className="font-mono bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-md text-xs">
//                   {document.DOCUMENT_NO}
//                 </span>
//                 <span className="text-gray-400">•</span>
//                 <span className="truncate max-w-2xl font-medium">
//                   {document.DOCUMENT_DESCRIPTION}
//                 </span>
//               </p>
//             </div>
//           </DialogTitle>
//         </DialogHeader>

//         <div className="flex-1 overflow-y-auto space-y-6 p-6 bg-gray-50/50 dark:bg-gray-900/50">
//           <AnimatePresence>
//             {error && (
//               <motion.div
//                 initial={{ opacity: 0, y: -20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -20 }}
//                 className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3 shadow-sm"
//               >
//                 <div className="p-1 bg-red-100 dark:bg-red-900/40 rounded-lg">
//                   <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400" />
//                 </div>
//                 <p className="text-sm text-red-700 dark:text-red-300 flex-1">
//                   {error}
//                 </p>
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   className="p-1 h-auto hover:bg-red-100 dark:hover:bg-red-900/40"
//                   onClick={() => setError("")}
//                 >
//                   <X className="w-4 h-4 text-red-500" />
//                 </Button>
//               </motion.div>
//             )}

//             {successMessage && (
//               <motion.div
//                 initial={{ opacity: 0, y: -20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -20 }}
//                 className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-start gap-3 shadow-sm"
//               >
//                 <div className="p-1 bg-green-100 dark:bg-green-900/40 rounded-lg">
//                   <CheckCircle2 className="w-5 h-5 text-green-500 dark:text-green-400" />
//                 </div>
//                 <p className="text-sm text-green-700 dark:text-green-300 flex-1">
//                   {successMessage}
//                 </p>
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   className="p-1 h-auto hover:bg-green-100 dark:hover:bg-green-900/40"
//                   onClick={() => setSuccessMessage("")}
//                 >
//                   <X className="w-4 h-4 text-green-500" />
//                 </Button>
//               </motion.div>
//             )}
//           </AnimatePresence>

//           {/* Add Permission Card - Full width */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.1 }}
//             className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border dark:border-gray-700 overflow-hidden"
//           >
//             <div className="p-5 border-b dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-800">
//               <div className="flex items-center gap-3">
//                 <div className="p-2.5 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
//                   <UserPlus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//                 </div>
//                 <div>
//                   <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base">
//                     Grant Document Access
//                   </h3>
//                   <p className="text-xs text-gray-500 dark:text-gray-400">
//                     Add users and assign permission levels for this document
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="p-6 space-y-6">
//               <div className="flex w-full gap-6">
//                 {/* User Selection */}
//                 <div className="space-y-2 w-full">
//                   <Label className="text-xs font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
//                     <User className="w-3.5 h-3.5" />
//                     Select User
//                   </Label>
//                   <Select
//                     value={selectedUser}
//                     onValueChange={setSelectedUser}
//                     disabled={loadingUsers}
//                   >
//                     <SelectTrigger className="h-32 p-3 w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500/20 hover:border-blue-500 transition-colors">
//                       <SelectValue placeholder="Choose a user to grant access..." />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectGroup>
//                         {users.map((user) => (
//                           <SelectItem
//                             key={user.USER_NAME}
//                             value={user.USER_NAME}
//                             className="cursor-pointer py-2"
//                           >
//                             <div className="flex items-center gap-3">
//                               <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-medium shadow-sm">
//                                 {user.DISPLAY_NAME?.charAt(0).toUpperCase() ||
//                                   user.USER_NAME?.charAt(0).toUpperCase()}
//                               </div>
//                               <div className="flex flex-col">
//                                 <span className="font-medium">
//                                   {user.DISPLAY_NAME || user.USER_NAME}
//                                 </span>
//                                 <span className="text-xs text-gray-400">
//                                   @{user.USER_NAME}
//                                 </span>
//                               </div>
//                             </div>
//                           </SelectItem>
//                         ))}
//                       </SelectGroup>
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 {/* Permission Level */}
//                 <div className="space-y-2 w-full">
//                   <Label className="text-xs font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
//                     <Lock className="w-3.5 h-3.5" />
//                     Permission Level
//                   </Label>
//                   <div className="flex w-full gap-3 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg border dark:border-gray-700 min-h-[44px] items-center">
//                     {permissionOptions.map((option) => (
//                       <motion.div
//                         key={option.value}
//                         whileHover={{ scale: 1.02 }}
//                         whileTap={{ scale: 0.98 }}
//                         className="flex items-center gap-2"
//                       >
//                         <Checkbox
//                           id={`permission-${option.value}`}
//                           checked={selectedPermission.includes(option.value)}
//                           onCheckedChange={(checked) => {
//                             if (checked) {
//                               setSelectedPermission([
//                                 ...selectedPermission,
//                                 option.value,
//                               ]);
//                             } else {
//                               setSelectedPermission(
//                                 selectedPermission.filter(
//                                   (p) => p !== option.value,
//                                 ),
//                               );
//                             }
//                           }}
//                           className="border-gray-300 dark:border-gray-600 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
//                         />
//                         <Label
//                           htmlFor={`permission-${option.value}`}
//                           className="cursor-pointer"
//                         >
//                           <Badge
//                             className={`${option.color} px-3 py-1.5 text-xs font-medium rounded-full border-0`}
//                           >
//                             <span className="mr-1.5">{option.icon}</span>
//                             {option.label}
//                           </Badge>
//                         </Label>
//                       </motion.div>
//                     ))}
//                   </div>
//                 </div>

//                 {/* Valid Until */}
//                 <div className="space-y-2 w-full">
//                   <Label className="text-xs font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
//                     <Calendar className="w-3.5 h-3.5" />
//                     Valid Until (Optional)
//                   </Label>
//                   <div className="relative">
//                     <Input
//                       type="date"
//                       min={new Date().toISOString().split("T")[0]}
//                       value={validTill}
//                       onChange={(e) => setValidTill(e.target.value)}
//                       className="h-11 bg-white dark:bg-gray-800 pl-10 pr-4 border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500/20 hover:border-blue-500 transition-colors"
//                     />
//                     <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
//                   </div>
//                   <p className="text-xs text-gray-400 mt-1">
//                     Leave empty for permanent access
//                   </p>
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                 {/* Add Button */}
//                 <div className="flex items-end justify-end">
//                   <motion.div
//                     whileHover={{ scale: 1.02 }}
//                     whileTap={{ scale: 0.98 }}
//                     className="w-full lg:w-auto"
//                   >
//                     <Button
//                       onClick={addNewPermission}
//                       className="w-full lg:w-auto h-11 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/30 font-medium"
//                       disabled={loadingUsers || !selectedUser}
//                     >
//                       <Plus className="w-4 h-4 mr-2" />
//                       Grant Access
//                     </Button>
//                   </motion.div>
//                 </div>
//               </div>
//             </div>
//           </motion.div>

//           {/* Current Permissions Table - Full width */}
//           <AnimatePresence mode="wait">
//             {(loading || loadingUsers) && (
//               <motion.div
//                 key="loading"
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//                 className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg border dark:border-gray-700"
//               >
//                 <div className="relative">
//                   <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 dark:border-gray-700 border-t-blue-600"></div>
//                   <div className="absolute inset-0 flex items-center justify-center">
//                     <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400 animate-pulse" />
//                   </div>
//                 </div>
//                 <span className="mt-4 text-sm font-medium text-gray-600 dark:text-gray-400">
//                   {loadingUsers ? "Loading users..." : "Loading permissions..."}
//                 </span>
//               </motion.div>
//             )}

//             {!loading && !loadingUsers && (
//               <motion.div
//                 key="content"
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//                 className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border dark:border-gray-700 overflow-hidden"
//               >
//                 <div className="p-5 border-b dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                       <div className="p-2.5 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
//                         <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
//                       </div>
//                       <div>
//                         <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base">
//                           Current Permissions
//                         </h3>
//                         <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
//                           <span className="font-medium text-purple-600 dark:text-purple-400">
//                             {permissions.length}
//                           </span>
//                           user{permissions.length !== 1 ? "s" : ""} have access
//                           to this document
//                         </p>
//                       </div>
//                     </div>
//                     {hasNewPermissions && (
//                       <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 px-3 py-1.5 rounded-full border-0 font-medium">
//                         <Clock className="w-3.5 h-3.5 mr-1.5" />
//                         {permissions.filter((p) => p.isNew).length} unsaved
//                         change
//                         {permissions.filter((p) => p.isNew).length !== 1
//                           ? "s"
//                           : ""}
//                       </Badge>
//                     )}
//                   </div>
//                 </div>

//                 {permissions.length === 0 ? (
//                   <div className="text-center py-16 px-4">
//                     <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center">
//                       <Shield className="w-12 h-12 text-gray-400 dark:text-gray-500" />
//                     </div>
//                     <p className="text-gray-900 dark:text-gray-100 font-semibold text-lg mb-2">
//                       No permissions set
//                     </p>
//                     <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
//                       This document currently has no user permissions. Grant
//                       access using the form above.
//                     </p>
//                   </div>
//                 ) : (
//                   <div className="overflow-x-auto">
//                     <Table>
//                       <TableHeader className="bg-gray-50 dark:bg-gray-700/50">
//                         <TableRow className="hover:bg-transparent">
//                           <TableHead className="w-[25%] text-xs font-semibold uppercase tracking-wider py-4">
//                             User
//                           </TableHead>
//                           <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
//                             Permissions
//                           </TableHead>
//                           <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
//                             Valid Until
//                           </TableHead>
//                           <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
//                             Granted On
//                           </TableHead>
//                           <TableHead className="w-[15%] text-xs font-semibold uppercase tracking-wider text-right">
//                             Actions
//                           </TableHead>
//                         </TableRow>
//                       </TableHeader>
//                       <TableBody>
//                         <AnimatePresence>
//                           {permissions.map((permission, index) => (
//                             <motion.tr
//                               key={permission.id}
//                               initial={{ opacity: 0, y: 20 }}
//                               animate={{ opacity: 1, y: 0 }}
//                               exit={{ opacity: 0, x: -20 }}
//                               transition={{ delay: index * 0.05 }}
//                               className="group border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200"
//                             >
//                               <TableCell className="py-4">
//                                 <div className="flex items-center gap-3">
//                                   <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-300 font-medium text-sm shadow-sm">
//                                     {permission.displayName
//                                       ?.charAt(0)
//                                       .toUpperCase()}
//                                   </div>
//                                   <div>
//                                     <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
//                                       {permission.displayName}
//                                     </p>
//                                     <p className="text-xs text-gray-500 dark:text-gray-400">
//                                       @{permission.PERMISSION_USER_NAME}
//                                     </p>
//                                   </div>
//                                   {permission.isNew && (
//                                     <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 text-xs px-2 py-0.5 rounded-full border-0">
//                                       New
//                                     </Badge>
//                                   )}
//                                 </div>
//                               </TableCell>
//                               <TableCell>
//                                 <div className="flex gap-1.5 flex-wrap">
//                                   {permission.PERMISSION_RIGHTS.split(",").map(
//                                     (right) => (
//                                       <Badge
//                                         key={right}
//                                         className={`${getPermissionBadgeColor(right)} px-3 py-1.5 text-xs font-medium rounded-full border-0 shadow-sm`}
//                                       >
//                                         <span className="mr-1.5">
//                                           {getPermissionIcon(right)}
//                                         </span>
//                                         {getPermissionLabel(right)}
//                                       </Badge>
//                                     ),
//                                   )}
//                                 </div>
//                               </TableCell>
//                               <TableCell>
//                                 <div className="flex items-center gap-2">
//                                   <Calendar className="w-3.5 h-3.5 text-gray-400" />
//                                   <span
//                                     className={`text-sm ${
//                                       permission.PERMISSION_VALID_TILL &&
//                                       new Date(
//                                         permission.PERMISSION_VALID_TILL,
//                                       ) < new Date()
//                                         ? "text-red-600 dark:text-red-400 font-medium"
//                                         : "text-gray-600 dark:text-gray-400"
//                                     }`}
//                                   >
//                                     {permission.PERMISSION_VALID_TILL ? (
//                                       convertServiceDate(
//                                         permission.PERMISSION_VALID_TILL,
//                                       )
//                                     ) : (
//                                       <span className="text-gray-400 italic">
//                                         Never expires
//                                       </span>
//                                     )}
//                                   </span>
//                                 </div>
//                               </TableCell>
//                               <TableCell>
//                                 <div className="flex items-center gap-2">
//                                   <Clock className="w-3.5 h-3.5 text-gray-400" />
//                                   <span className="text-sm text-gray-600 dark:text-gray-400">
//                                     {convertServiceDate(permission.ENT_DATE)}
//                                   </span>
//                                 </div>
//                               </TableCell>
//                               <TableCell className="text-right">
//                                 <motion.div
//                                   whileHover={{ scale: 1.1 }}
//                                   whileTap={{ scale: 0.9 }}
//                                 >
//                                   <Button
//                                     size="sm"
//                                     variant="ghost"
//                                     onClick={(e) => {
//                                       e.stopPropagation();
//                                       setPermissionToDelete(permission);
//                                       setShowDeleteConfirmation(true);
//                                     }}
//                                     className="p-2 h-auto opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
//                                   >
//                                     <Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" />
//                                   </Button>
//                                 </motion.div>
//                               </TableCell>
//                             </motion.tr>
//                           ))}
//                         </AnimatePresence>
//                       </TableBody>
//                     </Table>
//                   </div>
//                 )}
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>

//         {/* Delete Confirmation Dialog */}
//         {showDeleteConfirmation && (
//           <Dialog
//             open={showDeleteConfirmation}
//             onOpenChange={setShowDeleteConfirmation}
//           >
//             <DialogContent className="sm:max-w-md">
//               <DialogHeader>
//                 <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400 text-lg">
//                   <div className="p-1.5 bg-red-100 dark:bg-red-900/40 rounded-lg">
//                     <AlertCircle className="w-5 h-5" />
//                   </div>
//                   Confirm Deletion
//                 </DialogTitle>
//               </DialogHeader>
//               <div className="py-6">
//                 <p className="text-gray-700 dark:text-gray-300">
//                   Are you sure you want to remove permissions for{" "}
//                   <span className="font-semibold text-gray-900 dark:text-white">
//                     {permissionToDelete?.displayName}
//                   </span>
//                   ?
//                 </p>
//                 <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border dark:border-gray-700">
//                   <p className="text-xs text-gray-500 dark:text-gray-400 flex items-start gap-2">
//                     <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
//                     This will immediately revoke document access. The user will
//                     need to be granted permissions again to regain access.
//                   </p>
//                 </div>
//               </div>
//               <DialogFooter className="gap-3 sm:gap-0">
//                 <Button
//                   variant="outline"
//                   onClick={() => setShowDeleteConfirmation(false)}
//                   className="border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
//                 >
//                   Cancel
//                 </Button>
//                 <Button
//                   variant="destructive"
//                   onClick={handleDelete}
//                   disabled={isDeleting}
//                   className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-lg shadow-red-500/30"
//                 >
//                   {isDeleting ? (
//                     <>
//                       <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
//                       Deleting...
//                     </>
//                   ) : (
//                     <>
//                       <Trash2 className="w-4 h-4 mr-2" />
//                       Remove Access
//                     </>
//                   )}
//                 </Button>
//               </DialogFooter>
//             </DialogContent>
//           </Dialog>
//         )}

//         {/* Footer with Save Button */}
//         <DialogFooter className="flex-shrink-0 p-6 pt-4 border-t dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-800/50">
//           <div className="flex items-center justify-between w-full">
//             <div className="flex items-center gap-4">
//               {hasNewPermissions && (
//                 <motion.div
//                   initial={{ opacity: 0, x: -20 }}
//                   animate={{ opacity: 1, x: 0 }}
//                   className="flex items-center gap-2"
//                 >
//                   <div className="p-1.5 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
//                     <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
//                   </div>
//                   <span className="text-sm text-gray-600 dark:text-gray-400">
//                     <span className="font-semibold text-yellow-600 dark:text-yellow-400">
//                       {permissions.filter((p) => p.isNew).length}
//                     </span>{" "}
//                     pending change
//                     {permissions.filter((p) => p.isNew).length !== 1 ? "s" : ""}
//                   </span>
//                 </motion.div>
//               )}
//             </div>
//             <div className="flex gap-3">
//               <Button
//                 onClick={onClose}
//                 variant="outline"
//                 disabled={saving}
//                 className="px-6 h-11 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
//               >
//                 Cancel
//               </Button>
//               <motion.div
//                 whileHover={{ scale: 1.02 }}
//                 whileTap={{ scale: 0.98 }}
//               >
//                 <Button
//                   onClick={handleSave}
//                   disabled={saving || !hasNewPermissions}
//                   className={`px-8 h-11 flex items-center gap-2 font-medium ${
//                     hasNewPermissions
//                       ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-500/30"
//                       : "bg-gray-400 dark:bg-gray-600 cursor-not-allowed"
//                   }`}
//                 >
//                   {saving ? (
//                     <>
//                       <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
//                       Saving...
//                     </>
//                   ) : (
//                     <>
//                       <Save className="w-4 h-4" />
//                       Save Changes
//                       {hasNewPermissions && (
//                         <span className="ml-1.5 px-1.5 py-0.5 bg-white/20 rounded-full text-xs">
//                           {permissions.filter((p) => p.isNew).length}
//                         </span>
//                       )}
//                     </>
//                   )}
//                 </Button>
//               </motion.div>
//             </div>
//           </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default UserPermissionsDialog;

import { callSoapService } from "@/api/callSoapService";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/useToast";
import { convertDataModelToStringData } from "@/utils/dataModelConverter";
import { convertServiceDate } from "@/utils/dateUtils";
import {
  Plus,
  Shield,
  Trash2,
  User,
  X,
  CheckCircle2,
  AlertCircle,
  Users,
  Calendar,
  Key,
  Save,
  Clock,
  UserPlus,
  Lock,
  ChevronDown,
  FileText,
  Info,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "../ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Badge, Button, Checkbox, Input } from "../ui";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import { motion, AnimatePresence } from "framer-motion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

const UserPermissionsDialog = ({ isOpen, onClose, document }) => {
  const [users, setUsers] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedPermission, setSelectedPermission] = useState(["R"]);
  const [validTill, setValidTill] = useState("");
  const [permissionToDelete, setPermissionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [popoverOpen, setPopoverOpen] = useState(false);
  const { userData } = useAuth();
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();

  const permissionOptions = [
    {
      value: "R",
      label: "Read",
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      icon: "👁️",
    },
    {
      value: "W",
      label: "Write",
      color:
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      icon: "✏️",
    },
    {
      value: "D",
      label: "Delete",
      color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
      icon: "🗑️",
    },
  ];

  useEffect(() => {
    if (isOpen && document) {
      fetchUsers();
      fetchExistingPermissions();
      setError("");
      setSuccessMessage("");
    }
  }, [isOpen, document]);

  if (!isOpen || !document) return null;

  const fetchUsers = async () => {
    if (!userData?.clientURL) {
      setError("No client URL available");
      return;
    }

    try {
      setLoadingUsers(true);
      setError("");

      const payload = {
        DataModelName: "USER_MASTER",
        WhereCondition: "",
        Orderby: "USER_NAME ASC",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      let usersData = [];
      if (Array.isArray(response)) {
        usersData = response;
      } else if (response?.data && Array.isArray(response.data)) {
        usersData = response.data;
      } else if (response?.result && Array.isArray(response.result)) {
        usersData = response.result;
      }

      // Filter out users who already have permissions
      const usersWithPermissions = permissions.map(
        (p) => p.PERMISSION_USER_NAME,
      );
      const filteredUsers = usersData.filter(
        (user) => !usersWithPermissions.includes(user.USER_NAME),
      );

      if (filteredUsers.length === 0) {
        setError("No users found");
      }

      setUsers(filteredUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      setError("Failed to load users");
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchExistingPermissions = async () => {
    if (!userData?.clientURL || !document?.REF_SEQ_NO) {
      setError("Missing required data for fetching permissions");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = {
        DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
        WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO}`,
        Orderby: "PERMISSION_USER_NAME ASC",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      let permissionsData = [];
      if (Array.isArray(response)) {
        permissionsData = response;
      } else if (response?.data && Array.isArray(response.data)) {
        permissionsData = response.data;
      } else if (response?.result && Array.isArray(response.result)) {
        permissionsData = response.result;
      }

      const mappedPermissions = permissionsData.map((perm, index) => {
        const user = users.find(
          (u) => u.USER_NAME === perm.PERMISSION_USER_NAME,
        );
        return {
          id: `existing_${perm.PERMISSION_USER_NAME}_${index}`,
          PERMISSION_USER_NAME: perm.PERMISSION_USER_NAME,
          PERMISSION_RIGHTS: perm.PERMISSION_RIGHTS,
          PERMISSION_VALID_TILL: formatDateForDisplay(
            perm.PERMISSION_VALID_TILL,
          ),
          ENT_DATE: formatDateForDisplay(perm.ENT_DATE),
          displayName: user?.DISPLAY_NAME || perm.PERMISSION_USER_NAME,
          isNew: false,
        };
      });

      setPermissions(mappedPermissions);
    } catch (error) {
      console.error("Error fetching existing permissions:", error);
      setError("Failed to load existing permissions");
    } finally {
      setLoading(false);
    }
  };

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toISOString().split("T")[0];
    } catch (e) {
      return dateString;
    }
  };

  const toggleUser = (userName) => {
    setSelectedUsers((current) =>
      current.includes(userName)
        ? current.filter((u) => u !== userName)
        : [...current, userName],
    );
  };

  const removeUser = (userName) => {
    setSelectedUsers((current) => current.filter((u) => u !== userName));
  };

  const clearSelection = () => {
    setSelectedUsers([]);
    setSearchQuery("");
  };

  const addMultiplePermissions = () => {
    if (selectedUsers.length === 0) {
      setError("Please select at least one user");
      return;
    }

    if (selectedPermission.length === 0) {
      setError("Please select at least one permission");
      return;
    }

    const permissionsString = selectedPermission.join(",");
    const newPermissions = [];

    selectedUsers.forEach((userName) => {
      const user = users.find((u) => u.USER_NAME === userName);

      // Check if user already has permission
      const existingPermission = permissions.find(
        (p) => p.PERMISSION_USER_NAME === userName,
      );

      if (!existingPermission) {
        newPermissions.push({
          id: `new_${Date.now()}_${userName}`,
          PERMISSION_USER_NAME: userName,
          PERMISSION_RIGHTS: permissionsString,
          PERMISSION_VALID_TILL: validTill,
          ENT_DATE: new Date().toISOString().split("T")[0],
          displayName: user?.DISPLAY_NAME || userName,
          isNew: true,
        });
      }
    });

    if (newPermissions.length === 0) {
      setError("All selected users already have permissions");
      return;
    }

    setPermissions([...permissions, ...newPermissions]);

    // Remove selected users from available users list
    setUsers(users.filter((user) => !selectedUsers.includes(user.USER_NAME)));

    setError("");
    setSuccessMessage(
      `Permissions added for ${newPermissions.length} user${newPermissions.length !== 1 ? "s" : ""}`,
    );
    setTimeout(() => setSuccessMessage(""), 3000);

    clearSelection();
    setSelectedPermission(["R"]);
    setValidTill("");
    setPopoverOpen(false);
  };

  const handleDelete = async () => {
    if (!permissionToDelete || !document?.REF_SEQ_NO || !userData?.userName) {
      openDialog({
        title: "Missing required data",
        description: "Missing required data for deletion",
        destructive: true,
      });
      return;
    }

    setIsDeleting(true);
    try {
      const deletePayload = {
        UserName: userData.userName,
        DataModelName: "SYNM_DMS_DOC_USER_RIGHTS",
        WhereCondition: `REF_SEQ_NO = ${document.REF_SEQ_NO} AND PERMISSION_USER_NAME = '${permissionToDelete.PERMISSION_USER_NAME}'`,
      };

      await callSoapService(
        userData.clientURL,
        "DataModel_DeleteData",
        deletePayload,
      );

      setPermissions((prev) =>
        prev.filter((p) => p.id !== permissionToDelete.id),
      );

      // Add the user back to available users list
      const userToAddBack = users.find(
        (u) => u.USER_NAME === permissionToDelete.PERMISSION_USER_NAME,
      );

      if (userToAddBack) {
        setUsers((prev) =>
          [...prev, userToAddBack].sort((a, b) =>
            a.USER_NAME.localeCompare(b.USER_NAME),
          ),
        );
      }

      openDialog({
        title: "Permission deleted successfully",
        description: `Permission for ${permissionToDelete.displayName} has been removed`,
        duration: 2000,
      });
    } catch (error) {
      openDialog({
        title: "Error deleting permission",
        description:
          error instanceof Error
            ? error.message
            : "Failed to delete permission",
        destructive: true,
      });
    } finally {
      setIsDeleting(false);
      setPermissionToDelete(null);
      setShowDeleteConfirmation(false);
    }
  };

  const handleSave = async () => {
    if (!userData?.clientURL || !document?.REF_SEQ_NO || !userData?.userName) {
      setError("Missing required authentication data");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const validPermissions = permissions.filter(
        (perm) => perm.PERMISSION_USER_NAME && perm.PERMISSION_RIGHTS,
      );

      if (validPermissions.length === 0) {
        setError("Please add at least one valid permission.");
        return;
      }

      const newPermissions = validPermissions.filter((perm) => perm.isNew);

      if (newPermissions.length === 0) {
        setError("No new permissions to save.");
        return;
      }

      for (const permission of newPermissions) {
        const insertPayload = {
          REF_SEQ_NO: document.REF_SEQ_NO,
          PERMISSION_USER_NAME: permission.PERMISSION_USER_NAME,
          PERMISSION_RIGHTS: permission.PERMISSION_RIGHTS,
          PERMISSION_VALID_TILL: permission.PERMISSION_VALID_TILL,
          USER_NAME: userData.userName,
          ENT_DATE: new Date().toISOString().split("T")[0],
        };

        const data = convertDataModelToStringData(
          "SYNM_DMS_DOC_USER_RIGHTS",
          insertPayload,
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

        if (response?.error || (response && response.success === false)) {
          throw new Error(
            `Failed to save permission for ${permission.PERMISSION_USER_NAME}: ${response?.error || "Unknown error"}`,
          );
        }
      }

      setSuccessMessage("Permissions saved successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);

      // Mark all new permissions as not new
      setPermissions((prev) =>
        prev.map((perm) => ({
          ...perm,
          isNew: false,
        })),
      );

      await fetchExistingPermissions();
    } catch (error) {
      console.error("Error saving permissions:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to save permissions. Please try again.";
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const getPermissionBadgeColor = (rights) => {
    const option = permissionOptions.find((opt) => opt.value === rights);
    return (
      option?.color ||
      "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    );
  };

  const getPermissionLabel = (rights) => {
    const option = permissionOptions.find((opt) => opt.value === rights);
    return option?.label || rights;
  };

  const getPermissionIcon = (rights) => {
    const option = permissionOptions.find((opt) => opt.value === rights);
    return option?.icon || "🔑";
  };

  if (!document) return null;

  const hasNewPermissions = permissions.some((perm) => perm.isNew);

  const filteredUsers = users.filter(
    (user) =>
      user.USER_NAME?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.DISPLAY_NAME?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[98vw] w-[calc(98vw-20px)] lg:max-w-[95vw] xl:max-w-[90vw] max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
        <DialogHeader className="flex-shrink-0 p-6 pb-4 border-b bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
          <DialogTitle className="flex items-center gap-3">
            <div className="p-2.5 bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Document Permissions
                </span>
                <Badge
                  variant="outline"
                  className="px-3 py-1 bg-white/50 dark:bg-gray-800/50"
                >
                  <FileText className="w-3.5 h-3.5 mr-1" />
                  REF: {document.REF_SEQ_NO}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 flex items-center gap-2">
                <span className="font-mono bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-md text-xs">
                  {document.DOCUMENT_NO}
                </span>
                <span className="text-gray-400">•</span>
                <span className="truncate max-w-2xl font-medium">
                  {document.DOCUMENT_DESCRIPTION}
                </span>
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-2 p-6 bg-gray-50/50 dark:bg-gray-900/50">
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3 shadow-sm"
              >
                <div className="p-1 bg-red-100 dark:bg-red-900/40 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400" />
                </div>
                <p className="text-sm text-red-700 dark:text-red-300 flex-1">
                  {error}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-auto hover:bg-red-100 dark:hover:bg-red-900/40"
                  onClick={() => setError("")}
                >
                  <X className="w-4 h-4 text-red-500" />
                </Button>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-start gap-3 shadow-sm"
              >
                <div className="p-1 bg-green-100 dark:bg-green-900/40 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-green-500 dark:text-green-400" />
                </div>
                <p className="text-sm text-green-700 dark:text-green-300 flex-1">
                  {successMessage}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-auto hover:bg-green-100 dark:hover:bg-green-900/40"
                  onClick={() => setSuccessMessage("")}
                >
                  <X className="w-4 h-4 text-green-500" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Add Permission Card - Full width */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border dark:border-gray-700 overflow-hidden"
          >
            <div className="p-5 flex items-center justify-between border-b dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                  <UserPlus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base">
                    Grant Document Access
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Select users and assign permission levels for this document
                  </p>
                </div>
              </div>

              <motion.div
                className="flex items-end justify-end"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  onClick={addMultiplePermissions}
                  className="h-11 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/30 font-medium"
                  disabled={loadingUsers || selectedUsers.length === 0}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Grant Access ({selectedUsers.length})
                </Button>
              </motion.div>
            </div>

            <div className="p-6 space-y-3">
              <div className="flex gap-4 w-full">
                {/* User Selection - Popover with Search and Multiple Select */}
                <div className="space-y-2 w-full">
                  <Label className="text-xs font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <User className="w-3.5 h-3.5" />
                    Select Users
                  </Label>
                  <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={popoverOpen}
                        className="h-13 min-h-11 w-full justify-between bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors"
                        disabled={loadingUsers || users.length === 0}
                      >
                        <div className="flex flex-wrap items-center gap-1.5 max-w-[90%]">
                          {selectedUsers.length > 0 ? (
                            selectedUsers.map((userName) => {
                              const user = users.find(
                                (u) => u.USER_NAME === userName,
                              );
                              return (
                                <Badge
                                  key={userName}
                                  variant="secondary"
                                  className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full text-xs font-normal"
                                >
                                  {user?.DISPLAY_NAME || userName}
                                  <button
                                    className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                    }}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      removeUser(userName);
                                    }}
                                  >
                                    <X className="h-3 w-3 hover:text-red-500" />
                                  </button>
                                </Badge>
                              );
                            })
                          ) : (
                            <span className="text-gray-500 dark:text-gray-400">
                              {loadingUsers
                                ? "Loading users..."
                                : "Choose users to grant access..."}
                            </span>
                          )}
                        </div>
                        <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[var(--radix-popover-trigger-width)] p-0"
                      align="start"
                    >
                      <Command>
                        <CommandInput
                          placeholder="Search users..."
                          value={searchQuery}
                          onValueChange={setSearchQuery}
                          className="h-11"
                        />
                        {selectedUsers.length > 0 && (
                          <div className="p-2 border-b dark:border-gray-700">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">
                                {selectedUsers.length} selected
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={clearSelection}
                                className="h-7 px-2 text-xs hover:text-red-500"
                              >
                                Clear all
                              </Button>
                            </div>
                          </div>
                        )}
                        <CommandEmpty>
                          <div className="py-6 text-center">
                            <User className="mx-auto h-8 w-8 text-gray-400" />
                            <p className="mt-2 text-sm text-gray-500">
                              No users found
                            </p>
                          </div>
                        </CommandEmpty>
                        <CommandGroup className="max-h-64 overflow-y-auto">
                          <ScrollArea className="h-64">
                            {filteredUsers.map((user) => (
                              <CommandItem
                                key={user.USER_NAME}
                                value={user.USER_NAME}
                                onSelect={() => toggleUser(user.USER_NAME)}
                                className="cursor-pointer"
                              >
                                <div className="flex items-center gap-3 w-full">
                                  <Checkbox
                                    checked={selectedUsers.includes(
                                      user.USER_NAME,
                                    )}
                                    className="border-gray-300 dark:border-gray-600"
                                  />
                                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-medium shadow-sm">
                                    {user.DISPLAY_NAME?.charAt(
                                      0,
                                    ).toUpperCase() ||
                                      user.USER_NAME?.charAt(0).toUpperCase()}
                                  </div>
                                  <div className="flex flex-col flex-1">
                                    <span className="font-medium text-sm">
                                      {user.DISPLAY_NAME || user.USER_NAME}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      @{user.USER_NAME}
                                    </span>
                                  </div>
                                </div>
                              </CommandItem>
                            ))}
                          </ScrollArea>
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {users.length === 0 && !loadingUsers && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                      All users already have permissions
                    </p>
                  )}
                </div>

                {/* Permission Level */}
                <div className="space-y-2 w-full">
                  <Label className="text-xs font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Lock className="w-3.5 h-3.5" />
                    Permission Level
                  </Label>
                  <div className="flex  gap-3 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg border dark:border-gray-700 min-h-[44px] items-center">
                    {permissionOptions.map((option) => (
                      <motion.div
                        key={option.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center gap-2"
                      >
                        <Checkbox
                          id={`permission-${option.value}`}
                          checked={selectedPermission.includes(option.value)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedPermission([
                                ...selectedPermission,
                                option.value,
                              ]);
                            } else {
                              setSelectedPermission(
                                selectedPermission.filter(
                                  (p) => p !== option.value,
                                ),
                              );
                            }
                          }}
                          className="border-gray-300 dark:border-gray-600 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                        />
                        <Label
                          htmlFor={`permission-${option.value}`}
                          className="cursor-pointer"
                        >
                          <Badge
                            className={`${option.color} px-3 py-1.5 text-xs font-medium rounded-full border-0`}
                          >
                            <span className="mr-1.5">{option.icon}</span>
                            {option.label}
                          </Badge>
                        </Label>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Valid Until */}
                <div className="space-y-2 w-full">
                  <Label className="text-xs font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Calendar className="w-3.5 h-3.5" />
                    Valid Until (Optional)
                  </Label>
                  <div className="relative">
                    <Input
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      value={validTill}
                      onChange={(e) => setValidTill(e.target.value)}
                      className="h-13 bg-white dark:bg-gray-800 pl-10 pr-4 border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500/20 hover:border-blue-500 transition-colors"
                    />
                    {/* <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" /> */}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Leave empty for permanent access
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Current Permissions Table - Full width */}
          <AnimatePresence mode="wait">
            {(loading || loadingUsers) && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg border dark:border-gray-700"
              >
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 dark:border-gray-700 border-t-blue-600"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400 animate-pulse" />
                  </div>
                </div>
                <span className="mt-4 text-sm font-medium text-gray-600 dark:text-gray-400">
                  {loadingUsers ? "Loading users..." : "Loading permissions..."}
                </span>
              </motion.div>
            )}

            {!loading && !loadingUsers && (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border dark:border-gray-700 overflow-hidden"
              >
                <div className="p-5 border-b dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
                        <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base">
                          Current Permissions
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <span className="font-medium text-purple-600 dark:text-purple-400">
                            {permissions.length}
                          </span>
                          user{permissions.length !== 1 ? "s" : ""} have access
                          to this document
                        </p>
                      </div>
                    </div>
                    {hasNewPermissions && (
                      <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 px-3 py-1.5 rounded-full border-0 font-medium">
                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                        {permissions.filter((p) => p.isNew).length} unsaved
                        change
                        {permissions.filter((p) => p.isNew).length !== 1
                          ? "s"
                          : ""}
                      </Badge>
                    )}
                  </div>
                </div>

                {permissions.length === 0 ? (
                  <div className="text-center py-16 px-4">
                    <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center">
                      <Shield className="w-12 h-12 text-gray-400 dark:text-gray-500" />
                    </div>
                    <p className="text-gray-900 dark:text-gray-100 font-semibold text-lg mb-2">
                      No permissions set
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                      This document currently has no user permissions. Grant
                      access using the form above.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-gray-50 dark:bg-gray-700/50">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="w-[25%] text-xs font-semibold uppercase tracking-wider py-4">
                            User
                          </TableHead>
                          <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
                            Permissions
                          </TableHead>
                          <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
                            Valid Until
                          </TableHead>
                          <TableHead className="w-[20%] text-xs font-semibold uppercase tracking-wider">
                            Granted On
                          </TableHead>
                          <TableHead className="w-[15%] text-xs font-semibold uppercase tracking-wider text-right">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <AnimatePresence>
                          {permissions.map((permission, index) => (
                            <motion.tr
                              key={permission.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              transition={{ delay: index * 0.05 }}
                              className="group border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200"
                            >
                              <TableCell className="py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-300 font-medium text-sm shadow-sm">
                                    {permission.displayName
                                      ?.charAt(0)
                                      .toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                      {permission.displayName}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                      @{permission.PERMISSION_USER_NAME}
                                    </p>
                                  </div>
                                  {permission.isNew && (
                                    <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 text-xs px-2 py-0.5 rounded-full border-0">
                                      New
                                    </Badge>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-1.5 flex-wrap">
                                  {permission.PERMISSION_RIGHTS.split(",").map(
                                    (right) => (
                                      <Badge
                                        key={right}
                                        className={`${getPermissionBadgeColor(right)} px-3 py-1.5 text-xs font-medium rounded-full border-0 shadow-sm`}
                                      >
                                        <span className="mr-1.5">
                                          {getPermissionIcon(right)}
                                        </span>
                                        {getPermissionLabel(right)}
                                      </Badge>
                                    ),
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                  <span
                                    className={`text-sm ${
                                      permission.PERMISSION_VALID_TILL &&
                                      new Date(
                                        permission.PERMISSION_VALID_TILL,
                                      ) < new Date()
                                        ? "text-red-600 dark:text-red-400 font-medium"
                                        : "text-gray-600 dark:text-gray-400"
                                    }`}
                                  >
                                    {permission.PERMISSION_VALID_TILL ? (
                                      convertServiceDate(
                                        permission.PERMISSION_VALID_TILL,
                                      )
                                    ) : (
                                      <span className="text-gray-400 italic">
                                        Never expires
                                      </span>
                                    )}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    {convertServiceDate(permission.ENT_DATE)}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <motion.div
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                >
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setPermissionToDelete(permission);
                                      setShowDeleteConfirmation(true);
                                    }}
                                    className="p-2 h-auto opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                                  >
                                    <Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" />
                                  </Button>
                                </motion.div>
                              </TableCell>
                            </motion.tr>
                          ))}
                        </AnimatePresence>
                      </TableBody>
                    </Table>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={showDeleteConfirmation}
          onOpenChange={setShowDeleteConfirmation}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400 text-lg">
                <div className="p-1.5 bg-red-100 dark:bg-red-900/40 rounded-lg">
                  <AlertCircle className="w-5 h-5" />
                </div>
                Confirm Deletion
              </DialogTitle>
            </DialogHeader>
            <div className="py-6">
              <p className="text-gray-700 dark:text-gray-300">
                Are you sure you want to remove permissions for{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {permissionToDelete?.displayName}
                </span>
                ?
              </p>
              <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-start gap-2">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  This will immediately revoke document access. The user will
                  need to be granted permissions again to regain access.
                </p>
              </div>
            </div>
            <DialogFooter className="gap-3 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirmation(false)}
                className="border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-lg shadow-red-500/30"
              >
                {isDeleting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remove Access
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Footer with Save Button */}
        <DialogFooter className="flex-shrink-0 p-6 pt-4 border-t dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-800/50">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4">
              {hasNewPermissions && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2"
                >
                  <div className="p-1.5 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                    <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-semibold text-yellow-600 dark:text-yellow-400">
                      {permissions.filter((p) => p.isNew).length}
                    </span>{" "}
                    pending change
                    {permissions.filter((p) => p.isNew).length !== 1 ? "s" : ""}
                  </span>
                </motion.div>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                onClick={onClose}
                variant="outline"
                disabled={saving}
                className="px-6 h-11 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Cancel
              </Button>
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  onClick={handleSave}
                  disabled={saving || !hasNewPermissions}
                  className={`px-8 h-11 flex items-center gap-2 font-medium ${
                    hasNewPermissions
                      ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-500/30"
                      : "bg-gray-400 dark:bg-gray-600 cursor-not-allowed"
                  }`}
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Changes
                      {hasNewPermissions && (
                        <span className="ml-1.5 px-1.5 py-0.5 bg-white/20 rounded-full text-xs">
                          {permissions.filter((p) => p.isNew).length}
                        </span>
                      )}
                    </>
                  )}
                </Button>
              </motion.div>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UserPermissionsDialog;
