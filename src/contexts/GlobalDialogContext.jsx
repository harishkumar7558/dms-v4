// // src/contexts/GlobalDialogContext.jsx
// import React, { createContext, useContext, useState } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
//   DialogClose,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { AlertCircle, CheckCircle2, Info, Loader2, Trash2, User } from "lucide-react";
// import { cn } from "@/lib/utils";

// const GlobalDialogContext = createContext(undefined);

// export const GlobalDialogProvider = ({ children }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [config, setConfig] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [status, setStatus] = useState("idle");

//   const openDialog = (newConfig) => {
//     setConfig(newConfig);
//     setIsOpen(true);
//     setIsLoading(false);
//     setStatus("idle");
//   };

//   const closeDialog = () => {
//     setIsOpen(false);
//     setTimeout(() => {
//       setConfig(null);
//       setStatus("idle");
//     }, 300); // Allow exit animation
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!config?.onSubmit) return;

//     setIsLoading(true);
//     setStatus("idle");

//     const formData = new FormData(e.currentTarget);
//     const data = Object.fromEntries(formData.entries());

//     try {
//       await config.onSubmit(data);
//       setStatus("success");
//       setTimeout(closeDialog, 800);
//     } catch (error) {
//       setStatus("error");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <GlobalDialogContext.Provider value={{ openDialog, closeDialog }}>
//       {children}

//       <Dialog open={isOpen} onOpenChange={setIsOpen}>
//         {config && (
//           <form onSubmit={handleSubmit}>
//             <DialogContent
//               className={cn(
//                 "sm:max-w-[500px] p-0 overflow-hidden transition-all",
//                 config.destructive && "border-red-200",
//                 status === "success" && "border-green-200 bg-green-50 dark:bg-slate-900",
//                 status === "error" && "border-red-300 "
//               )}
//             >
//               {/* Header */}
//               <DialogHeader
//                 className={cn(
//                   "p-5 pb-3 space-y-1.5", // Reduced padding
//                   config.destructive && "",
//                   status === "success" && "bg-green-50 dark:bg-slate-900"
//                 )}
//               >
//                 <DialogTitle className="flex items-center gap-2 text-lg font-semibold leading-tight">
//                   {status === "success" ? (
//                     <CheckCircle2 className="h-4.5 w-4.5 text-green-600" />
//                   ) : status === "error" ? (
//                     <AlertCircle className="h-4.5 w-4.5 text-red-600" />
//                   ) : config.icon ? (
//                     config.icon
//                   ) : config.destructive ? (
//                     <Info className="h-7 w-7 text-red-600" />
//                   ) : (
//                     <User className="h-4.5 w-4.5 text-blue-600" />
//                   )}
//                   {config.title}
//                 </DialogTitle>

//                 {config.description && (
//                   <DialogDescription
//                     className={cn(
//                       "text-sm leading-tight", // Small & tight
//                       config.destructive && "text-red-700",
//                       status === "success" && "text-green-700",
//                       status === "error" && "text-red-700"
//                     )}
//                   >
//                     {status === "success"
//                       ? config.successMessage || "Changes saved successfully!"
//                       : status === "error"
//                       ? "Failed to save. Please try again."
//                       : config.description}
//                   </DialogDescription>
//                 )}
//               </DialogHeader>

//               {/* Footer */}
//               <DialogFooter
//                 className={cn(
//                   "p-5 pt-0 flex gap-2.5 justify-end", // Tighter layout
//                   config.destructive && "",
//                   status === "success" && "bg-green-50 dark:bg-slate-900"
//                 )}
//               >
//                 {status === "idle" && (
//                   <>
//                     <DialogClose asChild>
//                       <Button
//                         type="button"
//                         variant={config.destructive ? "outline" : "secondary"}
//                         className={cn(
//                           "min-w-[90px] h-9 text-sm", // Compact button
//                           config.destructive && "border-red-300 text-red-700 hover:"
//                         )}
//                         disabled={isLoading}
//                       >
//                         {config.cancelText || "Ok"}
//                       </Button>
//                     </DialogClose>

//                   </>
//                 )}

//                 {/* Close button after success/error */}
//                 {(status === "success" || status === "error") && (
//                   <DialogClose asChild>
//                     <Button variant="outline" className="min-w-[90px] h-9 text-sm">
//                       Close
//                     </Button>
//                   </DialogClose>
//                 )}
//               </DialogFooter>
//             </DialogContent>
//           </form>
//         )}
//       </Dialog>
//     </GlobalDialogContext.Provider>
//   );
// };

// export const useGlobalDialog = () => {
//   const context = useContext(GlobalDialogContext);
//   if (!context) {
//     throw new Error("useGlobalDialog must be used within GlobalDialogProvider");
//   }
//   return context;
// };

// src/contexts/GlobalDialogContext.jsx
import React, { createContext, useContext, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  Trash2,
  User,
  X,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const GlobalDialogContext = createContext(undefined);

export const GlobalDialogProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("idle");

  console.log("children from global dialog", children);
  console.log("config from global dialog", config);
  console.log("isLoading from global dialog", isLoading);
  console.log("status from global dialog", status);

  const openDialog = (newConfig) => {
    setConfig(newConfig);
    setIsOpen(true);
    setIsLoading(false);
    setStatus("idle");
  };

  const closeDialog = () => {
    setIsOpen(false);
    setTimeout(() => {
      setConfig(null);
      setStatus("idle");
    }, 300);
  };

  const handleSubmit = async (data) => {
    if (!config?.onSubmit) return;

    setIsLoading(true);
    setStatus("idle");

    try {
      await config.onSubmit(data);
      setStatus("success");
      setTimeout(closeDialog, 800);
    } catch (error) {
      setStatus("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GlobalDialogContext.Provider value={{ openDialog, closeDialog }}>
      {children}
      {config && (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent
            className={cn(
              "max-w-md overflow-hidden border-0 bg-gradient-to-br p-0 shadow-2xl backdrop-blur-xl transition-all duration-300",
              status === "success" &&
                "from-emerald-50/95 via-white/95 to-emerald-50/95 dark:from-emerald-950/95 dark:via-slate-900/95 dark:to-emerald-950/95",
              status === "error" &&
                "from-red-50/95 via-white/95 to-red-50/95 dark:from-red-950/95 dark:via-slate-900/95 dark:to-red-950/95",
              status === "idle" &&
                config.destructive &&
                "from-red-50/95 via-white/95 to-orange-50/95 dark:from-red-950/95 dark:via-slate-900/95 dark:to-orange-950/95",
              status === "idle" &&
                !config.destructive &&
                "from-blue-50/95 via-white/95 to-indigo-50/95 dark:from-slate-900/95 dark:via-slate-800/95 dark:to-slate-900/95",
            )}
          >
            {/* Decorative gradient orbs */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div
                className={cn(
                  "absolute -right-20 -top-20 h-40 w-40 rounded-full opacity-20 blur-3xl transition-all duration-700",
                  status === "success" && "bg-emerald-400",
                  status === "error" && "bg-red-400",
                  status === "idle" &&
                    config.destructive &&
                    "bg-orange-400 animate-pulse",
                  status === "idle" && !config.destructive && "bg-blue-400",
                )}
              />
              <div
                className={cn(
                  "absolute -bottom-20 -left-20 h-40 w-40 rounded-full opacity-20 blur-3xl transition-all duration-700",
                  status === "success" && "bg-green-400",
                  status === "error" && "bg-rose-400",
                  status === "idle" && config.destructive && "bg-red-400",
                  status === "idle" && !config.destructive && "bg-indigo-400",
                )}
              />
            </div>

            <div className="relative">
              {/* Header with icon */}
              <DialogHeader className="space-y-4 border-b border-black/5 bg-white/50 p-6 dark:border-white/5 dark:bg-black/20">
                <div className="flex items-start gap-4">
                  {/* Icon container with animation */}
                  <div
                    className={cn(
                      "flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl shadow-lg transition-all duration-500",
                      status === "success" &&
                        "animate-bounce bg-gradient-to-br from-emerald-500 to-green-600 scale-110",
                      status === "error" &&
                        "animate-pulse bg-gradient-to-br from-red-500 to-rose-600",
                      status === "idle" &&
                        config.destructive &&
                        "bg-gradient-to-br from-red-500 to-orange-600 hover:scale-110",
                      status === "idle" &&
                        !config.destructive &&
                        "bg-gradient-to-br from-blue-500 to-indigo-600 hover:scale-110",
                    )}
                  >
                    {status === "success" ? (
                      <CheckCircle2 className="h-6 w-6 text-white" />
                    ) : status === "error" ? (
                      <AlertCircle className="h-6 w-6 text-white animate-pulse" />
                    ) : config.icon ? (
                      <div className="text-white">{config.icon}</div>
                    ) : config.destructive ? (
                      <Trash2 className="h-6 w-6 text-white" />
                    ) : (
                      <Info className="h-6 w-6 text-white" />
                    )}
                  </div>

                  <div className="flex-1 space-y-1">
                    <DialogTitle className="text-xl font-semibold tracking-tight">
                      {config.title}
                    </DialogTitle>
                    {config.description && (
                      <DialogDescription
                        className={cn(
                          "text-sm leading-relaxed transition-colors duration-300",
                          status === "success" &&
                            "text-emerald-700 dark:text-emerald-300",
                          status === "error" &&
                            "text-red-700 dark:text-red-300",
                        )}
                      >
                        {status === "success"
                          ? config.successMessage ||
                            "Changes saved successfully!"
                          : status === "error"
                            ? "Failed to save. Please try again."
                            : config.description}
                      </DialogDescription>
                    )}
                  </div>
                </div>
              </DialogHeader>

              {/* Content area with form fields */}
              {status === "idle" && config.fields && (
                <div className="space-y-5 bg-white/30 p-6 dark:bg-black/10">
                  {config.fields.map((field) => (
                    <div
                      key={field.name}
                      className="group space-y-2 transition-all duration-200"
                    >
                      <Label
                        htmlFor={field.name}
                        className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300"
                      >
                        {field.icon && (
                          <span className="text-slate-400 transition-colors group-hover:text-slate-600 dark:group-hover:text-slate-200">
                            {field.icon}
                          </span>
                        )}
                        {field.label}
                        {field.required && (
                          <span className="text-red-500">*</span>
                        )}
                      </Label>
                      <Input
                        id={field.name}
                        name={field.name}
                        type={field.type || "text"}
                        placeholder={field.placeholder}
                        defaultValue={field.defaultValue}
                        required={field.required}
                        disabled={isLoading}
                        className={cn(
                          "border-slate-200 bg-white/80 shadow-sm transition-all duration-200",
                          "focus:border-transparent focus:ring-2",
                          config.destructive
                            ? "focus:ring-red-500/50"
                            : "focus:ring-blue-500/50",
                          "hover:border-slate-300 hover:shadow-md",
                          "dark:border-slate-700 dark:bg-slate-800/80 dark:hover:border-slate-600",
                          isLoading && "cursor-not-allowed opacity-60",
                        )}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Footer with actions */}
              <DialogFooter className="gap-2 border-t border-black/5 bg-white/50 p-6 dark:border-white/5 dark:bg-black/20">
                {status === "idle" && (
                  <>
                    <DialogClose asChild>
                      {/* <Button
                        type="button"
                        variant="outline"
                        disabled={isLoading}
                        className="group border-slate-200 bg-white/80 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/80 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                      >
                        <X className="mr-2 h-4 w-4 transition-transform group-hover:rotate-90" />
                        {config.cancelText || "Cancel"}
                      </Button> */}
                    </DialogClose>

                    {(config.fields || config.onSubmit) && (
                      <Button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();

                          // If fields exist → collect data
                          if (config.fields) {
                            const formData = {};
                            config.fields.forEach((field) => {
                              const input = document.getElementById(field.name);
                              if (input) formData[field.name] = input.value;
                            });
                            handleSubmit(formData);
                          } else {
                            // ✅ Confirmation-only submit
                            handleSubmit();
                          }
                        }}
                        disabled={isLoading}
                        className={cn(
                          "relative overflow-hidden shadow-lg transition-all duration-200",
                          config.destructive
                            ? "bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700"
                            : "bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700",
                        )}
                      >
                        {isLoading && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        {!isLoading && <Trash2 className="mr-2 h-4 w-4" />}
                        {config.submitText || "Confirm"}
                      </Button>
                    )}

                    {!config.fields && (
                      <Button
                        type="button"
                        onClick={closeDialog}
                        className={cn(
                          "bg-gradient-to-r shadow-lg transition-all duration-200 hover:shadow-xl",
                          config.destructive
                            ? "from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700 hover:shadow-red-500/50"
                            : "from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 hover:shadow-blue-500/50",
                        )}
                      >
                        {config.cancelText || "Ok"}
                      </Button>
                    )}
                  </>
                )}

                {(status === "success" || status === "error") && (
                  <Button
                    type="button"
                    onClick={closeDialog}
                    className={cn(
                      "w-full bg-gradient-to-r shadow-lg transition-all duration-200 hover:shadow-xl",
                      status === "success" &&
                        "from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 hover:shadow-emerald-500/50",
                      status === "error" &&
                        "from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 hover:shadow-red-500/50",
                    )}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Close
                  </Button>
                )}
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </GlobalDialogContext.Provider>
  );
};

export const useGlobalDialog = () => {
  const context = useContext(GlobalDialogContext);
  if (!context) {
    throw new Error("useGlobalDialog must be used within GlobalDialogProvider");
  }
  return context;
};
