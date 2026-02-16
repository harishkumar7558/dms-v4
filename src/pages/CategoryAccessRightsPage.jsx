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
// import { useAuth } from "@/contexts/AuthContext";
// import { useToast } from "@/hooks/use-toast";
// import { cn } from "@/lib/utils";
// import { convertDataModelToStringData } from "@/utils/dataModelConverter";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@radix-ui/react-popover";
// import {
//   Check,
//   CheckSquare,
//   ChevronsUpDown,
//   Search,
//   Trash2,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import { callSoapService } from "../api/callSoapService";
// import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

// export const CategoryAccessRightsPage = () => {
//   const [roleDetails, setRoleDetails] = useState({
//     ROLE_NAME: "",
//     ROLE_ID: "",
//     ROLE_DESCRIPTION: "",
//   });
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [rolesList, setRolesList] = useState([]);
//   const [tableSearchInput, setTableSearchInput] = useState("");
//   const [categoriesList, setCategoriesList] = useState([]);
//   const [filteredCategories, setFilteredCategories] = useState([]);

//   const [openRolePopover, setOpenRolePopover] = useState(false);
//   const [openDisplayNamePopover, setOpenDisplayNamePopover] = useState(false);

//   const [roleSearchInput, setRoleSearchInput] = useState("");
//   const [displayNameSearchInput, setDisplayNameSearchInput] = useState("");

//   const [loadingCategories, setLoadingCategories] = useState(false);
//   const [loadingRoles, setLoadingRoles] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [hasFetchedData, setHasFetchedData] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [deleting, setDeleting] = useState(false);

//   const [selectedCategoryItems, setSelectedCategoryItems] = useState([]);

//   const { toast } = useToast();
//   const { openDialog } = useGlobalDialog();
//   const { userData } = useAuth();

//   useEffect(() => {
//     if (!hasFetchedData && userData.clientURL) {
//       fetchRolesData();
//       fetchCategoriesData();
//       setHasFetchedData(true);
//     }
//   }, [, userData.clientURL, hasFetchedData]);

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

//   const fetchCategoriesData = async () => {
//     setLoadingCategories(true);
//     try {
//       const payload = {
//         DataModelName: "SYNM_DMS_DOC_CATEGORIES",
//         WhereCondition: "",
//         Orderby: "CATEGORY_NAME",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       const categoriesArray = Array.isArray(response)
//         ? response
//         : response?.data || [];
//       const formattedCategories = categoriesArray.map((category) => ({
//         CATEGORY_ID: category.CATEGORY_ID,
//         name: category.CATEGORY_NAME,
//         DISPLAY_NAME: category.DISPLAY_NAME,
//         MODULE_NAME: category.MODULE_NAME,
//       }));

//       setCategoriesList(formattedCategories);
//       setFilteredCategories(formattedCategories);
//     } catch (error) {
//       setCategoriesList([]);
//       setFilteredCategories([]);

//       openDialog({
//         title: "Error fetching categories",
//         description: error.message || "Failed to fetch categories",
//         destructive: true,
//       });
//     } finally {
//       setLoadingCategories(false);
//     }
//   };

//   const fetchRoleCategoryData = async (ROLE_ID) => {
//     setLoading(true);
//     try {
//       const payload = {
//         DataModelName: "synm_dms_doc_catg_roles",
//         WhereCondition: `ROLE_ID = '${ROLE_ID}'`,
//         Orderby: "CATEGORY_NAME",
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_GetData",
//         payload,
//       );

//       if (Array.isArray(response) && response.length > 0) {
//         const categoryItems = response.map((item) => {
//           const matchingCategory = categoriesList.find(
//             (cat) => cat.name === item.CATEGORY_NAME,
//           );

//           return {
//             CATEGORY_ID: matchingCategory?.CATEGORY_ID || null,
//             CATEGORY_NAME: item.CATEGORY_NAME,
//             DISPLAY_NAME: matchingCategory?.DISPLAY_NAME || "",
//             MODULE_NAME: matchingCategory?.MODULE_NAME || "",
//           };
//         });

//         setSelectedCategoryItems(categoryItems);
//         setSelectedCategory(null);
//       } else {
//         setSelectedCategoryItems([]);
//         setSelectedCategory(null);
//       }
//     } catch (error) {
//       console.error("Error fetching role categories:", error);

//       openDialog({
//         title: `${error.message}`,
//         description: "Failed to fetch category assignments for this role",
//         destructive: true,
//       });
//       setSelectedCategoryItems([]);
//       setSelectedCategory(null);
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

//     fetchRoleCategoryData(role.ROLE_ID);
//   };

//   const handleDisplayNameSelect = (DISPLAY_NAME) => {
//     setOpenDisplayNamePopover(false);

//     const matchingCategories = categoriesList.filter(
//       (c) => c.DISPLAY_NAME === DISPLAY_NAME,
//     );

//     if (matchingCategories.length > 0) {
//       setSelectedCategory({ DISPLAY_NAME: DISPLAY_NAME });

//       const existingItemsMap = {};
//       selectedCategoryItems.forEach((item) => {
//         const key = `${item.CATEGORY_NAME}-${item.MODULE_NAME}`;
//         existingItemsMap[key] = item;
//       });

//       const newItems = [...selectedCategoryItems];
//       let addedCount = 0;

//       matchingCategories.forEach((category) => {
//         const key = `${category.name}-${category.MODULE_NAME}`;
//         if (!existingItemsMap[key]) {
//           newItems.push({
//             CATEGORY_ID: category.CATEGORY_ID,
//             CATEGORY_NAME: category.name,
//             DISPLAY_NAME: category.DISPLAY_NAME,
//             MODULE_NAME: category.MODULE_NAME,
//           });
//           addedCount++;
//         }
//       });

//       if (addedCount > 0) {
//         setSelectedCategoryItems(newItems);

//         openDialog({
//           title: "Categories Added",
//           description: `Added ${addedCount} new categories to the selection`,
//         });
//       } else {
//         openDialog({
//           title: "Info",
//           description: "These categories are already selected",
//         });
//       }
//     }
//   };

//   // New function to handle "Select All" option
//   const handleSelectAll = () => {
//     setOpenDisplayNamePopover(false);

//     if (categoriesList.length === 0) {
//       openDialog({
//         title: "No Categories",
//         description: "No categories available to select",
//         destructive: true,
//       });
//       return;
//     }

//     // Create a map of existing items to avoid duplicates
//     const existingItemsMap = {};
//     selectedCategoryItems.forEach((item) => {
//       const key = `${item.CATEGORY_NAME}-${item.MODULE_NAME}`;
//       existingItemsMap[key] = item;
//     });

//     const newItems = [...selectedCategoryItems];
//     let addedCount = 0;

//     // Add all categories that aren't already selected
//     categoriesList.forEach((category) => {
//       const key = `${category.name}-${category.MODULE_NAME}`;
//       if (!existingItemsMap[key]) {
//         newItems.push({
//           CATEGORY_ID: category.CATEGORY_ID,
//           CATEGORY_NAME: category.name,
//           DISPLAY_NAME: category.DISPLAY_NAME,
//           MODULE_NAME: category.MODULE_NAME,
//         });
//         addedCount++;
//       }
//     });

//     if (addedCount > 0) {
//       setSelectedCategoryItems(newItems);
//       setSelectedCategory({ DISPLAY_NAME: "All Categories" });

//       openDialog({
//         title: "All Categories Added",
//         description: `Added All categories to the selection`,
//       });
//     } else {
//       openDialog({
//         title: "Info",
//         description: "All categories are already selected",
//       });
//     }
//   };

//   const handleCategoryDelete = async (CATEGORY_ID, CATEGORY_NAME) => {
//     if (deleting) return;
//     setDeleting(true);

//     try {
//       if (!roleDetails.ROLE_ID || !CATEGORY_NAME) {
//         throw new Error("Role ID or Category Name not found");
//       }

//       const payload = {
//         UserName: userData.userEmail,
//         DataModelName: "synm_dms_doc_catg_roles",
//         WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}' AND CATEGORY_NAME = '${CATEGORY_NAME}'`,
//       };

//       const response = await callSoapService(
//         userData.clientURL,
//         "DataModel_DeleteData",
//         payload,
//       );

//       setSelectedCategoryItems((prev) =>
//         prev.filter((item) => item.CATEGORY_NAME !== CATEGORY_NAME),
//       );

//       openDialog({
//         title: "Category removed",
//         description: `${CATEGORY_NAME} has been removed successfully`,
//         destructive: true,
//       });
//     } catch (error) {
//       console.error("Delete error:", error);

//       openDialog({
//         title: "Error removing category",
//         description: error.message || "Failed to remove category",
//         destructive: true,
//       });
//     } finally {
//       setDeleting(false);
//     }
//   };

//   const getAllUniqueDisplayNames = () => {
//     const uniqueDisplayNames = categoriesList
//       .map((cat) => cat.DISPLAY_NAME)
//       .filter((value, index, self) => self.indexOf(value) === index && value);

//     return uniqueDisplayNames;
//   };

//   const handleSave = async () => {
//     if (!roleDetails.ROLE_ID || selectedCategoryItems.length === 0) {
//       openDialog({
//         title: "Validation Error",
//         description: "Please select both a role and at least one category item",
//         destructive: true,
//       });
//       return;
//     }

//     setSaving(true);
//     try {
//       // First, check which categories already exist to avoid duplicates
//       const existingCategoriesPayload = {
//         DataModelName: "synm_dms_doc_catg_roles",
//         WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}'`,
//         Orderby: "CATEGORY_NAME",
//       };

//       let existingCategories = [];
//       try {
//         const existingResponse = await callSoapService(
//           userData.clientURL,
//           "DataModel_GetData",
//           existingCategoriesPayload,
//         );
//         existingCategories = Array.isArray(existingResponse)
//           ? existingResponse
//           : [];
//       } catch (error) {
//         console.log("No existing categories found or error fetching:", error);
//       }

//       // Create a set of existing category names for quick lookup
//       const existingCategoryNames = new Set(
//         existingCategories.map((cat) => cat.CATEGORY_NAME),
//       );

//       // Filter out categories that already exist
//       const categoriesToSave = selectedCategoryItems.filter(
//         (item) => !existingCategoryNames.has(item.CATEGORY_NAME),
//       );

//       if (categoriesToSave.length === 0) {
//         openDialog({
//           title: "Info",
//           description:
//             "All selected categories are already assigned to this role",
//         });
//         return;
//       }

//       let savedCount = 0;
//       let failedCount = 0;

//       // Save categories one by one with delay to prevent overwhelming the API
//       for (const item of categoriesToSave) {
//         try {
//           const categoryRoleData = {
//             ROLE_ID: roleDetails.ROLE_ID,
//             CATEGORY_ID: item.CATEGORY_ID,
//             CATEGORY_NAME: item.CATEGORY_NAME,
//             MODULE_NAME: item.MODULE_NAME,
//             DISPLAY_NAME: item.DISPLAY_NAME,
//           };

//           const data = convertDataModelToStringData(
//             "synm_dms_doc_catg_roles",
//             categoryRoleData,
//           );

//           const payload = {
//             UserName: userData.userEmail,
//             DModelData: data,
//           };

//           const response = await callSoapService(
//             userData.clientURL,
//             "DataModel_SaveData",
//             payload,
//           );

//           // Check if the response indicates success
//           if (
//             response !== null &&
//             response !== undefined &&
//             !(typeof response === "object" && response.error)
//           ) {
//             savedCount++;
//           } else {
//             console.error(
//               `Failed to save category ${item.CATEGORY_NAME}:`,
//               response,
//             );
//             failedCount++;
//           }

//           // Small delay between each save to prevent overwhelming the server
//           await new Promise((resolve) => setTimeout(resolve, 200));
//         } catch (error) {
//           console.error(`Error saving category ${item.CATEGORY_NAME}:`, error);
//           failedCount++;
//         }
//       }

//       // Reset form only if at least some categories were saved successfully
//       if (savedCount > 0) {
//         setRoleDetails({ ROLE_NAME: "", ROLE_ID: "", ROLE_DESCRIPTION: "" });
//         setSelectedCategory(null);
//         setSelectedCategoryItems([]);

//         if (failedCount > 0) {
//           openDialog({
//             title: "Partial Success",
//             description: `Saved ${savedCount} categories successfully, ${failedCount} failed`,
//           });
//         } else {
//           openDialog({
//             title: "Success",
//             description: `Successfully saved ${savedCount} category items to role ${roleDetails.ROLE_NAME}`,
//           });
//         }
//       } else {
//         openDialog({
//           title: "Save failed",
//           description: `Failed to save any categories. ${failedCount} categories failed to save.`,
//           destructive: true,
//         });
//       }
//     } catch (error) {
//       console.error("Save error:", error);

//       openDialog({
//         title: "Save failed",
//         description: error.message || "Failed to save category access rights",
//         destructive: true,
//       });
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleCancel = () => {
//     setRoleDetails({ ROLE_NAME: "", ROLE_ID: "", ROLE_DESCRIPTION: "" });
//     setSelectedCategory(null);
//     setSelectedCategoryItems([]);
//   };

//   if (!userData?.isAdmin) {
//     return <AccessDenied />;
//   }

//   return (
//     <div className="flex flex-col gap-3">
//       {/* <h1 className="text-2xl font-semibold">Category Form</h1> */}

//       {/* Role Details Card */}
//       <div className="flex flex-col items-start gap-4 md:flex-row">
//         {/* Role Details */}
//         <div className="flex-grow">
//           <div>
//             <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
//               {/* Role Selector - Full width on mobile, 40% on desktop */}
//               <div className="md:col-span-2">
//                 <Label>Select Role Name</Label>
//                 <Popover
//                   open={openRolePopover}
//                   onOpenChange={setOpenRolePopover}
//                 >
//                   <PopoverTrigger asChild>
//                     <Button
//                       variant="outline"
//                       role="combobox"
//                       className="w-full justify-between text-left font-normal"
//                     >
//                       {roleDetails.ROLE_NAME || "Select role name"}
//                       <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
//                     </Button>
//                   </PopoverTrigger>
//                   <PopoverContent className="z-50 h-[200px] w-[var(--radix-popover-trigger-width)] p-0">
//                     <Command>
//                       <CommandInput
//                         placeholder="Search role name"
//                         value={roleSearchInput}
//                         onValueChange={setRoleSearchInput}
//                       />
//                       <CommandList>
//                         <CommandEmpty>No roles found.</CommandEmpty>
//                         <CommandGroup>
//                           {loadingRoles ? (
//                             <div className="p-4 text-center text-sm text-muted-foreground">
//                               Loading roles...
//                             </div>
//                           ) : (
//                             rolesList
//                               .filter((role) =>
//                                 role.ROLE_NAME.toLowerCase().includes(
//                                   roleSearchInput.toLowerCase(),
//                                 ),
//                               )
//                               .map((role) => (
//                                 <CommandItem
//                                   key={`role-${role.ROLE_ID}`}
//                                   value={role.ROLE_NAME}
//                                   onSelect={() => handleRoleSelect(role)}
//                                 >
//                                   {role.ROLE_NAME}
//                                   <Check
//                                     className={cn(
//                                       "ml-auto h-4 w-4",
//                                       roleDetails.ROLE_ID === role.ROLE_ID
//                                         ? "opacity-100"
//                                         : "opacity-0",
//                                     )}
//                                   />
//                                 </CommandItem>
//                               ))
//                           )}
//                         </CommandGroup>
//                       </CommandList>
//                     </Command>
//                   </PopoverContent>
//                 </Popover>
//               </div>
//               <div className="mt-2 flex items-center text-left md:col-span-3 md:mt-7">
//                 <Label className="text-gray-500 md:ml-3">
//                   <span className="truncate font-medium">Description:</span>{" "}
//                   {roleDetails.ROLE_DESCRIPTION || "-"}
//                 </Label>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Category Selection Card */}
//       <Card
//         className={cn(
//           "border",
//           !roleDetails.ROLE_ID && "pointer-events-none opacity-50",
//         )}
//       >
//         <div className="p-2">
//           {/* Title on left, Dropdown and Search on right */}
//           <div className="mb-2 flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//             {/* Left side - Title */}
//             <div className="flex-shrink-0">
//               <Label className="text-sm font-semibold">
//                 Category Selection
//               </Label>
//             </div>

//             {/* Right side - Dropdown and Search */}
//             <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
//               {/* Display Name Dropdown */}
//               <div className="w-full sm:w-[200px] md:w-[220px]">
//                 <Popover
//                   open={openDisplayNamePopover}
//                   onOpenChange={setOpenDisplayNamePopover}
//                 >
//                   <PopoverTrigger asChild>
//                     <Button
//                       variant="outline"
//                       className="w-full justify-between text-left"
//                     >
//                       <span className="truncate pr-2">
//                         {selectedCategory?.DISPLAY_NAME ||
//                           "Select Display Name"}
//                       </span>
//                       <ChevronsUpDown className="ml-2 h-4 w-4 flex-shrink-0 opacity-50" />
//                     </Button>
//                   </PopoverTrigger>
//                   <PopoverContent className="z-50 h-[200px] w-[var(--radix-popover-trigger-width)] p-0">
//                     <Command>
//                       <CommandInput
//                         placeholder="Search Display Name..."
//                         value={displayNameSearchInput}
//                         onValueChange={setDisplayNameSearchInput}
//                       />
//                       <CommandList>
//                         <CommandGroup>
//                           {loadingCategories ? (
//                             <div className="p-4 text-center text-sm text-muted-foreground">
//                               Loading display names...
//                             </div>
//                           ) : (
//                             <>
//                               <CommandItem
//                                 key="select-all"
//                                 value="select-all-categories"
//                                 onSelect={handleSelectAll}
//                                 className="font-medium text-primary"
//                               >
//                                 <span>Select All Categories</span>
//                               </CommandItem>
//                               {getAllUniqueDisplayNames()
//                                 .filter((DISPLAY_NAME) =>
//                                   DISPLAY_NAME.toLowerCase().includes(
//                                     displayNameSearchInput.toLowerCase(),
//                                   ),
//                                 )
//                                 .map((DISPLAY_NAME) => (
//                                   <CommandItem
//                                     key={`display-name-${DISPLAY_NAME}`}
//                                     value={DISPLAY_NAME}
//                                     onSelect={() =>
//                                       handleDisplayNameSelect(DISPLAY_NAME)
//                                     }
//                                   >
//                                     <div className="flex w-full items-center justify-between">
//                                       <span>{DISPLAY_NAME}</span>
//                                       {selectedCategory?.DISPLAY_NAME ===
//                                         DISPLAY_NAME && (
//                                         <Check className="h-4 w-4 text-primary" />
//                                       )}
//                                     </div>
//                                   </CommandItem>
//                                 ))}
//                             </>
//                           )}
//                         </CommandGroup>
//                       </CommandList>
//                     </Command>
//                   </PopoverContent>
//                 </Popover>
//               </div>

//               {/* Search Box */}
//               <div className="relative w-full sm:w-[200px] md:w-[220px]">
//                 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
//                 <Input
//                   placeholder="Search Categories.."
//                   value={tableSearchInput}
//                   onChange={(e) => setTableSearchInput(e.target.value)}
//                   className="w-full pl-9 font-medium text-gray-900"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Categories Table */}
//           <div className="rounded-md border dark:border-gray-800">
//             <ScrollArea className="h-[41vh]">
//               {loading ? (
//                 <div className="py-4 text-center text-sm">
//                   Loading assigned categories...
//                 </div>
//               ) : selectedCategoryItems.length > 0 ? (
//                 <Table>
//                   <TableHeader className="sticky top-0 bg-background">
//                     <TableRow className="text-sm font-medium dark:border-gray-800">
//                       <TableHead>Category Name</TableHead>
//                       <TableHead>Module Name</TableHead>
//                       <TableHead className="text-right"></TableHead>
//                     </TableRow>
//                   </TableHeader>
//                   <TableBody>
//                     {selectedCategoryItems
//                       .filter((item) =>
//                         item.CATEGORY_NAME.toLowerCase().includes(
//                           tableSearchInput.toLowerCase(),
//                         ),
//                       )
//                       .map((item) => (
//                         <TableRow
//                           key={`selected-${item.CATEGORY_ID}-${item.CATEGORY_NAME}`}
//                           className="text-sm dark:border-gray-800"
//                         >
//                           <TableCell>{item.CATEGORY_NAME}</TableCell>
//                           <TableCell>{item.MODULE_NAME}</TableCell>
//                           <TableCell className="text-right">
//                             <Button
//                               variant="ghost"
//                               size="sm"
//                               onClick={() =>
//                                 handleCategoryDelete(
//                                   item.CATEGORY_ID,
//                                   item.CATEGORY_NAME,
//                                 )
//                               }
//                               className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
//                               disabled={deleting}
//                             >
//                               <Trash2 className="h-4 w-4" />
//                             </Button>
//                           </TableCell>
//                         </TableRow>
//                       ))}
//                   </TableBody>
//                 </Table>
//               ) : (
//                 <div className="py-4 text-center text-sm">
//                   {roleDetails.ROLE_ID
//                     ? "No categories assigned to this role"
//                     : "Select a role to view or add categories"}
//                 </div>
//               )}
//             </ScrollArea>
//           </div>
//         </div>
//       </Card>

//       {/* Action Buttons */}
//       <div className="flex gap-4 md:self-end">
//         <Button variant="outline" onClick={handleCancel}>
//           Cancel
//         </Button>
//         <Button
//           onClick={handleSave}
//           disabled={
//             !roleDetails.ROLE_ID || saving || selectedCategoryItems.length === 0
//           }
//         >
//           {saving ? "Saving..." : "Save"}
//         </Button>
//       </div>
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
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { convertDataModelToStringData } from "@/utils/dataModelConverter";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@radix-ui/react-popover";
import {
  Check,
  CheckSquare,
  ChevronsUpDown,
  Search,
  Trash2,
  Folder,
  Shield,
  Users,
  Building2,
  AlertCircle,
  Loader2,
  PlusCircle,
  XCircle,
  CheckCircle2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { callSoapService } from "../api/callSoapService";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

export const CategoryAccessRightsPage = () => {
  const [roleDetails, setRoleDetails] = useState({
    ROLE_NAME: "",
    ROLE_ID: "",
    ROLE_DESCRIPTION: "",
  });
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [rolesList, setRolesList] = useState([]);
  const [tableSearchInput, setTableSearchInput] = useState("");
  const [categoriesList, setCategoriesList] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);

  const [openRolePopover, setOpenRolePopover] = useState(false);
  const [openDisplayNamePopover, setOpenDisplayNamePopover] = useState(false);

  const [roleSearchInput, setRoleSearchInput] = useState("");
  const [displayNameSearchInput, setDisplayNameSearchInput] = useState("");

  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasFetchedData, setHasFetchedData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState(null);

  const [selectedCategoryItems, setSelectedCategoryItems] = useState([]);

  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();
  const { userData } = useAuth();

  useEffect(() => {
    if (!hasFetchedData && userData.clientURL) {
      fetchRolesData();
      fetchCategoriesData();
      setHasFetchedData(true);
    }
  }, [userData.clientURL, hasFetchedData]);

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

  const fetchCategoriesData = async () => {
    setLoadingCategories(true);
    try {
      const payload = {
        DataModelName: "SYNM_DMS_DOC_CATEGORIES",
        WhereCondition: "",
        Orderby: "CATEGORY_NAME",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      const categoriesArray = Array.isArray(response)
        ? response
        : response?.data || [];
      const formattedCategories = categoriesArray.map((category) => ({
        CATEGORY_ID: category.CATEGORY_ID,
        name: category.CATEGORY_NAME,
        DISPLAY_NAME: category.DISPLAY_NAME,
        MODULE_NAME: category.MODULE_NAME,
      }));

      setCategoriesList(formattedCategories);
      setFilteredCategories(formattedCategories);
    } catch (error) {
      setCategoriesList([]);
      setFilteredCategories([]);

      openDialog({
        title: "Error fetching categories",
        description: error.message || "Failed to fetch categories",
        destructive: true,
      });
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchRoleCategoryData = async (ROLE_ID) => {
    setLoading(true);
    try {
      const payload = {
        DataModelName: "synm_dms_doc_catg_roles",
        WhereCondition: `ROLE_ID = '${ROLE_ID}'`,
        Orderby: "CATEGORY_NAME",
      };

      const response = await callSoapService(
        userData.clientURL,
        "DataModel_GetData",
        payload,
      );

      if (Array.isArray(response) && response.length > 0) {
        const categoryItems = response.map((item) => {
          const matchingCategory = categoriesList.find(
            (cat) => cat.name === item.CATEGORY_NAME,
          );

          return {
            CATEGORY_ID: matchingCategory?.CATEGORY_ID || null,
            CATEGORY_NAME: item.CATEGORY_NAME,
            DISPLAY_NAME: matchingCategory?.DISPLAY_NAME || "",
            MODULE_NAME: matchingCategory?.MODULE_NAME || "",
          };
        });

        setSelectedCategoryItems(categoryItems);
        setSelectedCategory(null);
      } else {
        setSelectedCategoryItems([]);
        setSelectedCategory(null);
      }
    } catch (error) {
      console.error("Error fetching role categories:", error);

      openDialog({
        title: `${error.message}`,
        description: "Failed to fetch category assignments for this role",
        destructive: true,
      });
      setSelectedCategoryItems([]);
      setSelectedCategory(null);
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

    fetchRoleCategoryData(role.ROLE_ID);
  };

  const handleDisplayNameSelect = (DISPLAY_NAME) => {
    setOpenDisplayNamePopover(false);

    const matchingCategories = categoriesList.filter(
      (c) => c.DISPLAY_NAME === DISPLAY_NAME,
    );

    if (matchingCategories.length > 0) {
      setSelectedCategory({ DISPLAY_NAME: DISPLAY_NAME });

      const existingItemsMap = {};
      selectedCategoryItems.forEach((item) => {
        const key = `${item.CATEGORY_NAME}-${item.MODULE_NAME}`;
        existingItemsMap[key] = item;
      });

      const newItems = [...selectedCategoryItems];
      let addedCount = 0;

      matchingCategories.forEach((category) => {
        const key = `${category.name}-${category.MODULE_NAME}`;
        if (!existingItemsMap[key]) {
          newItems.push({
            CATEGORY_ID: category.CATEGORY_ID,
            CATEGORY_NAME: category.name,
            DISPLAY_NAME: category.DISPLAY_NAME,
            MODULE_NAME: category.MODULE_NAME,
          });
          addedCount++;
        }
      });

      if (addedCount > 0) {
        setSelectedCategoryItems(newItems);

        toast({
          title: "✓ Categories Added",
          description: `Added ${addedCount} new ${addedCount === 1 ? "category" : "categories"} to the selection`,
          duration: 3000,
        });
      } else {
        toast({
          title: "ℹ️ Info",
          description: "These categories are already selected",
          duration: 3000,
        });
      }
    }
  };

  const handleSelectAll = () => {
    setOpenDisplayNamePopover(false);

    if (categoriesList.length === 0) {
      toast({
        title: "⚠️ No Categories",
        description: "No categories available to select",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    const existingItemsMap = {};
    selectedCategoryItems.forEach((item) => {
      const key = `${item.CATEGORY_NAME}-${item.MODULE_NAME}`;
      existingItemsMap[key] = item;
    });

    const newItems = [...selectedCategoryItems];
    let addedCount = 0;

    categoriesList.forEach((category) => {
      const key = `${category.name}-${category.MODULE_NAME}`;
      if (!existingItemsMap[key]) {
        newItems.push({
          CATEGORY_ID: category.CATEGORY_ID,
          CATEGORY_NAME: category.name,
          DISPLAY_NAME: category.DISPLAY_NAME,
          MODULE_NAME: category.MODULE_NAME,
        });
        addedCount++;
      }
    });

    if (addedCount > 0) {
      setSelectedCategoryItems(newItems);
      setSelectedCategory({ DISPLAY_NAME: "All Categories" });

      toast({
        title: "✓ All Categories Added",
        description: `Added all ${addedCount} available categories to the selection`,
        duration: 3000,
      });
    } else {
      toast({
        title: "ℹ️ Info",
        description: "All categories are already selected",
        duration: 3000,
      });
    }
  };

  const handleCategoryDelete = async (CATEGORY_ID, CATEGORY_NAME) => {
    if (deleting) return;
    setDeleting(true);
    setDeletingItemId(CATEGORY_ID);

    try {
      if (!roleDetails.ROLE_ID || !CATEGORY_NAME) {
        throw new Error("Role ID or Category Name not found");
      }

      const payload = {
        UserName: userData.userEmail,
        DataModelName: "synm_dms_doc_catg_roles",
        WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}' AND CATEGORY_NAME = '${CATEGORY_NAME}'`,
      };

      await callSoapService(
        userData.clientURL,
        "DataModel_DeleteData",
        payload,
      );

      setSelectedCategoryItems((prev) =>
        prev.filter((item) => item.CATEGORY_NAME !== CATEGORY_NAME),
      );

      toast({
        title: "✓ Category removed",
        description: `${CATEGORY_NAME} has been removed successfully`,
        duration: 3000,
      });
    } catch (error) {
      console.error("Delete error:", error);

      toast({
        title: "✗ Error removing category",
        description: error.message || "Failed to remove category",
        variant: "destructive",
        duration: 4000,
      });
    } finally {
      setDeleting(false);
      setDeletingItemId(null);
    }
  };

  const getAllUniqueDisplayNames = () => {
    const uniqueDisplayNames = categoriesList
      .map((cat) => cat.DISPLAY_NAME)
      .filter((value, index, self) => self.indexOf(value) === index && value);

    return uniqueDisplayNames;
  };

  const handleSave = async () => {
    if (!roleDetails.ROLE_ID || selectedCategoryItems.length === 0) {
      toast({
        title: "⚠️ Validation Error",
        description: "Please select both a role and at least one category item",
        variant: "destructive",
        duration: 4000,
      });
      return;
    }

    setSaving(true);
    try {
      const existingCategoriesPayload = {
        DataModelName: "synm_dms_doc_catg_roles",
        WhereCondition: `ROLE_ID = '${roleDetails.ROLE_ID}'`,
        Orderby: "CATEGORY_NAME",
      };

      let existingCategories = [];
      try {
        const existingResponse = await callSoapService(
          userData.clientURL,
          "DataModel_GetData",
          existingCategoriesPayload,
        );
        existingCategories = Array.isArray(existingResponse)
          ? existingResponse
          : [];
      } catch (error) {
        console.log("No existing categories found or error fetching:", error);
      }

      const existingCategoryNames = new Set(
        existingCategories.map((cat) => cat.CATEGORY_NAME),
      );

      const categoriesToSave = selectedCategoryItems.filter(
        (item) => !existingCategoryNames.has(item.CATEGORY_NAME),
      );

      if (categoriesToSave.length === 0) {
        toast({
          title: "ℹ️ Info",
          description:
            "All selected categories are already assigned to this role",
          duration: 3000,
        });
        return;
      }

      let savedCount = 0;
      let failedCount = 0;

      for (const item of categoriesToSave) {
        try {
          const categoryRoleData = {
            ROLE_ID: roleDetails.ROLE_ID,
            CATEGORY_ID: item.CATEGORY_ID,
            CATEGORY_NAME: item.CATEGORY_NAME,
            MODULE_NAME: item.MODULE_NAME,
            DISPLAY_NAME: item.DISPLAY_NAME,
          };

          const data = convertDataModelToStringData(
            "synm_dms_doc_catg_roles",
            categoryRoleData,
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
            response !== null &&
            response !== undefined &&
            !(typeof response === "object" && response.error)
          ) {
            savedCount++;
          } else {
            console.error(
              `Failed to save category ${item.CATEGORY_NAME}:`,
              response,
            );
            failedCount++;
          }

          await new Promise((resolve) => setTimeout(resolve, 200));
        } catch (error) {
          console.error(`Error saving category ${item.CATEGORY_NAME}:`, error);
          failedCount++;
        }
      }

      if (savedCount > 0) {
        setRoleDetails({ ROLE_NAME: "", ROLE_ID: "", ROLE_DESCRIPTION: "" });
        setSelectedCategory(null);
        setSelectedCategoryItems([]);

        if (failedCount > 0) {
          toast({
            title: "⚠️ Partial Success",
            description: `Saved ${savedCount} ${savedCount === 1 ? "category" : "categories"} successfully, ${failedCount} failed`,
            duration: 5000,
          });
        } else {
          toast({
            title: "✓ Success",
            description: `Successfully saved ${savedCount} ${savedCount === 1 ? "category" : "categories"} to role ${roleDetails.ROLE_NAME}`,
            duration: 4000,
          });
        }
      } else {
        toast({
          title: "✗ Save failed",
          description: `Failed to save any categories. ${failedCount} ${failedCount === 1 ? "category" : "categories"} failed to save.`,
          variant: "destructive",
          duration: 4000,
        });
      }
    } catch (error) {
      console.error("Save error:", error);

      toast({
        title: "✗ Save failed",
        description: error.message || "Failed to save category access rights",
        variant: "destructive",
        duration: 4000,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setRoleDetails({ ROLE_NAME: "", ROLE_ID: "", ROLE_DESCRIPTION: "" });
    setSelectedCategory(null);
    setSelectedCategoryItems([]);
    setRoleSearchInput("");

    toast({
      title: "↺ Form Reset",
      description: "All selections have been cleared",
      duration: 3000,
    });
  };

  if (!userData?.isAdmin) {
    return <AccessDenied />;
  }

  return (
    <div className="flex flex-col gap-2 p-2 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex items-center gap-3 border-b pb-4">
        <div className="rounded-lg bg-primary/10 p-2">
          <Shield className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            Category Access Rights
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage role-based access permissions for document categories
          </p>
        </div>
      </div>

      {/* Role Selection Card */}
      <Card className="border shadow-sm transition-all hover:shadow-md p-2">
        <div className="px-2 py-1">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            {/* Role Selector */}
            <div className="md:col-span-2">
              <Label className="mb-1.5 block text-xs font-medium">
                Select Role <span className="text-red-500">*</span>
              </Label>
              <Popover open={openRolePopover} onOpenChange={setOpenRolePopover}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "w-full justify-between text-left font-normal transition-all",
                      !roleDetails.ROLE_NAME && "text-muted-foreground",
                    )}
                  >
                    <span className="truncate">
                      {roleDetails.ROLE_NAME || "Choose a role..."}
                    </span>
                    <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="z-50 w-[var(--radix-popover-trigger-width)] p-0"
                  align="start"
                >
                  <Command className="rounded-lg border shadow-md">
                    <CommandInput
                      placeholder="Search roles..."
                      value={roleSearchInput}
                      onValueChange={setRoleSearchInput}
                      className="h-9 text-xs"
                    />
                    <CommandList>
                      <CommandEmpty className="py-6 text-center text-xs">
                        <div className="flex flex-col items-center gap-2">
                          <AlertCircle className="h-8 w-8 text-muted-foreground/50" />
                          <span className="text-muted-foreground">
                            No roles found
                          </span>
                        </div>
                      </CommandEmpty>
                      <CommandGroup>
                        <ScrollArea className="h-[200px]">
                          {loadingRoles ? (
                            <div className="flex items-center justify-center gap-2 p-4 text-xs text-muted-foreground">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Loading roles...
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
                                  className="flex cursor-pointer items-center gap-2 px-3 py-2 text-xs transition-colors hover:bg-accent"
                                >
                                  <div className="flex flex-1 items-center gap-2">
                                    <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="font-medium">
                                      {role.ROLE_NAME}
                                    </span>
                                  </div>
                                  <Check
                                    className={cn(
                                      "h-3.5 w-3.5 transition-opacity",
                                      roleDetails.ROLE_ID === role.ROLE_ID
                                        ? "opacity-100 text-primary"
                                        : "opacity-0",
                                    )}
                                  />
                                </CommandItem>
                              ))
                          )}
                        </ScrollArea>
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Role Description */}
            <div className="flex items-start md:col-span-3 md:mt-6">
              <div className="flex items-start gap-2 rounded-md bg-muted/30 px-3 py-2 w-full">
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Description:
                </span>
                <span className="text-xs text-foreground/80">
                  {roleDetails.ROLE_DESCRIPTION || "—"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Category Selection Card */}
      <Card
        className={cn(
          "border shadow-sm transition-all hover:shadow-md p-4",
          !roleDetails.ROLE_ID && "pointer-events-none opacity-60",
        )}
      >
        <div className="px-1 py-1">
          {/* Controls Section */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Left side - Title */}
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                <span className="text-[10px] font-bold text-primary">
                  {selectedCategoryItems.length}
                </span>
              </div>
              <span className="text-xs font-medium">Categories Selected</span>
            </div>

            {/* Right side - Dropdown and Search */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {/* Display Name Dropdown */}
              <div className="w-full sm:w-[220px]">
                <Popover
                  open={openDisplayNamePopover}
                  onOpenChange={setOpenDisplayNamePopover}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-between text-left text-xs font-normal"
                    >
                      <span className="truncate">
                        {selectedCategory?.DISPLAY_NAME ||
                          "Select display name"}
                      </span>
                      <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="z-50 w-[var(--radix-popover-trigger-width)] p-0"
                    align="end"
                  >
                    <Command className="rounded-lg border shadow-md">
                      <CommandInput
                        placeholder="Search display names..."
                        value={displayNameSearchInput}
                        onValueChange={setDisplayNameSearchInput}
                        className="h-8 text-xs"
                      />
                      <CommandList>
                        <CommandGroup>
                          <ScrollArea className="h-[220px]">
                            {loadingCategories ? (
                              <div className="flex items-center justify-center gap-2 p-4 text-xs text-muted-foreground">
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Loading...
                              </div>
                            ) : (
                              <>
                                {/* Select All Option */}
                                <CommandItem
                                  key="select-all"
                                  value="select-all-categories"
                                  onSelect={handleSelectAll}
                                  className="flex cursor-pointer items-center gap-2 border-b px-3 py-2.5 text-xs font-medium text-primary hover:bg-accent"
                                >
                                  <CheckSquare className="h-3.5 w-3.5" />
                                  <span>Select All Categories</span>
                                </CommandItem>

                                {/* Display Name Options */}
                                {getAllUniqueDisplayNames()
                                  .filter((DISPLAY_NAME) =>
                                    DISPLAY_NAME.toLowerCase().includes(
                                      displayNameSearchInput.toLowerCase(),
                                    ),
                                  )
                                  .map((DISPLAY_NAME) => (
                                    <CommandItem
                                      key={`display-name-${DISPLAY_NAME}`}
                                      value={DISPLAY_NAME}
                                      onSelect={() =>
                                        handleDisplayNameSelect(DISPLAY_NAME)
                                      }
                                      className="flex cursor-pointer items-center justify-between px-3 py-2 text-xs hover:bg-accent"
                                    >
                                      <span>{DISPLAY_NAME}</span>
                                      {selectedCategory?.DISPLAY_NAME ===
                                        DISPLAY_NAME && (
                                        <Check className="h-3.5 w-3.5 text-primary" />
                                      )}
                                    </CommandItem>
                                  ))}
                              </>
                            )}
                          </ScrollArea>
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-[200px]">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search categories..."
                  value={tableSearchInput}
                  onChange={(e) => setTableSearchInput(e.target.value)}
                  className="h-8 w-full pl-8 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Categories Table */}
          <div className="rounded-md border">
            <ScrollArea className="h-[280px]">
              {loading ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary/50" />
                  <span className="text-xs text-muted-foreground">
                    Loading assigned categories...
                  </span>
                </div>
              ) : selectedCategoryItems.length > 0 ? (
                <Table>
                  <TableHeader className="sticky top-0 bg-muted/50 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="h-8 px-3 text-[10px] font-medium uppercase tracking-wider">
                        Category Name
                      </TableHead>
                      <TableHead className="h-8 px-3 text-[10px] font-medium uppercase tracking-wider">
                        Module Name
                      </TableHead>
                      <TableHead className="h-8 w-[60px] px-3 text-right text-[10px] font-medium uppercase tracking-wider">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedCategoryItems
                      .filter((item) =>
                        item.CATEGORY_NAME.toLowerCase().includes(
                          tableSearchInput.toLowerCase(),
                        ),
                      )
                      .map((item, index) => (
                        <TableRow
                          key={`selected-${item.CATEGORY_ID}-${item.CATEGORY_NAME}`}
                          className="group animate-in slide-in-from-bottom-1 duration-200"
                          style={{ animationDelay: `${index * 30}ms` }}
                        >
                          <TableCell className="px-3 py-2 text-xs">
                            <div className="flex items-center gap-2">
                              <Folder className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="font-medium">
                                {item.CATEGORY_NAME}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-2 text-xs">
                            <span className="rounded-full bg-secondary/20 px-2 py-0.5 text-[10px] font-medium">
                              {item.MODULE_NAME}
                            </span>
                          </TableCell>
                          <TableCell className="px-3 py-2 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                handleCategoryDelete(
                                  item.CATEGORY_ID,
                                  item.CATEGORY_NAME,
                                )
                              }
                              disabled={deleting}
                              className="h-7 w-7 p-0 opacity-70 transition-opacity hover:opacity-100 group-hover:opacity-100"
                            >
                              {deleting &&
                              deletingItemId === item.CATEGORY_ID ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-destructive" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5 text-destructive/70 hover:text-destructive dark:text-red-500 dark:hover:text-red-500" />
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 py-12">
                  <div className="rounded-full bg-muted p-3">
                    <Folder className="h-6 w-6 text-muted-foreground/50" />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {roleDetails.ROLE_ID
                      ? "No categories assigned to this role"
                      : "Select a role to view or add categories"}
                  </span>
                  {roleDetails.ROLE_ID && (
                    <span className="text-[10px] text-muted-foreground/70">
                      Use the dropdown above to add categories
                    </span>
                  )}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Selection Summary */}
          {selectedCategoryItems.length > 0 && (
            <div className="mt-3 flex items-center justify-between rounded-md bg-primary/5 px-3 py-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-medium">
                  {selectedCategoryItems.length}{" "}
                  {selectedCategoryItems.length === 1
                    ? "category"
                    : "categories"}{" "}
                  selected
                </span>
              </div>
              {selectedCategory?.DISPLAY_NAME === "All Categories" && (
                <span className="text-[10px] text-muted-foreground">
                  All categories mode active
                </span>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 border-t pt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCancel}
          className="h-8 gap-1.5 text-xs font-normal transition-all hover:bg-destructive/10 hover:text-destructive"
        >
          <XCircle className="h-3.5 w-3.5" />
          Cancel
        </Button>
        <Button
          size="sm"
          onClick={handleSave}
          disabled={
            !roleDetails.ROLE_ID || saving || selectedCategoryItems.length === 0
          }
          className="h-8 gap-1.5 bg-primary text-xs font-normal text-primary-foreground transition-all hover:bg-primary/90"
        >
          {saving ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
