// // import { Button } from "@/components/ui/button";
// // import { DialogFooter } from "@/components/ui/dialog";
// // import { Input } from "@/components/ui/input";
// // import { Label } from "@/components/ui/label";
// // import {
// //   Select,
// //   SelectContent,
// //   SelectGroup,
// //   SelectItem,
// //   SelectLabel,
// //   SelectTrigger,
// //   SelectValue,
// // } from "@/components/ui/select";
// // import { Checkbox } from "@/components/ui/checkbox";
// // import { Textarea } from "@/components/ui/textarea";
// // import { Loader2, Plus, X } from "lucide-react";
// // import { useState } from "react";
// // import { useToast } from "@/hooks/use-toast";
// // import type { AIQuestion, Category, Module } from "@/types";

// // interface CategoryModalProps {
// //   mode: "create" | "edit";
// //   initialCategory: Category;
// //   initialAIQuestions: AIQuestion[];
// //   modules: Module[];
// //   onSave: (category: Category, aiQuestions: AIQuestion[]) => void;
// //   isSaving: boolean;
// // }

// // export function CategoryModal({
// //   mode,
// //   initialCategory,
// //   initialAIQuestions,
// //   modules,
// //   onSave,
// //   isSaving,
// // }: CategoryModalProps) {
// //   const { toast } = useToast();
// //   const [formData, setFormData] = useState<Category>(initialCategory);
// //   const [aiFormDataList, setAiFormDataList] =
// //     useState<AIQuestion[]>(initialAIQuestions);
// //   const [nextTempId, setNextTempId] = useState(
// //     initialAIQuestions.length
// //       ? Math.min(...initialAIQuestions.map((q) => q.REF_SERIAL_NO)) - 1
// //       : -1
// //   );

// //   const handleInputChange = (
// //     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
// //   ) => {
// //     const { name, value } = e.target;
// //     const sanitizedValue =
// //       name === "SEARCH_TAGS" ? value : value.replace(/[^a-zA-Z0-9\s_]/g, "");
// //     setFormData((prev) => ({ ...prev, [name]: sanitizedValue }));
// //   };

// //   const handleSelectChange = (name: string, value: string) => {
// //     setFormData((prev) => ({ ...prev, [name]: value }));
// //   };

// //   const handleAiInputChange = (
// //     index: number,
// //     e: React.ChangeEvent<HTMLInputElement>
// //   ) => {
// //     const { name, value } = e.target;
// //     const updatedList = [...aiFormDataList];
// //     updatedList[index] = { ...updatedList[index], [name]: value };
// //     setAiFormDataList(updatedList);
// //   };

// //   const handleAiMandatoryChange = (index: number) => {
// //     const updatedList = [...aiFormDataList];
// //     updatedList[index] = {
// //       ...updatedList[index],
// //       IS_MANDATORY: updatedList[index].IS_MANDATORY === "T" ? "F" : "T",
// //     };
// //     setAiFormDataList(updatedList);
// //   };

// //   const addAiQuestion = () => {
// //     setAiFormDataList([
// //       ...aiFormDataList,
// //       {
// //         REF_SERIAL_NO: nextTempId,
// //         CATEGORY_NAME: formData.CATEGORY_NAME,
// //         QUESTION_FOR_AI: "",
// //         REF_KEY: "",
// //         IS_MANDATORY: "T",
// //         QUERY_FOR_VALIDATION: "",
// //       },
// //     ]);
// //     setNextTempId((prev) => prev - 1);
// //   };

// //   const removeAiQuestion = (index: number) => {
// //     if (aiFormDataList.length <= 1) return;
// //     const updatedList = [...aiFormDataList];
// //     updatedList.splice(index, 1);
// //     setAiFormDataList(updatedList);
// //   };

// //   const handleSubmit = (e: React.FormEvent) => {
// //     e.preventDefault();
// //     if (!formData.CATEGORY_NAME.trim()) {
// //       toast({
// //         title: "Validation Error",
// //         description: "Category Name is required",
// //         variant: "destructive",
// //       });
// //       return;
// //     }
// //     onSave(formData, aiFormDataList);
// //   };

// //   return (
// //     <form
// //       onSubmit={handleSubmit}
// //       className="flex flex-col max-h-[95vh] overflow-y-auto"
// //     >
// //       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
// //         <div className="space-y-2 col-span-1 p-1">
// //           <h1 className="text-lg font-medium">
// //             {mode === "edit" ? "Edit" : "Create"} Category
// //           </h1>
// //           <h6 className="text-sm text-muted-foreground mb-4">
// //             Configure category settings
// //           </h6>
// //           <div className="space-y-1">
// //             <Label htmlFor="CATEGORY_NAME">Category Name *</Label>
// //             <Input
// //               id="CATEGORY_NAME"
// //               name="CATEGORY_NAME"
// //               value={formData.CATEGORY_NAME}
// //               onChange={handleInputChange}
// //               required
// //             />
// //           </div>
// //           <div className="space-y-1">
// //             <Label htmlFor="DISPLAY_NAME">Display Name *</Label>
// //             <Input
// //               id="DISPLAY_NAME"
// //               name="DISPLAY_NAME"
// //               value={formData.DISPLAY_NAME}
// //               onChange={handleInputChange}
// //               required
// //             />
// //           </div>
// //           <div className="space-y-1">
// //             <Label htmlFor="MODULE_NAME">Module Name *</Label>
// //             <Select
// //               value={formData.MODULE_NAME}
// //               onValueChange={(value) =>
// //                 handleSelectChange("MODULE_NAME", value)
// //               }
// //             >
// //               <SelectTrigger>
// //                 <SelectValue placeholder="Select a module" />
// //               </SelectTrigger>
// //               <SelectContent>
// //                 <SelectGroup>
// //                   <SelectLabel>Modules</SelectLabel>
// //                   {modules.map((module) => (
// //                     <SelectItem
// //                       key={module.MODULE_NAME}
// //                       value={module.MODULE_NAME}
// //                     >
// //                       {module.MODULE_NAME}
// //                     </SelectItem>
// //                   ))}
// //                 </SelectGroup>
// //               </SelectContent>
// //             </Select>
// //           </div>
// //           <div className="space-y-1">
// //             <Label htmlFor="SEARCH_TAGS">Search Tags</Label>
// //             <Textarea
// //               id="SEARCH_TAGS"
// //               name="SEARCH_TAGS"
// //               value={formData.SEARCH_TAGS}
// //               onChange={handleInputChange}
// //               placeholder="Enter comma-separated search tags"
// //             />
// //             <p className="text-xs text-muted-foreground">
// //               Use commas to separate tags (e.g., invoice, bill) to enhance AI
// //               analysis.
// //             </p>
// //           </div>
// //         </div>
// //         <div className="space-y-2 col-span-2">
// //           <div className="flex items-center gap-4">
// //             <h2 className="text-lg font-medium">User Input Prompts</h2>
// //             <Button
// //               type="button"
// //               size="sm"
// //               variant="outline"
// //               onClick={addAiQuestion}
// //             >
// //               <Plus className="mr-1 h-4 w-4" />
// //               Add Question
// //             </Button>
// //           </div>
// //           <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
// //             {aiFormDataList.map((aiItem, index) => (
// //               <div key={aiItem.REF_SERIAL_NO} className="border rounded-lg p-2">
// //                 <div className="flex justify-between items-start mb-3">
// //                   <h3 className="font-medium">Input #{index + 1}</h3>
// //                   {aiFormDataList.length > 1 && (
// //                     <Button
// //                       type="button"
// //                       variant="ghost"
// //                       size="icon"
// //                       className="h-6 w-6"
// //                       onClick={() => removeAiQuestion(index)}
// //                     >
// //                       <X className="h-4 w-4" />
// //                     </Button>
// //                   )}
// //                 </div>
// //                 <div className="space-y-1">
// //                   <div>
// //                     <div className="flex items-center gap-2 mb-1">
// //                       <Label htmlFor={`refkey-${index}`}>Reference Key</Label>
// //                       <div className="flex items-center space-x-2 pt-1">
// //                         <Checkbox
// //                           id={`mandatory-${index}`}
// //                           checked={aiItem.IS_MANDATORY === "T"}
// //                           onCheckedChange={() => handleAiMandatoryChange(index)}
// //                         />
// //                         <Label htmlFor={`mandatory-${index}`} className="!m-1">
// //                           Mandatory
// //                         </Label>
// //                       </div>
// //                     </div>
// //                     <Input
// //                       id={`refkey-${index}`}
// //                       name="REF_KEY"
// //                       value={aiItem.REF_KEY}
// //                       onChange={(e) => handleAiInputChange(index, e)}
// //                       placeholder="e.g. Invoice Number"
// //                     />
// //                   </div>
// //                   <div>
// //                     <Label htmlFor={`question-${index}`}>Question *</Label>
// //                     <Input
// //                       id={`question-${index}`}
// //                       name="QUESTION_FOR_AI"
// //                       value={aiItem.QUESTION_FOR_AI}
// //                       onChange={(e) => handleAiInputChange(index, e)}
// //                       placeholder="e.g. What is the invoice number?"
// //                       required
// //                     />
// //                   </div>
// //                 </div>
// //               </div>
// //             ))}
// //           </div>
// //         </div>
// //       </div>
// //       <DialogFooter className="mt-2">
// //         <Button type="submit" disabled={isSaving}>
// //           {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
// //           {mode === "edit" ? "Update Category" : "Create Category"}
// //         </Button>
// //       </DialogFooter>
// //     </form>
// //   );
// // }


// // import { Button } from "@/components/ui/button";
// // import { DialogFooter } from "@/components/ui/dialog";
// // import { Input } from "@/components/ui/input";
// // import { Label } from "@/components/ui/label";
// // import {
// //   Select,
// //   SelectContent,
// //   SelectGroup,
// //   SelectItem,
// //   SelectLabel,
// //   SelectTrigger,
// //   SelectValue,
// // } from "@/components/ui/select";
// // import { Checkbox } from "@/components/ui/checkbox";
// // import { Textarea } from "@/components/ui/textarea";
// // import { Loader2, Plus, X } from "lucide-react";
// // import { useState, useEffect } from "react";
// // import { useToast } from "@/hooks/use-toast";
// // import type { AIQuestion, Category, Module } from "@/types";
// // import { useAuth } from "@/contexts/AuthContext";
// // import { callSoapService } from "@/api/callSoapService";


// // interface CategoryModalProps {
// //   mode: "create" | "edit";
// //   initialCategory: Category;
// //   initialAIQuestions: AIQuestion[];
// //   modules: Module[];
// //   onSave: (category: Category, aiQuestions: AIQuestion[]) => void;
// //   isSaving: boolean;
// // }

// // export function CategoryModal({
// //   mode,
// //   initialCategory,
// //   initialAIQuestions,
// //   modules,
// //   onSave,
// //   isSaving,
// // }: CategoryModalProps) {
// //   const { toast } = useToast();
// //   const [formData, setFormData] = useState<Category>(initialCategory);
// //   const [aiFormDataList, setAiFormDataList] = useState<AIQuestion[]>([]);
// //   const [refkeyToDelete, setRefkeyToDelete] = useState<string | null>(null);
// //   const { userData } = useAuth();
// //   const [nextTempId, setNextTempId] = useState(-1);

// //   // Initialize AI questions with deduplication
// //   useEffect(() => {
// //     const uniqueQuestions = initialAIQuestions.reduce<AIQuestion[]>((acc, question) => {
// //       // Skip if REF_KEY already exists (deduplication)
// //       if (acc.some(q => q.REF_KEY === question.REF_KEY)) {
// //         return acc;
// //       }
// //       acc.push(question);
// //       return acc;
// //     }, []);

// //     setAiFormDataList(uniqueQuestions);
    
// //     // Set next temp ID based on the minimum REF_SERIAL_NO from unique questions
// //     if (uniqueQuestions.length > 0) {
// //       setNextTempId(Math.min(...uniqueQuestions.map(q => q.REF_SERIAL_NO)) - 1);
// //     } else {
// //       setNextTempId(-1);
// //     }
// //   }, [initialAIQuestions]);

// //   const handleInputChange = (
// //     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
// //   ) => {
// //     const { name, value } = e.target;
// //     const sanitizedValue =
// //       name === "SEARCH_TAGS" ? value : value.replace(/[^a-zA-Z0-9\s_]/g, "");
// //     setFormData((prev) => ({ ...prev, [name]: sanitizedValue }));
// //   };

// //   const handleSelectChange = (name: string, value: string) => {
// //     setFormData((prev) => ({ ...prev, [name]: value }));
// //   };

// //   const handleAiInputChange = (
// //     index: number,
// //     e: React.ChangeEvent<HTMLInputElement>
// //   ) => {
// //     const { name, value } = e.target;
// //     const updatedList = [...aiFormDataList];
// //     updatedList[index] = { ...updatedList[index], [name]: value };
// //     setAiFormDataList(updatedList);
// //   };

// //   const handleAiMandatoryChange = (index: number) => {
// //     const updatedList = [...aiFormDataList];
// //     updatedList[index] = {
// //       ...updatedList[index],
// //       IS_MANDATORY: updatedList[index].IS_MANDATORY === "T" ? "F" : "T",
// //     };
// //     setAiFormDataList(updatedList);
// //   };

// //   const addAiQuestion = () => {
// //     setAiFormDataList([
// //       ...aiFormDataList,
// //       {
// //         REF_SERIAL_NO: nextTempId,
// //         CATEGORY_NAME: formData.CATEGORY_NAME,
// //         QUESTION_FOR_AI: "",
// //         REF_KEY: "",
// //         IS_MANDATORY: "T",
// //         QUERY_FOR_VALIDATION: "",
// //       },
// //     ]);
// //     setNextTempId((prev) => prev - 1);
// //   };

// //   const removeAiQuestion = async(aiItem: AIQuestion) => {
// // //   if (aiFormDataList.length <= 1) return;
  
// //   // Find the existing question
// //   const existingQuestion = aiFormDataList.find(
// //     (item) => item.REF_KEY === aiItem.REF_KEY
// //   );
  
// //   // Set the REF_KEY to delete
// //   if (existingQuestion) {
// //     setRefkeyToDelete(existingQuestion.REF_KEY);
// //     console.log("REF_KEY to delete", existingQuestion.REF_KEY);
// //   }
// //   try{

// //       const payload = {
// //         UserName: userData?.userEmail,
// //         DataModelName: "SYNM_DMS_DOC_CATG_QA",
// //         WhereCondition: `REF_KEY = '${refkeyToDelete}'`,
// //       };
// //        const response = await callSoapService(userData?.clientURL, "DataModel_DeleteData", payload);
// //        console.log("Response from delete", response);
// //   }
// //   catch(err){
// //     console.log("Error", err);
// //   }
// //   finally{
// //     // Remove the question by REF_KEY
// //     const updatedList = aiFormDataList.filter(
// //       (item) => item.REF_KEY !== aiItem.REF_KEY
// //     );
  
// //     console.log("Updated List", updatedList);
// //     setAiFormDataList(updatedList);
// //   }
  
// //   // Remove the question by REF_KEY
// //   const updatedList = aiFormDataList.filter(
// //     (item) => item.REF_KEY !== aiItem.REF_KEY
// //   );

// //   console.log("Updated List", updatedList);
// //   setAiFormDataList(updatedList);
// // };

// // //  const removeAiQuestion = (aiItem: AIQuestion) => {
// // //   if (aiFormDataList.length <= 1) return;
  
// // //   const existingQuestion = aiFormDataList.find(
// // //     (item) => item.REF_KEY === aiItem.REF_KEY
// // //   )
// // //   setRefkeyToDelete(existingQuestion ? existingQuestion.REF_KEY);
// // //   console.log("REF_KEY to delete", refkeyToDelete);
// // // //   console.log("Existing Question", existingQuestion);
// // //   // Remove the question by REF_KEY
// // //   const updatedList = aiFormDataList.filter(
// // //     (item) => item.REF_KEY !== aiItem.REF_KEY
// // //   );

// // //   console.log("Updated List", updatedList);
// // //   setAiFormDataList(updatedList);
// // // };

// //   const handleSubmit = (e: React.FormEvent) => {
// //     e.preventDefault();
    
// //     // Validate category name
// //     if (!formData.CATEGORY_NAME.trim()) {
// //       toast({
// //         title: "Validation Error",
// //         description: "Category Name is required",
// //         variant: "destructive",
// //       });
// //       return;
// //     }

// //     // Validate AI questions
// //     const hasEmptyQuestions = aiFormDataList.some(
// //       (question) => !question.QUESTION_FOR_AI.trim() || !question.REF_KEY.trim()
// //     );

// //     if (hasEmptyQuestions) {
// //       toast({
// //         title: "Validation Error",
// //         description: "All AI questions must have both Reference Key and Question filled out",
// //         variant: "destructive",
// //       });
// //       return;
// //     }

// //     // Check for duplicate REF_KEY values
// //     const refKeys = aiFormDataList.map(q => q.REF_KEY);
// //     const hasDuplicates = new Set(refKeys).size !== refKeys.length;
    
// //     if (hasDuplicates) {
// //       toast({
// //         title: "Validation Error",
// //         description: "Reference Keys must be unique across all questions",
// //         variant: "destructive",
// //       });
// //       return;
// //     }

// //     // Filter out questions with empty REF_KEY (newly added but not filled)
// //     const validAIQuestions = aiFormDataList.filter(
// //       (question) => question.REF_KEY.trim() !== ""
// //     );

// //     onSave(formData, validAIQuestions);
// //   };

// //   return (
// //     <form
// //       onSubmit={handleSubmit}
// //       className="flex flex-col max-h-[95vh] overflow-y-auto"
// //     >
// //       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
// //         <div className="space-y-2 col-span-1 p-1">
// //           <h1 className="text-lg font-medium">
// //             {mode === "edit" ? "Edit" : "Create"} Category
// //           </h1>
// //           <h6 className="text-sm text-muted-foreground mb-4">
// //             Configure category settings
// //           </h6>
// //           <div className="space-y-1">
// //             <Label htmlFor="CATEGORY_NAME">Category Name *</Label>
// //             <Input
// //               id="CATEGORY_NAME"
// //               name="CATEGORY_NAME"
// //               value={formData.CATEGORY_NAME}
// //               onChange={handleInputChange}
// //               required
// //             />
// //           </div>
// //           <div className="space-y-1">
// //             <Label htmlFor="DISPLAY_NAME">Display Name *</Label>
// //             <Input
// //               id="DISPLAY_NAME"
// //               name="DISPLAY_NAME"
// //               value={formData.DISPLAY_NAME}
// //               onChange={handleInputChange}
// //               required
// //             />
// //           </div>
// //           <div className="space-y-1">
// //             <Label htmlFor="MODULE_NAME">Module Name *</Label>
// //             <Select
// //               value={formData.MODULE_NAME}
// //               onValueChange={(value) =>
// //                 handleSelectChange("MODULE_NAME", value)
// //               }
// //             >
// //               <SelectTrigger>
// //                 <SelectValue placeholder="Select a module" />
// //               </SelectTrigger>
// //               <SelectContent>
// //                 <SelectGroup>
// //                   <SelectLabel>Modules</SelectLabel>
// //                   {modules.map((module) => (
// //                     <SelectItem
// //                       key={module.MODULE_NAME}
// //                       value={module.MODULE_NAME}
// //                     >
// //                       {module.MODULE_NAME}
// //                     </SelectItem>
// //                   ))}
// //                 </SelectGroup>
// //               </SelectContent>
// //             </Select>
// //           </div>
// //           <div className="space-y-1">
// //             <Label htmlFor="SEARCH_TAGS">Search Tags</Label>
// //             <Textarea
// //               id="SEARCH_TAGS"
// //               name="SEARCH_TAGS"
// //               value={formData.SEARCH_TAGS}
// //               onChange={handleInputChange}
// //               placeholder="Enter comma-separated search tags"
// //             />
// //             <p className="text-xs text-muted-foreground">
// //               Use commas to separate tags (e.g., invoice, bill) to enhance AI
// //               analysis.
// //             </p>
// //           </div>
// //         </div>
// //         <div className="space-y-2 col-span-2">
// //           <div className="flex items-center gap-4">
// //             <h2 className="text-lg font-medium">User Input Prompts</h2>
// //             <Button
// //               type="button"
// //               size="sm"
// //               variant="outline"
// //               onClick={addAiQuestion}
// //             >
// //               <Plus className="mr-1 h-4 w-4" />
// //               Add Question
// //             </Button>
// //           </div>
// //           <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
// //             {aiFormDataList.map((aiItem, index) => (
// //               // <div key={`${aiItem.REF_SERIAL_NO}-${aiItem.REF_KEY}`} className="border rounded-lg p-2">
// //               <div key={aiItem.REF_SERIAL_NO} className="border rounded-lg p-2">
// //                 <div className="flex justify-between items-start mb-3">
// //                   <h3 className="font-medium">Input #{index + 1}</h3>
// //                   {aiFormDataList.length > 0 && (
// //                     <Button
// //                       type="button"
// //                       variant="ghost"
// //                       size="icon"
// //                       className="h-6 w-6"
// //                       onClick={() => removeAiQuestion(aiItem)}
// //                     >
// //                       <X className="h-4 w-4" />
// //                     </Button>
// //                   )}
// //                 </div>
// //                 <div className="space-y-1">
// //                   <div>
// //                     <div className="flex items-center gap-2 mb-1">
// //                       <Label htmlFor={`refkey-${index}`}>Reference Key *</Label>
// //                       <div className="flex items-center space-x-2 pt-1">
// //                         <Checkbox
// //                           id={`mandatory-${index}`}
// //                           checked={aiItem.IS_MANDATORY === "T"}
// //                           onCheckedChange={() => handleAiMandatoryChange(index)}
// //                         />
// //                         <Label htmlFor={`mandatory-${index}`} className="!m-1">
// //                           Mandatory
// //                         </Label>
// //                       </div>
// //                     </div>
// //                     <Input
// //                       id={`refkey-${index}`}
// //                       name="REF_KEY"
// //                       value={aiItem.REF_KEY}
// //                       onChange={(e) => handleAiInputChange(index, e)}
// //                       placeholder="e.g. Invoice Number"
// //                       required
// //                     />
// //                   </div>
// //                   <div>
// //                     <Label htmlFor={`question-${index}`}>Question *</Label>
// //                     <Input
// //                       id={`question-${index}`}
// //                       name="QUESTION_FOR_AI"
// //                       value={aiItem.QUESTION_FOR_AI}
// //                       onChange={(e) => handleAiInputChange(index, e)}
// //                       placeholder="e.g. What is the invoice number?"
// //                       required
// //                     />
// //                   </div>
// //                 </div>
// //               </div>
// //             ))}
// //           </div>
// //         </div>
// //       </div>
// //       <DialogFooter className="mt-2">
// //         <Button type="submit" disabled={isSaving}>
// //           {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
// //           {mode === "edit" ? "Update Category" : "Create Category"}
// //         </Button>
// //       </DialogFooter>
// //     </form>
// //   );
// // }

// import { Button } from "@/components/ui/button";
// import { DialogFooter } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectGroup,
//   SelectItem,
//   SelectLabel,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Loader2,
//   Plus,
//   X,
//   HelpCircle,
//   AlertCircle,
//   FileText,
//   Hash,
//   Tag,
//   FolderOpen,
// } from "lucide-react";
// import { useState, useEffect } from "react";
// import { useToast } from "@/hooks/use-toast";
// import type { AIQuestion, Category, Module } from "@/types";
// import { useAuth } from "@/contexts/AuthContext";
// import { callSoapService } from "@/api/callSoapService";
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from "@/components/ui/tooltip";
// import { Badge } from "@/components/ui/badge";
// import { motion, AnimatePresence } from "framer-motion";

// interface CategoryModalProps {
//   mode: "create" | "edit";
//   initialCategory: Category;
//   initialAIQuestions: AIQuestion[];
//   modules: Module[];
//   onSave: (category: Category, aiQuestions: AIQuestion[]) => void;
//   isSaving: boolean;
// }

// export function CategoryModal({
//   mode,
//   initialCategory,
//   initialAIQuestions,
//   modules,
//   onSave,
//   isSaving,
// }: CategoryModalProps) {
//   const { toast } = useToast();
//   const [formData, setFormData] = useState<Category>(initialCategory);
//   const [aiFormDataList, setAiFormDataList] = useState<AIQuestion[]>([]);
//   const [refkeyToDelete, setRefkeyToDelete] = useState<string | null>(null);
//   const { userData } = useAuth();
//   const [nextTempId, setNextTempId] = useState(-1);
//   const [isDeleting, setIsDeleting] = useState(false);

//   // Initialize AI questions with deduplication
//   useEffect(() => {
//     const uniqueQuestions = initialAIQuestions.reduce<AIQuestion[]>((acc, question) => {
//       if (acc.some(q => q.REF_KEY === question.REF_KEY)) {
//         return acc;
//       }
//       acc.push(question);
//       return acc;
//     }, []);

//     setAiFormDataList(uniqueQuestions);
    
//     if (uniqueQuestions.length > 0) {
//       setNextTempId(Math.min(...uniqueQuestions.map(q => q.REF_SERIAL_NO)) - 1);
//     } else {
//       setNextTempId(-1);
//     }
//   }, [initialAIQuestions]);

//   const handleInputChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) => {
//     const { name, value } = e.target;
//     const sanitizedValue =
//       name === "SEARCH_TAGS" ? value : value.replace(/[^a-zA-Z0-9\s_]/g, "");
//     setFormData((prev) => ({ ...prev, [name]: sanitizedValue }));
//   };

//   const handleSelectChange = (name: string, value: string) => {
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleAiInputChange = (
//     index: number,
//     e: React.ChangeEvent<HTMLInputElement>
//   ) => {
//     const { name, value } = e.target;
//     const updatedList = [...aiFormDataList];
//     updatedList[index] = { ...updatedList[index], [name]: value };
//     setAiFormDataList(updatedList);
//   };

//   const handleAiMandatoryChange = (index: number) => {
//     const updatedList = [...aiFormDataList];
//     updatedList[index] = {
//       ...updatedList[index],
//       IS_MANDATORY: updatedList[index].IS_MANDATORY === "T" ? "F" : "T",
//     };
//     setAiFormDataList(updatedList);
//   };

//   const addAiQuestion = () => {
//     setAiFormDataList([
//       ...aiFormDataList,
//       {
//         REF_SERIAL_NO: nextTempId,
//         CATEGORY_NAME: formData.CATEGORY_NAME,
//         QUESTION_FOR_AI: "",
//         REF_KEY: "",
//         IS_MANDATORY: "T",
//         QUERY_FOR_VALIDATION: "",
//       },
//     ]);
//     setNextTempId((prev) => prev - 1);
//   };

//   const removeAiQuestion = async (aiItem: AIQuestion) => {
//     if (aiFormDataList.length <= 0) return;
    
//     const existingQuestion = aiFormDataList.find(
//       (item) => item.REF_KEY === aiItem.REF_KEY
//     );
    
//     if (existingQuestion && existingQuestion.REF_KEY) {
//       setRefkeyToDelete(existingQuestion.REF_KEY);
//       setIsDeleting(true);
      
//       try {
//         const payload = {
//           UserName: userData?.userEmail,
//           DataModelName: "SYNM_DMS_DOC_CATG_QA",
//           WhereCondition: `REF_KEY = '${existingQuestion.REF_KEY}'`,
//         };
//         await callSoapService(userData?.clientURL, "DataModel_DeleteData", payload);
        
//         toast({
//           title: "Question Removed",
//           description: "AI question has been deleted successfully",
//         });
//       } catch (err) {
//         console.error("Delete Error", err);
//         toast({
//           title: "Error",
//           description: "Failed to delete question from server",
//           variant: "destructive",
//         });
//       } finally {
//         const updatedList = aiFormDataList.filter(
//           (item) => item.REF_KEY !== aiItem.REF_KEY
//         );
//         setAiFormDataList(updatedList);
//         setIsDeleting(false);
//         setRefkeyToDelete(null);
//       }
//     } else {
//       // For newly added questions without REF_KEY
//       const updatedList = aiFormDataList.filter(
//         (item) => item.REF_SERIAL_NO !== aiItem.REF_SERIAL_NO
//       );
//       setAiFormDataList(updatedList);
//     }
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
    
//     if (!formData.CATEGORY_NAME.trim()) {
//       toast({
//         title: "Validation Error",
//         description: "Category Name is required",
//         variant: "destructive",
//       });
//       return;
//     }

//     const hasEmptyQuestions = aiFormDataList.some(
//       (question) => !question.QUESTION_FOR_AI.trim() || !question.REF_KEY.trim()
//     );

//     if (hasEmptyQuestions) {
//       toast({
//         title: "Validation Error",
//         description: "All AI questions must have both Reference Key and Question filled out",
//         variant: "destructive",
//       });
//       return;
//     }

//     const refKeys = aiFormDataList.map(q => q.REF_KEY);
//     const hasDuplicates = new Set(refKeys).size !== refKeys.length;
    
//     if (hasDuplicates) {
//       toast({
//         title: "Validation Error",
//         description: "Reference Keys must be unique across all questions",
//         variant: "destructive",
//       });
//       return;
//     }

//     const validAIQuestions = aiFormDataList.filter(
//       (question) => question.REF_KEY.trim() !== ""
//     );

//     onSave(formData, validAIQuestions);
//   };

//   return (
//     <form
//       onSubmit={handleSubmit}
//       className="flex flex-col max-h-[95vh] overflow-hidden"
//     >
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-1 overflow-y-auto flex-1">
//         {/* Left Column - Category Details */}
//         <motion.div 
//           initial={{ opacity: 0, x: -20 }}
//           animate={{ opacity: 1, x: 0 }}
//           transition={{ duration: 0.3 }}
//           className="space-y-6 col-span-1"
//         >
//           <div className="space-y-2">
//             <div className="flex items-center gap-2">
//               <FolderOpen className="h-5 w-5 text-primary" />
//               <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
//                 {mode === "edit" ? "Edit Category" : "Create New Category"}
//               </h1>
//               <Badge variant={mode === "edit" ? "secondary" : "default"} className="ml-2">
//                 {mode === "edit" ? "Edit Mode" : "New"}
//               </Badge>
//             </div>
//             <p className="text-sm text-muted-foreground">
//               Configure category settings and AI-powered document processing rules
//             </p>
//           </div>

//           <div className="space-y-6 p-4 rounded-xl border bg-gradient-to-br from-background to-muted/20 shadow-sm">
//             <div className="space-y-4">
//               <div className="space-y-2">
//                 <div className="flex items-center gap-2">
//                   <Label htmlFor="CATEGORY_NAME" className="text-base font-semibold">
//                     Category Name *
//                   </Label>
//                   <TooltipProvider>
//                     <Tooltip>
//                       <TooltipTrigger>
//                         <HelpCircle className="h-4 w-4 text-muted-foreground" />
//                       </TooltipTrigger>
//                       <TooltipContent>
//                         <p>Unique identifier for this category</p>
//                       </TooltipContent>
//                     </Tooltip>
//                   </TooltipProvider>
//                 </div>
//                 <Input
//                   id="CATEGORY_NAME"
//                   name="CATEGORY_NAME"
//                   value={formData.CATEGORY_NAME}
//                   onChange={handleInputChange}
//                   required
//                   className="h-11 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
//                   placeholder="e.g., Invoices"
//                 />
//               </div>

//               <div className="space-y-2">
//                 <div className="flex items-center gap-2">
//                   <Label htmlFor="DISPLAY_NAME" className="text-base font-semibold">
//                     Display Name *
//                   </Label>
//                 </div>
//                 <Input
//                   id="DISPLAY_NAME"
//                   name="DISPLAY_NAME"
//                   value={formData.DISPLAY_NAME}
//                   onChange={handleInputChange}
//                   required
//                   className="h-11 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
//                   placeholder="User-friendly display name"
//                 />
//               </div>

//               <div className="space-y-2">
//                 <div className="flex items-center gap-2">
//                   <Label htmlFor="MODULE_NAME" className="text-base font-semibold">
//                     Module Name *
//                   </Label>
//                 </div>
//                 <Select
//                   value={formData.MODULE_NAME}
//                   onValueChange={(value) => handleSelectChange("MODULE_NAME", value)}
//                 >
//                   <SelectTrigger className="h-11 transition-all duration-200">
//                     <SelectValue placeholder="Select a module" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectGroup>
//                       <SelectLabel className="text-primary">Available Modules</SelectLabel>
//                       {modules.map((module) => (
//                         <SelectItem
//                           key={module.MODULE_NAME}
//                           value={module.MODULE_NAME}
//                           className="transition-all hover:bg-primary/10 cursor-pointer"
//                         >
//                           <div className="flex items-center gap-2">
//                             <FileText className="h-4 w-4" />
//                             {module.MODULE_NAME}
//                           </div>
//                         </SelectItem>
//                       ))}
//                     </SelectGroup>
//                   </SelectContent>
//                 </Select>
//               </div>

//               <div className="space-y-2">
//                 <div className="flex items-center gap-2">
//                   <Label htmlFor="SEARCH_TAGS" className="text-base font-semibold">
//                     Search Tags
//                   </Label>
//                   <Tag className="h-4 w-4 text-muted-foreground" />
//                 </div>
//                 <Textarea
//                   id="SEARCH_TAGS"
//                   name="SEARCH_TAGS"
//                   value={formData.SEARCH_TAGS}
//                   onChange={handleInputChange}
//                   placeholder="invoice, bill, receipt, payment (comma-separated)"
//                   className="min-h-[100px] transition-all duration-200 focus:ring-2 focus:ring-primary/20 resize-none"
//                 />
//                 <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/30">
//                   <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
//                   <p className="text-xs text-muted-foreground">
//                     These tags help AI identify relevant documents. Use commas to separate multiple tags.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         {/* Right Column - AI Questions */}
//         <motion.div 
//           initial={{ opacity: 0, x: 20 }}
//           animate={{ opacity: 1, x: 0 }}
//           transition={{ duration: 0.3, delay: 0.1 }}
//           className="space-y-6 col-span-2"
//         >
//           <div className="space-y-4">
//             <div className="flex items-center justify-between">
//               <div className="space-y-1">
//                 <h2 className="text-2xl font-bold flex items-center gap-2">
//                   <Hash className="h-6 w-6 text-primary" />
//                   AI Input Prompts
//                 </h2>
//                 <p className="text-sm text-muted-foreground">
//                   Define questions for AI to extract data from documents
//                 </p>
//               </div>
//               <Button
//                 type="button"
//                 size="lg"
//                 variant="default"
//                 onClick={addAiQuestion}
//                 className="gap-2 shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105"
//               >
//                 <Plus className="h-5 w-5" />
//                 Add Question
//               </Button>
//             </div>

//             <AnimatePresence>
//               {aiFormDataList.length === 0 ? (
//                 <motion.div 
//                   initial={{ opacity: 0, scale: 0.95 }}
//                   animate={{ opacity: 1, scale: 1 }}
//                   className="flex flex-col items-center justify-center p-12 rounded-xl border-2 border-dashed border-muted-foreground/20 bg-gradient-to-b from-background to-muted/10"
//                 >
//                   <div className="rounded-full bg-primary/10 p-4 mb-4">
//                     <FileText className="h-12 w-12 text-primary/60" />
//                   </div>
//                   <h3 className="text-lg font-semibold mb-2">No Questions Added</h3>
//                   <p className="text-sm text-muted-foreground text-center mb-6">
//                     Add your first AI question to start extracting data from documents
//                   </p>
//                   <Button
//                     type="button"
//                     variant="outline"
//                     onClick={addAiQuestion}
//                     className="gap-2"
//                   >
//                     <Plus className="h-4 w-4" />
//                     Create First Question
//                   </Button>
//                 </motion.div>
//               ) : (
//                 <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
//                   <AnimatePresence mode="popLayout">
//                     {aiFormDataList.map((aiItem, index) => (
//                       <motion.div
//                         key={aiItem.REF_SERIAL_NO}
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         exit={{ opacity: 0, x: -100 }}
//                         transition={{ duration: 0.2 }}
//                         layout
//                         className="group relative border rounded-xl p-5 bg-gradient-to-br from-background to-muted/5 hover:from-primary/5 hover:to-background transition-all duration-300 hover:shadow-lg hover:border-primary/30"
//                       >
//                         <div className="absolute -top-2 -right-2">
//                           <Badge variant="secondary" className="font-mono">
//                             #{index + 1}
//                           </Badge>
//                         </div>
                        
//                         <div className="flex justify-between items-start mb-4">
//                           <div className="flex items-center gap-2">
//                             <div className="rounded-lg bg-primary/10 p-2">
//                               <Hash className="h-5 w-5 text-primary" />
//                             </div>
//                             <div>
//                               <h3 className="font-semibold text-lg">Input Field</h3>
//                               <p className="text-xs text-muted-foreground">
//                                 Question {index + 1} of {aiFormDataList.length}
//                               </p>
//                             </div>
//                           </div>
//                           <Button
//                             type="button"
//                             variant="ghost"
//                             size="icon"
//                             className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-destructive/10 hover:text-destructive"
//                             onClick={() => removeAiQuestion(aiItem)}
//                             disabled={isDeleting && refkeyToDelete === aiItem.REF_KEY}
//                           >
//                             {isDeleting && refkeyToDelete === aiItem.REF_KEY ? (
//                               <Loader2 className="h-4 w-4 animate-spin" />
//                             ) : (
//                               <X className="h-4 w-4" />
//                             )}
//                           </Button>
//                         </div>

//                         <div className="space-y-4">
//                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                             <div className="space-y-2">
//                               <div className="flex items-center justify-between">
//                                 <Label htmlFor={`refkey-${index}`} className="font-medium">
//                                   Reference Key *
//                                 </Label>
//                                 <TooltipProvider>
//                                   <Tooltip>
//                                     <TooltipTrigger>
//                                       <HelpCircle className="h-3 w-3 text-muted-foreground" />
//                                     </TooltipTrigger>
//                                     <TooltipContent>
//                                       <p>Unique identifier for this data field</p>
//                                     </TooltipContent>
//                                   </Tooltip>
//                                 </TooltipProvider>
//                               </div>
//                               <Input
//                                 id={`refkey-${index}`}
//                                 name="REF_KEY"
//                                 value={aiItem.REF_KEY}
//                                 onChange={(e) => handleAiInputChange(index, e)}
//                                 placeholder="invoice_number, customer_name, etc."
//                                 className="transition-all duration-200 focus:ring-2 focus:ring-primary/20 font-mono"
//                                 required
//                               />
//                             </div>

//                             <div className="space-y-3">
//                               <div className="flex items-center justify-between">
//                                 <Label className="font-medium">Field Settings</Label>
//                               </div>
//                               <div className="flex items-center space-x-3 p-3 rounded-lg bg-muted/30">
//                                 <Checkbox
//                                   id={`mandatory-${index}`}
//                                   checked={aiItem.IS_MANDATORY === "T"}
//                                   onCheckedChange={() => handleAiMandatoryChange(index)}
//                                   className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
//                                 />
//                                 <div className="flex-1">
//                                   <Label htmlFor={`mandatory-${index}`} className="font-medium cursor-pointer">
//                                     Mandatory Field
//                                   </Label>
//                                   <p className="text-xs text-muted-foreground">
//                                     User must provide this information
//                                   </p>
//                                 </div>
//                                 <Badge variant={aiItem.IS_MANDATORY === "T" ? "default" : "outline"}>
//                                   {aiItem.IS_MANDATORY === "T" ? "Required" : "Optional"}
//                                 </Badge>
//                               </div>
//                             </div>
//                           </div>

//                           <div className="space-y-2">
//                             <div className="flex items-center justify-between">
//                               <Label htmlFor={`question-${index}`} className="font-medium">
//                                 AI Question *
//                               </Label>
//                             </div>
//                             <Input
//                               id={`question-${index}`}
//                               name="QUESTION_FOR_AI"
//                               value={aiItem.QUESTION_FOR_AI}
//                               onChange={(e) => handleAiInputChange(index, e)}
//                               placeholder="What is the invoice number? Who is the customer? etc."
//                               className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
//                               required
//                             />
//                             <p className="text-xs text-muted-foreground">
//                               This question will be used by AI to extract information from documents
//                             </p>
//                           </div>
//                         </div>
//                       </motion.div>
//                     ))}
//                   </AnimatePresence>
//                 </div>
//               )}
//             </AnimatePresence>

//             {aiFormDataList.length > 0 && (
//               <motion.div 
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-primary/5 to-primary/10 border"
//               >
//                 <div className="flex items-center gap-3">
//                   <div className="rounded-full bg-primary/20 p-2">
//                     <FileText className="h-5 w-5 text-primary" />
//                   </div>
//                   <div>
//                     <p className="font-medium">{aiFormDataList.length} AI Question{aiFormDataList.length !== 1 ? 's' : ''} Configured</p>
//                     <p className="text-sm text-muted-foreground">
//                       {aiFormDataList.filter(q => q.IS_MANDATORY === "T").length} mandatory,{" "}
//                       {aiFormDataList.filter(q => q.IS_MANDATORY === "F").length} optional
//                     </p>
//                   </div>
//                 </div>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   onClick={addAiQuestion}
//                   className="gap-2"
//                 >
//                   <Plus className="h-4 w-4" />
//                   Add Another
//                 </Button>
//               </motion.div>
//             )}
//           </div>
//         </motion.div>
//       </div>

//       {/* Footer */}
//       <DialogFooter className="mt-8 p-4 border-t bg-gradient-to-r from-background to-muted/5">
//         <div className="flex items-center justify-between w-full">
//           <div className="flex items-center gap-2 text-sm text-muted-foreground">
//             <AlertCircle className="h-4 w-4" />
//             <span>Fields marked with * are required</span>
//           </div>
//           <Button 
//             type="submit" 
//             disabled={isSaving}
//             className="px-8 h-11 text-base font-medium gap-2 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
//             size="lg"
//           >
//             {isSaving ? (
//               <>
//                 <Loader2 className="mr-2 h-5 w-5 animate-spin" />
//                 Processing...
//               </>
//             ) : mode === "edit" ? (
//               "Update Category"
//             ) : (
//               "Create Category"
//             )}
//           </Button>
//         </div>
//       </DialogFooter>
//     </form>
//   );
// }

// import { Button } from "@/components/ui/button";
// import { DialogFooter } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectGroup,
//   SelectItem,
//   SelectLabel,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Loader2,
//   Plus,
//   X,
//   HelpCircle,
//   AlertCircle,
//   FileText,
//   Hash,
//   Tag,
//   FolderOpen,
// } from "lucide-react";
// import { useState, useEffect } from "react";
// import { useToast } from "@/hooks/use-toast";
// import type { AIQuestion, Category, Module } from "@/types";
// import { useAuth } from "@/contexts/AuthContext";
// import { callSoapService } from "@/api/callSoapService";
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from "@/components/ui/tooltip";
// import { Badge } from "@/components/ui/badge";

// interface CategoryModalProps {
//   mode: "create" | "edit";
//   initialCategory: Category;
//   initialAIQuestions: AIQuestion[];
//   modules: Module[];
//   onSave: (category: Category, aiQuestions: AIQuestion[]) => void;
//   isSaving: boolean;
// }

// export function CategoryModal({
//   mode,
//   initialCategory,
//   initialAIQuestions,
//   modules,
//   onSave,
//   isSaving,
// }: CategoryModalProps) {
//   const { toast } = useToast();
//   const [formData, setFormData] = useState<Category>(initialCategory);
//   const [aiFormDataList, setAiFormDataList] = useState<AIQuestion[]>([]);
//   const [refkeyToDelete, setRefkeyToDelete] = useState<string | null>(null);
//   const { userData } = useAuth();
//   const [nextTempId, setNextTempId] = useState(-1);
//   const [isDeleting, setIsDeleting] = useState(false);

//   // Initialize AI questions with deduplication
//   useEffect(() => {
//     const uniqueQuestions = initialAIQuestions.reduce<AIQuestion[]>((acc, question) => {
//       if (acc.some(q => q.REF_KEY === question.REF_KEY)) {
//         return acc;
//       }
//       acc.push(question);
//       return acc;
//     }, []);

//     setAiFormDataList(uniqueQuestions);
    
//     if (uniqueQuestions.length > 0) {
//       setNextTempId(Math.min(...uniqueQuestions.map(q => q.REF_SERIAL_NO)) - 1);
//     } else {
//       setNextTempId(-1);
//     }
//   }, [initialAIQuestions]);

//   const handleInputChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) => {
//     const { name, value } = e.target;
//     const sanitizedValue =
//       name === "SEARCH_TAGS" ? value : value.replace(/[^a-zA-Z0-9\s_]/g, "");
//     setFormData((prev) => ({ ...prev, [name]: sanitizedValue }));
//   };

//   const handleSelectChange = (name: string, value: string) => {
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleAiInputChange = (
//     index: number,
//     e: React.ChangeEvent<HTMLInputElement>
//   ) => {
//     const { name, value } = e.target;
//     const updatedList = [...aiFormDataList];
//     updatedList[index] = { ...updatedList[index], [name]: value };
//     setAiFormDataList(updatedList);
//   };

//   const handleAiMandatoryChange = (index: number) => {
//     const updatedList = [...aiFormDataList];
//     updatedList[index] = {
//       ...updatedList[index],
//       IS_MANDATORY: updatedList[index].IS_MANDATORY === "T" ? "F" : "T",
//     };
//     setAiFormDataList(updatedList);
//   };

//   const addAiQuestion = () => {
//     setAiFormDataList([
//       ...aiFormDataList,
//       {
//         REF_SERIAL_NO: nextTempId,
//         CATEGORY_NAME: formData.CATEGORY_NAME,
//         QUESTION_FOR_AI: "",
//         REF_KEY: "",
//         IS_MANDATORY: "T",
//         QUERY_FOR_VALIDATION: "",
//       },
//     ]);
//     setNextTempId((prev) => prev - 1);
//   };

//   const removeAiQuestion = async (aiItem: AIQuestion) => {
//     if (aiFormDataList.length <= 0) return;
    
//     const existingQuestion = aiFormDataList.find(
//       (item) => item.REF_KEY === aiItem.REF_KEY
//     );
    
//     if (existingQuestion && existingQuestion.REF_KEY) {
//       setRefkeyToDelete(existingQuestion.REF_KEY);
//       setIsDeleting(true);
      
//       try {
//         const payload = {
//           UserName: userData?.userEmail,
//           DataModelName: "SYNM_DMS_DOC_CATG_QA",
//           WhereCondition: `REF_KEY = '${existingQuestion.REF_KEY}'`,
//         };
//         await callSoapService(userData?.clientURL, "DataModel_DeleteData", payload);
        
//         toast({
//           title: "Question Removed",
//           description: "AI question deleted successfully",
//         });
//       } catch (err) {
//         console.error("Delete Error", err);
//         toast({
//           title: "Error",
//           description: "Failed to delete question",
//           variant: "destructive",
//         });
//       } finally {
//         const updatedList = aiFormDataList.filter(
//           (item) => item.REF_KEY !== aiItem.REF_KEY
//         );
//         setAiFormDataList(updatedList);
//         setIsDeleting(false);
//         setRefkeyToDelete(null);
//       }
//     } else {
//       const updatedList = aiFormDataList.filter(
//         (item) => item.REF_SERIAL_NO !== aiItem.REF_SERIAL_NO
//       );
//       setAiFormDataList(updatedList);
//     }
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
    
//     if (!formData.CATEGORY_NAME.trim()) {
//       toast({
//         title: "Validation Error",
//         description: "Category Name is required",
//         variant: "destructive",
//       });
//       return;
//     }

//     const hasEmptyQuestions = aiFormDataList.some(
//       (question) => !question.QUESTION_FOR_AI.trim() || !question.REF_KEY.trim()
//     );

//     if (hasEmptyQuestions) {
//       toast({
//         title: "Validation Error",
//         description: "All AI questions must have both Reference Key and Question filled",
//         variant: "destructive",
//       });
//       return;
//     }

//     const refKeys = aiFormDataList.map(q => q.REF_KEY);
//     const hasDuplicates = new Set(refKeys).size !== refKeys.length;
    
//     if (hasDuplicates) {
//       toast({
//         title: "Validation Error",
//         description: "Reference Keys must be unique",
//         variant: "destructive",
//       });
//       return;
//     }

//     const validAIQuestions = aiFormDataList.filter(
//       (question) => question.REF_KEY.trim() !== ""
//     );

//     onSave(formData, validAIQuestions);
//   };

//   return (
//     <form
//       onSubmit={handleSubmit}
//       className="flex flex-col h-full"
//     >
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-0 flex-1 overflow-hidden">
//         {/* Left Column - Category Details */}
//         <div className="space-y-3 col-span-1">
//           <div className="space-y-1.5">
//             <div className="flex items-center gap-1.5">
//               <FolderOpen className="h-4 w-4 text-primary" />
//               <h1 className="text-base font-semibold">
//                 {mode === "edit" ? "Edit Category" : "Create Category"}
//               </h1>
//               <Badge variant={mode === "edit" ? "secondary" : "default"} className="text-[10px] h-5">
//                 {mode === "edit" ? "Edit" : "New"}
//               </Badge>
//             </div>
//             <p className="text-xs text-muted-foreground">
//               Configure category settings and AI rules
//             </p>
//           </div>

//           <div className="space-y-3 p-3 rounded-lg border">
//             <div className="space-y-2.5">
//               <div className="space-y-1">
//                 <div className="flex items-center gap-1">
//                   <Label htmlFor="CATEGORY_NAME" className="text-xs font-medium">
//                     Category Name *
//                   </Label>
//                   <TooltipProvider>
//                     <Tooltip>
//                       <TooltipTrigger>
//                         <HelpCircle className="h-3 w-3 text-muted-foreground" />
//                       </TooltipTrigger>
//                       <TooltipContent className="text-xs">
//                         <p>Unique identifier for this category</p>
//                       </TooltipContent>
//                     </Tooltip>
//                   </TooltipProvider>
//                 </div>
//                 <Input
//                   id="CATEGORY_NAME"
//                   name="CATEGORY_NAME"
//                   value={formData.CATEGORY_NAME}
//                   onChange={handleInputChange}
//                   required
//                   className="h-8 text-sm"
//                   placeholder="e.g., Invoices"
//                 />
//               </div>

//               <div className="space-y-1">
//                 <Label htmlFor="DISPLAY_NAME" className="text-xs font-medium">
//                   Display Name *
//                 </Label>
//                 <Input
//                   id="DISPLAY_NAME"
//                   name="DISPLAY_NAME"
//                   value={formData.DISPLAY_NAME}
//                   onChange={handleInputChange}
//                   required
//                   className="h-8 text-sm"
//                   placeholder="User-friendly display name"
//                 />
//               </div>

//               <div className="space-y-1">
//                 <Label htmlFor="MODULE_NAME" className="text-xs font-medium">
//                   Module Name *
//                 </Label>
//                 <Select
//                   value={formData.MODULE_NAME}
//                   onValueChange={(value) => handleSelectChange("MODULE_NAME", value)}
//                 >
//                   <SelectTrigger className="h-8 text-sm">
//                     <SelectValue placeholder="Select module" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectGroup>
//                       <SelectLabel className="text-xs">Modules</SelectLabel>
//                       {modules.map((module) => (
//                         <SelectItem
//                           key={module.MODULE_NAME}
//                           value={module.MODULE_NAME}
//                           className="text-sm"
//                         >
//                           <div className="flex items-center gap-1.5">
//                             <FileText className="h-3 w-3" />
//                             {module.MODULE_NAME}
//                           </div>
//                         </SelectItem>
//                       ))}
//                     </SelectGroup>
//                   </SelectContent>
//                 </Select>
//               </div>

//               <div className="space-y-1">
//                 <div className="flex items-center gap-1">
//                   <Label htmlFor="SEARCH_TAGS" className="text-xs font-medium">
//                     Search Tags
//                   </Label>
//                   <Tag className="h-3 w-3 text-muted-foreground" />
//                 </div>
//                 <Textarea
//                   id="SEARCH_TAGS"
//                   name="SEARCH_TAGS"
//                   value={formData.SEARCH_TAGS}
//                   onChange={handleInputChange}
//                   placeholder="invoice, bill, receipt"
//                   className="min-h-[60px] text-sm resize-none"
//                 />
//                 <div className="flex items-start gap-1 p-1.5 rounded bg-muted/20">
//                   <AlertCircle className="h-3 w-3 text-muted-foreground mt-0.5 flex-shrink-0" />
//                   <p className="text-[10px] text-muted-foreground leading-tight">
//                     Comma-separated tags to help AI identify documents
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Right Column - AI Questions */}
//         <div className="space-y-3 col-span-2">
//           <div className="space-y-2">
//             <div className="flex items-center justify-between">
//               <div className="space-y-0.5">
//                 <h2 className="text-base font-semibold flex items-center gap-1.5">
//                   <Hash className="h-4 w-4 text-primary" />
//                   AI Input Prompts
//                 </h2>
//                 <p className="text-xs text-muted-foreground">
//                   Define AI questions for data extraction
//                 </p>
//               </div>
//               <Button
//                 type="button"
//                 size="sm"
//                 variant="default"
//                 onClick={addAiQuestion}
//                 className="gap-1 h-7 text-xs"
//               >
//                 <Plus className="h-3 w-3" />
//                 Add Question
//               </Button>
//             </div>

//             {aiFormDataList.length === 0 ? (
//               <div className="flex flex-col items-center justify-center p-4 rounded-lg border-2 border-dashed border-muted-foreground/20 bg-muted/5">
//                 <div className="rounded-full bg-primary/10 p-2 mb-2">
//                   <FileText className="h-4 w-4 text-primary/60" />
//                 </div>
//                 <h3 className="text-sm font-medium mb-1">No Questions Added</h3>
//                 <p className="text-xs text-muted-foreground text-center mb-3">
//                   Add AI questions to extract data from documents
//                 </p>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   size="sm"
//                   onClick={addAiQuestion}
//                   className="gap-1 text-xs h-6"
//                 >
//                   <Plus className="h-3 w-3" />
//                   Add Question
//                 </Button>
//               </div>
//             ) : (
//               <div className="space-y-2 max-h-[calc(100vh-40vh)] overflow-y-auto pr-1">
//                 {aiFormDataList.map((aiItem, index) => (
//                   <div
//                     key={aiItem.REF_SERIAL_NO}
//                     className="border rounded-lg p-2.5 bg-card hover:bg-accent/5 transition-colors"
//                   >
//                     <div className="flex justify-between items-start mb-2">
//                       <div className="flex items-center gap-1.5">
//                         <div className="rounded bg-primary/10 p-1">
//                           <Hash className="h-3 w-3 text-primary" />
//                         </div>
//                         <div>
//                           <h3 className="text-sm font-medium">Input Field</h3>
//                           <p className="text-[10px] text-muted-foreground">
//                             Question {index + 1} of {aiFormDataList.length}
//                           </p>
//                         </div>
//                       </div>
//                       <Button
//                         type="button"
//                         variant="ghost"
//                         size="icon"
//                         className="h-6 w-6"
//                         onClick={() => removeAiQuestion(aiItem)}
//                         disabled={isDeleting && refkeyToDelete === aiItem.REF_KEY}
//                       >
//                         {isDeleting && refkeyToDelete === aiItem.REF_KEY ? (
//                           <Loader2 className="h-3 w-3 animate-spin" />
//                         ) : (
//                           <X className="h-3 w-3" />
//                         )}
//                       </Button>
//                     </div>

//                     <div className="space-y-2">
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
//                         <div className="space-y-1">
//                           <div className="flex items-center justify-between">
//                             <Label htmlFor={`refkey-${index}`} className="text-xs font-medium">
//                               Reference Key *
//                             </Label>
//                             <TooltipProvider>
//                               <Tooltip>
//                                 <TooltipTrigger>
//                                   <HelpCircle className="h-2.5 w-2.5 text-muted-foreground" />
//                                 </TooltipTrigger>
//                                 <TooltipContent className="text-xs">
//                                   <p>Unique field identifier</p>
//                                 </TooltipContent>
//                               </Tooltip>
//                             </TooltipProvider>
//                           </div>
//                           <Input
//                             id={`refkey-${index}`}
//                             name="REF_KEY"
//                             value={aiItem.REF_KEY}
//                             onChange={(e) => handleAiInputChange(index, e)}
//                             placeholder="invoice_number"
//                             className="h-7 text-sm font-mono"
//                             required
//                           />
//                         </div>

//                         <div className="space-y-1">
//                           <Label className="text-xs font-medium">Field Settings</Label>
//                           <div className="flex items-center space-x-2 p-1.5 rounded bg-muted/20">
//                             <Checkbox
//                               id={`mandatory-${index}`}
//                               checked={aiItem.IS_MANDATORY === "T"}
//                               onCheckedChange={() => handleAiMandatoryChange(index)}
//                               className="h-3 w-3"
//                             />
//                             <div className="flex-1">
//                               <Label htmlFor={`mandatory-${index}`} className="text-xs cursor-pointer">
//                                 Mandatory Field
//                               </Label>
//                             </div>
//                             <Badge variant={aiItem.IS_MANDATORY === "T" ? "default" : "outline"} className="text-[10px] h-5">
//                               {aiItem.IS_MANDATORY === "T" ? "Required" : "Optional"}
//                             </Badge>
//                           </div>
//                         </div>
//                       </div>

//                       <div className="space-y-1">
//                         <Label htmlFor={`question-${index}`} className="text-xs font-medium">
//                           AI Question *
//                         </Label>
//                         <Input
//                           id={`question-${index}`}
//                           name="QUESTION_FOR_AI"
//                           value={aiItem.QUESTION_FOR_AI}
//                           onChange={(e) => handleAiInputChange(index, e)}
//                           placeholder="What is the invoice number?"
//                           className="h-7 text-sm"
//                           required
//                         />
//                         <p className="text-[10px] text-muted-foreground">
//                           Question for AI to extract information
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {aiFormDataList.length > 0 && (
//               <div className="flex items-center justify-between p-2 rounded bg-muted/20 border">
//                 <div className="flex items-center gap-2">
//                   <div className="rounded-full bg-primary/10 p-1">
//                     <FileText className="h-3 w-3 text-primary" />
//                   </div>
//                   <div>
//                     <p className="text-xs font-medium">{aiFormDataList.length} Question{aiFormDataList.length !== 1 ? 's' : ''}</p>
//                     <p className="text-[10px] text-muted-foreground">
//                       {aiFormDataList.filter(q => q.IS_MANDATORY === "T").length} required
//                     </p>
//                   </div>
//                 </div>
//                 <Button
//                   type="button"
//                   variant="outline"
//                   size="sm"
//                   onClick={addAiQuestion}
//                   className="gap-1 h-6 text-xs"
//                 >
//                   <Plus className="h-3 w-3" />
//                   Add More
//                 </Button>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Footer */}
//       <DialogFooter className="mt-4 pt-3 border-t">
//         <div className="flex items-center justify-between w-full">
//           <div className="flex items-center gap-1 text-xs text-muted-foreground">
//             <AlertCircle className="h-3 w-3" />
//             <span>* Required fields</span>
//           </div>
//           <Button 
//             type="submit" 
//             disabled={isSaving}
//             className="h-8 text-sm px-6"
//             size="sm"
//           >
//             {isSaving ? (
//               <>
//                 <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
//                 Saving...
//               </>
//             ) : mode === "edit" ? (
//               "Update Category"
//             ) : (
//               "Create Category"
//             )}
//           </Button>
//         </div>
//       </DialogFooter>
//     </form>
//   );
// }

import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Plus,
  X,
  HelpCircle,
  AlertCircle,
  FileText,
  Hash,
  Tag,
  FolderOpen,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { AIQuestion, Category, Module } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { callSoapService } from "@/api/callSoapService";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";

interface CategoryModalProps {
  mode: "create" | "edit";
  initialCategory: Category;
  initialAIQuestions: AIQuestion[];
  modules: Module[];
  onSave: (category: Category, aiQuestions: AIQuestion[]) => void;
  isSaving: boolean;
}

export function CategoryModal({
  mode,
  initialCategory,
  initialAIQuestions,
  modules,
  onSave,
  isSaving,
}: CategoryModalProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState<Category>(initialCategory);
  const [aiFormDataList, setAiFormDataList] = useState<AIQuestion[]>([]);
  const [refkeyToDelete, setRefkeyToDelete] = useState<string | null>(null);
  const { userData } = useAuth();
  const [nextTempId, setNextTempId] = useState(-1);
  const [isDeleting, setIsDeleting] = useState(false);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<number>>(new Set());

  // Initialize AI questions with deduplication
  useEffect(() => {
    const uniqueQuestions = initialAIQuestions.reduce<AIQuestion[]>((acc, question) => {
      if (acc.some(q => q.REF_KEY === question.REF_KEY)) {
        return acc;
      }
      acc.push(question);
      return acc;
    }, []);

    setAiFormDataList(uniqueQuestions);
    
    if (uniqueQuestions.length > 0) {
      setNextTempId(Math.min(...uniqueQuestions.map(q => q.REF_SERIAL_NO)) - 1);
      // Initially expand all questions when there are existing ones
      // const initialExpanded = new Set(uniqueQuestions.map((_, index) => index));
      // setExpandedQuestions(initialExpanded);
       setExpandedQuestions(new Set());
    } else {
      setNextTempId(-1);
    }
  }, [initialAIQuestions]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const sanitizedValue =
      name === "SEARCH_TAGS" ? value : value.replace(/[^a-zA-Z0-9\s_]/g, "");
    setFormData((prev) => ({ ...prev, [name]: sanitizedValue }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAiInputChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    const updatedList = [...aiFormDataList];
    updatedList[index] = { ...updatedList[index], [name]: value };
    setAiFormDataList(updatedList);
  };

  const handleAiMandatoryChange = (index: number) => {
    const updatedList = [...aiFormDataList];
    updatedList[index] = {
      ...updatedList[index],
      IS_MANDATORY: updatedList[index].IS_MANDATORY === "T" ? "F" : "T",
    };
    setAiFormDataList(updatedList);
  };

  const toggleQuestionExpand = (index: number) => {
    setExpandedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const addAiQuestion = () => {
    const newQuestion: AIQuestion = {
      REF_SERIAL_NO: nextTempId,
      CATEGORY_NAME: formData.CATEGORY_NAME,
      QUESTION_FOR_AI: "",
      REF_KEY: "",
      IS_MANDATORY: "T",
      QUERY_FOR_VALIDATION: "",
    };
    
    setAiFormDataList([...aiFormDataList, newQuestion]);  
    setNextTempId((prev) => prev - 1);
    
    // Automatically expand the new question
    setExpandedQuestions(prev => new Set(prev).add(aiFormDataList.length));
  };

  const removeAiQuestion = async (aiItem: AIQuestion) => {
    if (aiFormDataList.length <= 0) return;
    
    const existingQuestion = aiFormDataList.find(
      (item) => item.REF_KEY === aiItem.REF_KEY
    );
    
    if (existingQuestion && existingQuestion.REF_KEY) {
      setRefkeyToDelete(existingQuestion.REF_KEY);
      setIsDeleting(true);
      
      try {
        const payload = {
          UserName: userData?.userEmail,
          DataModelName: "SYNM_DMS_DOC_CATG_QA",
          WhereCondition: `REF_KEY = '${existingQuestion.REF_KEY}'`,
        };
        await callSoapService(userData?.clientURL, "DataModel_DeleteData", payload);
        
        toast({
          title: "Question Removed",
          description: "AI question deleted successfully",
        });
      } catch (err) {
        console.error("Delete Error", err);
        toast({
          title: "Error",
          description: "Failed to delete question",
          variant: "destructive",
        });
      } finally {
        const updatedList = aiFormDataList.filter(
          (item) => item.REF_KEY !== aiItem.REF_KEY
        );
        setAiFormDataList(updatedList);
        setIsDeleting(false);
        setRefkeyToDelete(null);
        
        // Update expanded questions after deletion
        setExpandedQuestions(prev => {
          const newSet = new Set(prev);
          const deletedIndex = aiFormDataList.findIndex(item => item.REF_KEY === aiItem.REF_KEY);
          if (deletedIndex !== -1) {
            newSet.delete(deletedIndex);
          }
          return newSet;
        });
      }
    } else {
      const index = aiFormDataList.findIndex(
        (item) => item.REF_SERIAL_NO === aiItem.REF_SERIAL_NO
      );
      const updatedList = aiFormDataList.filter(
        (item) => item.REF_SERIAL_NO !== aiItem.REF_SERIAL_NO
      );
      setAiFormDataList(updatedList);
      
      // Update expanded questions after deletion
      setExpandedQuestions(prev => {
        const newSet = new Set(prev);
        newSet.delete(index);
        return newSet;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.CATEGORY_NAME.trim()) {
      toast({
        title: "Validation Error",
        description: "Category Name is required",
        variant: "destructive",
      });
      return;
    }

    const hasEmptyQuestions = aiFormDataList.some(
      (question) => !question.QUESTION_FOR_AI.trim() || !question.REF_KEY.trim()
    );

    if (hasEmptyQuestions) {
      toast({
        title: "Validation Error",
        description: "All AI questions must have both Reference Key and Question filled",
        variant: "destructive",
      });
      return;
    }

    const refKeys = aiFormDataList.map(q => q.REF_KEY);
    const hasDuplicates = new Set(refKeys).size !== refKeys.length;
    
    if (hasDuplicates) {
      toast({
        title: "Validation Error",
        description: "Reference Keys must be unique",
        variant: "destructive",
      });
      return;
    }

    const validAIQuestions = aiFormDataList.filter(
      (question) => question.REF_KEY.trim() !== ""
    );

    onSave(formData, validAIQuestions);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col h-full"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-0 flex-1 overflow-hidden">
        {/* Left Column - Category Details */}
        <div className="space-y-3 col-span-1">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <FolderOpen className="h-4 w-4 text-primary" />
              <h1 className="text-base font-semibold">
                {mode === "edit" ? "Edit Category" : "Create Category"}
              </h1>
              <Badge variant={mode === "edit" ? "secondary" : "default"} className="text-[10px] h-5">
                {mode === "edit" ? "Edit" : "New"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Configure category settings and AI rules
            </p>
          </div>

          <div className="space-y-3 p-3 rounded-lg border">
            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex items-center gap-1">
                  <Label htmlFor="CATEGORY_NAME" className="text-xs font-medium">
                    Category Name *
                  </Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <HelpCircle className="h-3 w-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="text-xs">
                        <p>Unique identifier for this category</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Input
                  id="CATEGORY_NAME"
                  name="CATEGORY_NAME"
                  value={formData.CATEGORY_NAME}
                  onChange={handleInputChange}
                  required
                  className="h-8 text-sm"
                  placeholder="e.g., Invoices"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="DISPLAY_NAME" className="text-xs font-medium">
                  Display Name *
                </Label>
                <Input
                  id="DISPLAY_NAME"
                  name="DISPLAY_NAME"
                  value={formData.DISPLAY_NAME}
                  onChange={handleInputChange}
                  required
                  className="h-8 text-sm"
                  placeholder="User-friendly display name"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="MODULE_NAME" className="text-xs font-medium">
                  Module Name *
                </Label>
                <Select
                  value={formData.MODULE_NAME}
                  onValueChange={(value) => handleSelectChange("MODULE_NAME", value)}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue placeholder="Select module" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel className="text-xs">Modules</SelectLabel>
                      {modules.map((module) => (
                        <SelectItem
                          key={module.MODULE_NAME}
                          value={module.MODULE_NAME}
                          className="text-sm"
                        >
                          <div className="flex items-center gap-1.5">
                            <FileText className="h-3 w-3" />
                            {module.MODULE_NAME}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1">
                  <Label htmlFor="SEARCH_TAGS" className="text-xs font-medium">
                    Search Tags
                  </Label>
                  <Tag className="h-3 w-3 text-muted-foreground" />
                </div>
                <Textarea
                  id="SEARCH_TAGS"
                  name="SEARCH_TAGS"
                  value={formData.SEARCH_TAGS}
                  onChange={handleInputChange}
                  placeholder="invoice, bill, receipt"
                  className="min-h-[60px] text-sm resize-none"
                />
                <div className="flex items-start gap-1 p-1.5 rounded bg-muted/20">
                  <AlertCircle className="h-3 w-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] text-muted-foreground leading-tight">
                    Comma-separated tags to help AI identify documents
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - AI Questions */}
        <div className="space-y-3 col-span-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h2 className="text-base font-semibold flex items-center gap-1.5">
                  <Hash className="h-4 w-4 text-primary" />
                  AI Input Prompts
                </h2>
                <p className="text-xs text-muted-foreground">
                  Define AI questions for data extraction
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="default"
                onClick={addAiQuestion}
                className="gap-1 h-7 text-xs"
              >
                <Plus className="h-3 w-3" />
                Add Question
              </Button>
            </div>

            {aiFormDataList.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-4 rounded-lg border-2 border-dashed border-muted-foreground/20 bg-muted/5">
                <div className="rounded-full bg-primary/10 p-2 mb-2">
                  <FileText className="h-4 w-4 text-primary/60" />
                </div>
                <h3 className="text-sm font-medium mb-1">No Questions Added</h3>
                <p className="text-xs text-muted-foreground text-center mb-3">
                  Add AI questions to extract data from documents
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addAiQuestion}
                  className="gap-1 text-xs h-6"
                >
                  <Plus className="h-3 w-3" />
                  Add Question
                </Button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[calc(100vh-40vh)] overflow-y-auto pr-1">
                {aiFormDataList.map((aiItem, index) => (
                  <div
                    key={aiItem.REF_SERIAL_NO}
                    className="border rounded-lg bg-card hover:bg-accent/5 transition-colors overflow-hidden"
                  >
                    {/* Accordion Header */}
                    <div 
                      className="flex items-center justify-between p-2.5 cursor-pointer hover:bg-accent/10"
                      onClick={() => toggleQuestionExpand(index)}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {expandedQuestions.has(index) ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        )}
                        <div className="rounded bg-primary/10 p-1 flex-shrink-0">
                          <Hash className="h-3 w-3 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-medium truncate">
                              {aiItem.REF_KEY || "Add Reference Key"}
                            </h3>
                            <Badge variant={aiItem.IS_MANDATORY === "T" ? "default" : "outline"} className="text-[10px] h-5 flex-shrink-0">
                              {aiItem.IS_MANDATORY === "T" ? "Required" : "Optional"}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-muted-foreground truncate">
                            {aiItem.QUESTION_FOR_AI || "No question added yet"}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 ml-2 flex-shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeAiQuestion(aiItem);
                        }}
                        disabled={isDeleting && refkeyToDelete === aiItem.REF_KEY}
                      >
                        {isDeleting && refkeyToDelete === aiItem.REF_KEY ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                      </Button>
                    </div>

                    {/* Accordion Content */}
                    {expandedQuestions.has(index) && (
                      <div className="p-2.5 border-t">
                        <div className="space-y-2">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <Label htmlFor={`refkey-${index}`} className="text-xs font-medium">
                                  Reference Key *
                                </Label>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <HelpCircle className="h-2.5 w-2.5 text-muted-foreground" />
                                    </TooltipTrigger>
                                    <TooltipContent className="text-xs">
                                      <p>Unique field identifier</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </div>
                              <Input
                                id={`refkey-${index}`}
                                name="REF_KEY"
                                value={aiItem.REF_KEY}
                                onChange={(e) => handleAiInputChange(index, e)}
                                placeholder="invoice_number"
                                className="h-7 text-sm font-mono"
                                required
                              />
                            </div>

                            <div className="space-y-1">
                              <Label className="text-xs font-medium">Field Settings</Label>
                              <div className="flex items-center space-x-2 p-1.5 rounded bg-muted/20">
                                <Checkbox
                                  id={`mandatory-${index}`}
                                  checked={aiItem.IS_MANDATORY === "T"}
                                  onCheckedChange={() => handleAiMandatoryChange(index)}
                                  className="h-3 w-3"
                                />
                                <div className="flex-1">
                                  <Label htmlFor={`mandatory-${index}`} className="text-xs cursor-pointer">
                                    Mandatory Field
                                  </Label>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <Label htmlFor={`question-${index}`} className="text-xs font-medium">
                              AI Question *
                            </Label>
                            <Input
                              id={`question-${index}`}
                              name="QUESTION_FOR_AI"
                              value={aiItem.QUESTION_FOR_AI}
                              onChange={(e) => handleAiInputChange(index, e)}
                              placeholder="What is the invoice number?"
                              className="h-7 text-sm"
                              required
                            />
                            <p className="text-[10px] text-muted-foreground">
                              Question for AI to extract information
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {aiFormDataList.length > 0 && (
              <div className="flex items-center justify-between p-2 rounded bg-muted/20 border">
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-primary/10 p-1">
                    <FileText className="h-3 w-3 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-medium">{aiFormDataList.length} Question{aiFormDataList.length !== 1 ? 's' : ''}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {aiFormDataList.filter(q => q.IS_MANDATORY === "T").length} required
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addAiQuestion}
                  className="gap-1 h-6 text-xs"
                >
                  <Plus className="h-3 w-3" />
                  Add More
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <DialogFooter className="mt-4 pt-3 border-t">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <AlertCircle className="h-3 w-3" />
            <span>* Required fields</span>
          </div>
          <Button 
            type="submit" 
            disabled={isSaving}
            className="h-8 text-sm px-6"
            size="sm"
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                Saving...
              </>
            ) : mode === "edit" ? (
              "Update Category"
            ) : (
              "Create Category"
            )}
          </Button>
        </div>
      </DialogFooter>
    </form>
  );
}