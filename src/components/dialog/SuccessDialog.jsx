// components/dialog/SuccessDialog.jsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { CheckCircle, Copy, FileText, ExternalLink, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";

export default function SuccessDialog({
  isOpen,
  onClose,
  refNo,
  fileName,
  fileCount = 1
}) {
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(refNo);
      
      openDialog({
        title: "Copied!",
        description: "Reference number copied to clipboard",
        destructive: false,
      });
    } catch (err) {
      console.error("Failed to copy: ", err);
   
      openDialog({
        title: "Failed to copy",
        description: "Failed to copy reference number",
        destructive: true,
      });
    }
  };

  const downloadReference = () => {
    const content = `Document Reference\n\nReference Number: ${refNo}\nFile: ${fileName || `${fileCount} files`}\nTimestamp: ${new Date().toLocaleString()}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reference-${refNo}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border-0 shadow-xl rounded-2xl overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/20 to-emerald-100/10 dark:from-green-900/10 dark:to-emerald-900/5" />
        
        <DialogHeader className="text-center relative z-10">
          {/* Animated Success Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 15,
            }}
            className="mx-auto mb-4"
          >
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/25">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              {/* Pulsing ring effect */}
              <motion.div
                className="absolute inset-0 border-4 border-green-200 rounded-full"
                animate={{ scale: [1, 1.2, 1], opacity: [1, 0, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </motion.div>

          <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-2">
            Successfully Saved!
          </DialogTitle>
          
          <DialogDescription className="text-sm text-gray-600 dark:text-gray-300">
            {fileCount > 1 
              ? `${fileCount} files have been added to your document library`
              : "Your document has been successfully added to the library"
            }
          </DialogDescription>
        </DialogHeader>

        {/* Reference Number Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-slate-50 to-gray-100 dark:from-slate-800 dark:to-gray-900 rounded-lg p-4 border border-gray-200 dark:border-slate-700 relative z-10"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                Reference Number
              </span>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={downloadReference}
                className="h-8 px-2 hover:bg-white/50 dark:hover:bg-slate-700/50"
              >
                <Download className="w-3 h-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyToClipboard}
                className="h-8 px-2 hover:bg-white/50 dark:hover:bg-slate-700/50"
              >
                <Copy className="w-3 h-3" />
              </Button>
            </div>
          </div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-between"
          >
            <code className="text-sm font-mono font-bold text-gray-900 dark:text-white bg-white/50 dark:bg-slate-700/50 px-3 py-2 rounded border flex-1 text-center tracking-wider">
              {refNo}
            </code>
          </motion.div>
          
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
            Use this reference number to track your document in the library
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex gap-3 pt-4 relative z-10"
        >
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
          >
            Upload More
          </Button>
          
          <Button
            onClick={() => {
              // Navigate to document library
              window.location.href = "/document-list";
            }}
            className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white transition-all duration-200 shadow-lg shadow-blue-500/25"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View Library
          </Button>
        </motion.div>

        {/* Floating particles */}
        <motion.div
          className="absolute top-4 left-4 w-2 h-2 bg-green-400 rounded-full opacity-60"
          animate={{ y: [0, -10, 0], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 3, repeat: Infinity, delay: 0 }}
        />
        <motion.div
          className="absolute top-8 right-6 w-1 h-1 bg-blue-400 rounded-full opacity-40"
          animate={{ y: [0, -8, 0], opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}
        />
        <motion.div
          className="absolute bottom-12 left-8 w-1 h-1 bg-emerald-400 rounded-full opacity-50"
          animate={{ y: [0, 6, 0], opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
        />
      </DialogContent>
    </Dialog>
  );
}