import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { callSoapService } from "@/api/callSoapService";
import { getDomainFromEmail } from "@/utils/emailHelpers";
import axios from "axios";
import {
  Check,
  UserPlus,
  Upload,
  User,
  Mail,
  Phone,
  Briefcase,
  Lock,
  Shield,
  X,
  ImageIcon,
  CreditCard,
  Sparkles,
  Eye,
  EyeOff,
  Building2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { BeatLoader } from "react-spinners";
import { useGlobalDialog } from "@/contexts/GlobalDialogContext";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "../ui";

// Validate the entire form on submission.
const validateForm = (data) => {
  const errors = {};

  if (!data.NEW_USER_NAME || data.NEW_USER_NAME.trim().length < 2) {
    errors.NEW_USER_NAME = "Username must be at least 2 characters.";
  }
  // Only validate password when creating new user
  if (!data.user && (!data.PASSWORD || data.PASSWORD.trim().length < 6)) {
    errors.PASSWORD = "Password must be at least 6 characters.";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.EMAIL_ADDRESS || !emailRegex.test(data.EMAIL_ADDRESS)) {
    errors.EMAIL_ADDRESS = "Please enter a valid email address.";
  }
  if (!data.MOBILE_NUMBER || !/^\d{10}$/.test(data.MOBILE_NUMBER)) {
    errors.MOBILE_NUMBER = "Mobile number must be exactly 10 digits.";
  }
  if (!data.FULL_NAME || data.FULL_NAME.trim().length < 2) {
    errors.FULL_NAME = "Full name is required.";
  }
  if (!data.EMP_NO || data.EMP_NO.trim().length < 2) {
    errors.EMP_NO = "Employee number is required.";
  }

  return errors;
};

// Validate a single field on blur.
const validateInput = (name, value) => {
  switch (name) {
    case "NEW_USER_NAME":
      if (!value || value.trim().length < 2) {
        return "Username must be at least 2 characters.";
      }
      break;
    case "PASSWORD":
      if (!value || value.trim().length < 6) {
        return "Password must be at least 6 characters.";
      }
      break;
    case "EMAIL_ADDRESS":
      {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value || !emailRegex.test(value)) {
          return "Please enter a valid email address.";
        }
      }
      break;
    case "MOBILE_NUMBER":
      if (!value || !/^\d{10}$/.test(value)) {
        return "Mobile number must be exactly 10 digits.";
      }
      break;
    case "FULL_NAME":
      if (!value || value.trim().length < 2) {
        return "Full name must be at least 2 characters.";
      }
      break;
    case "EMP_NO":
      if (!value || value.trim().length < 2) {
        return "Employee number must be at least 2 characters.";
      }
      break;
    default:
      return "";
  }
  return "";
};

const UserCreateModal = ({ user, open, onClose }) => {
  const { userData } = useAuth();
  const { toast } = useToast();
  const { openDialog } = useGlobalDialog();

  const DOMAIN_NAME = getDomainFromEmail(userData.currentUserLogin);
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isImageHovered, setIsImageHovered] = useState(false);

  const initialFormData = {
    LOGIN_USER_NAME: userData.currentUserName,
    NEW_USER_NAME: "",
    PASSWORD: "",
    isAdminUser: false,
    EMAIL_ADDRESS: "",
    MOBILE_NUMBER: "",
    FULL_NAME: "",
    EMP_NO: "",
    DOMAIN_NAME: DOMAIN_NAME,
    employeeImage: null,
    accountExpired: false,
    accountLocked: false,
  };

  const [formData, setFormData] = useState(initialFormData);

  const [isFocused, setIsFocused] = useState({
    NEW_USER_NAME: false,
    PASSWORD: false,
    isAdminUser: false,
    EMAIL_ADDRESS: false,
    MOBILE_NUMBER: false,
    FULL_NAME: false,
    EMP_NO: false,
    employeeImage: false,
    accountExpired: false,
    accountLocked: false,
  });

  useEffect(() => {
    if (user && open) {
      const domain = getDomainFromEmail(user?.EMAIL_ADDRESS);
      setFormData({
        LOGIN_USER_NAME: userData.currentUserName,
        NEW_USER_NAME: user?.USER_NAME || "",
        PASSWORD: "",
        isAdminUser: user?.USER_TYPE || false,
        DOMAIN_NAME: domain || DOMAIN_NAME,
        EMAIL_ADDRESS: user?.EMAIL_ADDRESS || "",
        MOBILE_NUMBER: user?.MOBILE_NO || "",
        FULL_NAME: user?.FULL_NAME || "",
        EMP_NO: user?.EMP_NO || "",
        employeeImage: null,
        accountExpired: user?.ACCOUNT_EXPIRED || false,
        accountLocked: user?.ACCOUNT_LOCKED || false,
      });
      fetchUserImage();
    } else {
      setFormData(initialFormData);
      setPreviewUrl(null);
    }
  }, [user, open]);

  const fetchUserImage = async () => {
    try {
      if (!user?.EMP_NO) return;

      const response = await axios.get(
        `https://cloud.istreams-erp.com:4498/api/empImage/view?email=${encodeURIComponent(
          userData.currentUserLogin,
        )}&fileName=EMPLOYEE_IMAGE_${user.EMP_NO}`,
        {
          responseType: "blob",
        },
      );

      const blob = response.data;
      const imagePreviewUrl = URL.createObjectURL(blob);
      setPreviewUrl(imagePreviewUrl);
    } catch (error) {
      console.error("Error fetching user image:", error);
      setPreviewUrl(null);
    }
  };

  const handleChange = (eventOrValue, fieldName) => {
    if (eventOrValue && eventOrValue.target) {
      const { name, value, type, checked, files } = eventOrValue.target;

      if (type === "file") {
        const file = files[0];
        if (file) {
          const url = URL.createObjectURL(file);
          setPreviewUrl(url);

          setFormData((prevData) => ({
            ...prevData,
            employeeImage: file,
          }));
        } else {
          setPreviewUrl(null);
          setFormData((prevData) => ({
            ...prevData,
            employeeImage: null,
          }));
        }
      } else {
        setFormData((prevData) => ({
          ...prevData,
          [name]:
            name === "NEW_USER_NAME"
              ? value.toUpperCase()
              : type === "checkbox"
                ? checked
                : value,
        }));
      }

      if (user) {
        setIsFocused((prev) => ({ ...prev, [name]: true }));
      }
    } else {
      // For custom components
      setFormData((prevData) => ({
        ...prevData,
        [fieldName]: eventOrValue,
      }));

      if (user) {
        setIsFocused((prev) => ({ ...prev, [fieldName]: true }));
      }
    }
  };

  const handleCheckboxChange = (checked, fieldName) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: checked,
    }));

    if (user) {
      setIsFocused((prev) => ({ ...prev, [fieldName]: true }));
    }
  };

  const handleToggleChange = (value, fieldName) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value === "true",
    }));

    if (user) {
      setIsFocused((prev) => ({ ...prev, [fieldName]: true }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const errorMessage = validateInput(name, value);
    setErrors((prev) => ({
      ...prev,
      [name]: errorMessage,
    }));
    setIsFocused((prev) => ({ ...prev, [name]: false }));
  };

  const handleUpdate = async (key, value) => {
    // Validate before update
    const errorMessage = validateInput(key, value);
    if (errorMessage) {
      setErrors((prev) => ({ ...prev, [key]: errorMessage }));
      return;
    }

    try {
      setLoading((prev) => ({ ...prev, [key]: true }));

      const formattedValue =
        key === "USER_TYPE"
          ? value === true || value === "true"
            ? "Administrator"
            : "User"
          : value;

      const payload = {
        FQ_USER_NAME: user.EMAIL_ADDRESS,
        USER_NAME_ONLY: user.USER_NAME,
        COLUMN_NAME: key,
        VALUE: formattedValue,
      };

      const response = await callSoapService(
        userData.clientURL,
        "UM_Update_User",
        payload,
      );

      openDialog({
        title: "Success",
        description: response,
      });
      setErrors((prev) => ({ ...prev, [key]: "" }));
    } catch (error) {
      openDialog({
        title: "Error updating user:",
        description: error.message,
        destructive: true,
      });
    } finally {
      setIsFocused((prev) => ({ ...prev, [key]: false }));
      setLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleUploadImage = async (EMP_NO) => {
    if (!formData.employeeImage) return;

    const form = new FormData();
    form.append("file", formData.employeeImage);
    form.append("email", userData.currentUserLogin);
    form.append("fileName", `EMPLOYEE_IMAGE_${EMP_NO}`);

    try {
      const uploadUrl =
        "https://cloud.istreams-erp.com:4498/api/empImage/upload";
      const response = await axios.post(uploadUrl, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200) {
        openDialog({
          title: "Success",
          description: "Image uploaded successfully!",
        });
      }
    } catch (error) {
      console.error("Image upload error:", error);
      openDialog({
        title: "Error saving image.",
        description: error.message,
        destructive: true,
      });
    }
  };

  const handleUpdatedImage = async () => {
    if (!user?.EMP_NO || !formData.employeeImage) return;

    setLoading((prev) => ({ ...prev, image: true }));

    const form = new FormData();
    form.append("file", formData.employeeImage);
    form.append("email", userData.currentUserLogin);
    form.append("fileName", `EMPLOYEE_IMAGE_${user.EMP_NO}`);

    try {
      const response = await axios.put(
        `https://cloud.istreams-erp.com:4498/api/empImage/update`,
        form,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );

      if (response.status === 200) {
        openDialog({
          title: "Success",
          description: "Image updated successfully!",
        });
      }
    } catch (error) {
      console.error("Image update error:", error);
      openDialog({
        title: "Error updating image.",
        description: error.message,
        destructive: true,
      });
    } finally {
      setLoading((prev) => ({ ...prev, image: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm({ ...formData, user });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    console.log(formData);

    try {
      const response = await callSoapService(
        userData.clientURL,
        "UM_Create_New_User",
        formData,
      );

      // Upload image only for new users
      if (formData.employeeImage) {
        await handleUploadImage(formData.EMP_NO);
      }

      openDialog({
        title: "Success",
        description: "User created successfully!",
      });
      setFormData(initialFormData);
      setPreviewUrl(null);
      onClose();
    } catch (error) {
      openDialog({
        title: "Error creating user:",
        description: error.message,
        destructive: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DialogContent className="max-h-[90vh] w-full overflow-hidden sm:w-[750px] sm:max-w-[750px] p-0 gap-0 bg-white dark:bg-gray-950 border-0 shadow-2xl">
      {/* Compact Professional Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative px-5 py-3 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-r from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg shadow-sm">
              <UserPlus className="h-3.5 w-3.5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {!user ? "Create New User" : "Edit User Profile"}
              </DialogTitle>
              <DialogDescription className="text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">
                {!user
                  ? "Complete the required fields below"
                  : `Editing ${user?.USER_NAME}`}
              </DialogDescription>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Scrollable Compact Content */}
      <div className="overflow-y-auto max-h-[calc(90vh-140px)] px-5 py-4">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            {/* Left Sidebar - Compact Profile */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-1"
            >
              <div className="space-y-3">
                {/* Compact Profile Picture */}
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                    Profile Picture
                  </Label>
                  <motion.div whileHover={{ scale: 1.02 }} className="relative">
                    <label
                      htmlFor="employeeImage"
                      className="relative flex h-32 w-32 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 transition-all duration-200 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:border-blue-600 dark:hover:bg-blue-950/20"
                      onMouseEnter={() => setIsImageHovered(true)}
                      onMouseLeave={() => setIsImageHovered(false)}
                    >
                      <AnimatePresence mode="wait">
                        {previewUrl ? (
                          <>
                            <motion.img
                              key="image"
                              initial={{ opacity: 0 }}
                              animate={{
                                opacity: 1,
                                scale: isImageHovered ? 1.05 : 1,
                              }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              src={previewUrl}
                              alt="Profile"
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: isImageHovered ? 1 : 0 }}
                              className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white"
                            >
                              <Upload className="h-4 w-4 mb-1" />
                              <p className="text-[9px] font-medium">Change</p>
                            </motion.div>
                          </>
                        ) : (
                          <motion.div
                            key="placeholder"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-center"
                          >
                            <ImageIcon className="h-6 w-6 mx-auto mb-1.5 text-gray-400" />
                            <p className="text-[9px] font-medium text-gray-500">
                              Upload Photo
                            </p>
                            <p className="text-[8px] text-gray-400 mt-0.5">
                              PNG, JPG
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </label>
                    <input
                      id="employeeImage"
                      name="employeeImage"
                      type="file"
                      accept="image/*"
                      onChange={handleChange}
                      className="hidden"
                    />
                    {previewUrl && (
                      <motion.button
                        type="button"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        whileHover={{ scale: 1.1 }}
                        onClick={() => setPreviewUrl(null)}
                        className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                      >
                        <X className="h-2.5 w-2.5" />
                      </motion.button>
                    )}
                  </motion.div>
                </div>

                {/* Compact Account Status */}
                <div className="space-y-2 p-2.5 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-800">
                  <Label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                    Status
                  </Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="accountExpired"
                        className="text-[10px] font-medium text-gray-600 dark:text-gray-400 cursor-pointer"
                      >
                        Expired
                      </label>
                      <Checkbox
                        id="accountExpired"
                        checked={formData.accountExpired}
                        onCheckedChange={(checked) =>
                          handleCheckboxChange(checked, "accountExpired")
                        }
                        className="h-3.5 w-3.5 data-[state=checked]:bg-red-500 data-[state=checked]:border-red-500"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="accountLocked"
                        className="text-[10px] font-medium text-gray-600 dark:text-gray-400 cursor-pointer"
                      >
                        Locked
                      </label>
                      <Checkbox
                        id="accountLocked"
                        checked={formData.accountLocked}
                        onCheckedChange={(checked) =>
                          handleCheckboxChange(checked, "accountLocked")
                        }
                        className="h-3.5 w-3.5 data-[state=checked]:bg-amber-500 data-[state=checked]:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Content - Compact Form Fields */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-4 space-y-3"
            >
              <div className="flex gap-2 w-full ">
                {/* Username */}
                <div className="space-y-1 w-full">
                  <Label
                    htmlFor="NEW_USER_NAME"
                    className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1"
                  >
                    <User className="h-3 w-3 text-blue-500" />
                    Username
                  </Label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Input
                        name="NEW_USER_NAME"
                        id="NEW_USER_NAME"
                        type="text"
                        placeholder="Enter username"
                        className="
    h-8 pl-8 pr-3 text-xs 
    bg-gray-100 dark:bg-gray-900 
    border-0 
    outline-none 
    ring-0 
    focus:ring-0 
    focus:outline-none 
    focus:border-0 
    hover:border-0 
    active:border-0 
    shadow-none
  "
                        value={formData.NEW_USER_NAME}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    </div>
                    <AnimatePresence>
                      {user && isFocused.NEW_USER_NAME && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Button
                            className="h-8 w-8 p-0 bg-green-500 hover:bg-green-600 rounded-lg"
                            type="button"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <AnimatePresence>
                    {errors.NEW_USER_NAME && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[9px] text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-2.5 w-2.5" />{" "}
                        {errors.NEW_USER_NAME}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* Employee Number */}
                <div className="space-y-1 w-full">
                  <Label
                    htmlFor="EMP_NO"
                    className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1"
                  >
                    <CreditCard className="h-3 w-3 text-cyan-500" />
                    Employee No.
                  </Label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Input
                        name="EMP_NO"
                        id="EMP_NO"
                        type="text"
                        placeholder="Employee number"
                        className="
    h-8 pl-8 pr-3 text-xs 
    bg-gray-100 dark:bg-gray-900 
    border-0 
    outline-none 
    ring-0 
    focus:ring-0 
    focus:outline-none 
    focus:border-0 
    hover:border-0 
    active:border-0 
    shadow-none
  "
                        value={formData.EMP_NO}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <CreditCard className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    </div>
                    <AnimatePresence>
                      {user && isFocused.EMP_NO && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Button
                            className="h-8 w-8 p-0 bg-green-500 hover:bg-green-600 rounded-lg"
                            type="button"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <AnimatePresence>
                    {errors.EMP_NO && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[9px] text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-2.5 w-2.5" /> {errors.EMP_NO}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Password (new users only) */}
              {!user && (
                <div className="space-y-1">
                  <Label
                    htmlFor="PASSWORD"
                    className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1"
                  >
                    <Lock className="h-3 w-3 text-purple-500" />
                    Password
                  </Label>
                  <div className="relative">
                    <Input
                      name="PASSWORD"
                      id="PASSWORD"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      className="
    h-8 pl-8 pr-3 text-xs 
    bg-gray-100 dark:bg-gray-900 
    border-0 
    outline-none 
    ring-0 
    focus:ring-0 
    focus:outline-none 
    focus:border-0 
    hover:border-0 
    active:border-0 
    shadow-none
  "
                      value={formData.PASSWORD}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <AnimatePresence>
                    {errors.PASSWORD && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[9px] text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-2.5 w-2.5" />{" "}
                        {errors.PASSWORD}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <div className="flex gap-2 items-center w-full">
                {/* User Role */}
                <div className="space-y-1 w-full">
                  <Label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                    <Shield className="h-3 w-3 text-amber-500" />
                    User Role
                  </Label>
                  <div className="flex items-center gap-2">
                    <ToggleGroup
                      type="single"
                      value={formData.isAdminUser ? "true" : "false"}
                      onValueChange={(value) =>
                        handleToggleChange(value, "isAdminUser")
                      }
                      className="bg-gray-100 dark:bg-gray-900 p-0.5 w-full rounded-lg border border-gray-200 dark:border-gray-800"
                    >
                      <ToggleGroupItem
                        value="false"
                        className="data-[state=on]:bg-white dark:data-[state=on]:bg-gray-800 data-[state=on]:text-blue-600 dark:data-[state=on]:text-blue-400 data-[state=on]:shadow-sm rounded-md px-3 py-1 text-[10px] font-medium"
                      >
                        <User className="h-3 w-3 mr-1" />
                        User
                      </ToggleGroupItem>
                      <ToggleGroupItem
                        value="true"
                        className="data-[state=on]:bg-white dark:data-[state=on]:bg-gray-800 data-[state=on]:text-purple-600 dark:data-[state=on]:text-purple-400 data-[state=on]:shadow-sm rounded-md px-3 py-1 text-[10px] font-medium"
                      >
                        <Shield className="h-3 w-3 mr-1" />
                        Admin
                      </ToggleGroupItem>
                    </ToggleGroup>
                    <AnimatePresence>
                      {user && isFocused.isAdminUser && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Button
                            className="h-8 w-8 p-0 bg-green-500 hover:bg-green-600 rounded-lg"
                            type="button"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1 w-full">
                  <Label
                    htmlFor="EMAIL_ADDRESS"
                    className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1"
                  >
                    <Mail className="h-3 w-3 text-red-500" />
                    Email
                  </Label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Input
                        name="EMAIL_ADDRESS"
                        id="EMAIL_ADDRESS"
                        type="email"
                        placeholder="user@example.com"
                        className="
    h-8 pl-8 pr-3 text-xs 
    bg-gray-100 dark:bg-gray-900 
    border-0 
    outline-none 
    ring-0 
    focus:ring-0 
    focus:outline-none 
    focus:border-0 
    hover:border-0 
    active:border-0 
    shadow-none
  "
                        value={formData.EMAIL_ADDRESS}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    </div>
                    <AnimatePresence>
                      {user && isFocused.EMAIL_ADDRESS && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Button
                            className="h-8 w-8 p-0 bg-green-500 hover:bg-green-600 rounded-lg"
                            type="button"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <AnimatePresence>
                    {errors.EMAIL_ADDRESS && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[9px] text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-2.5 w-2.5" />{" "}
                        {errors.EMAIL_ADDRESS}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Two Column Layout for Compact Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {/* Mobile */}
                <div className="space-y-1">
                  <Label
                    htmlFor="MOBILE_NUMBER"
                    className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1"
                  >
                    <Phone className="h-3 w-3 text-green-500" />
                    Mobile
                  </Label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Input
                        name="MOBILE_NUMBER"
                        id="MOBILE_NUMBER"
                        type="text"
                        placeholder="10-digit number"
                        maxLength={10}
                        className="
    h-8 pl-8 pr-3 text-xs 
    bg-gray-100 dark:bg-gray-900 
    border-0 
    outline-none 
    ring-0 
    focus:ring-0 
    focus:outline-none 
    focus:border-0 
    hover:border-0 
    active:border-0 
    shadow-none
  "
                        value={formData.MOBILE_NUMBER}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    </div>
                    <AnimatePresence>
                      {user && isFocused.MOBILE_NUMBER && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Button
                            className="h-8 w-8 p-0 bg-green-500 hover:bg-green-600 rounded-lg"
                            type="button"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <AnimatePresence>
                    {errors.MOBILE_NUMBER && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[9px] text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-2.5 w-2.5" />{" "}
                        {errors.MOBILE_NUMBER}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* Full Name */}
                <div className="space-y-1">
                  <Label
                    htmlFor="FULL_NAME"
                    className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1"
                  >
                    <User className="h-3 w-3 text-indigo-500" />
                    Full Name
                  </Label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Input
                        name="FULL_NAME"
                        id="FULL_NAME"
                        type="text"
                        placeholder="Full name"
                        className="
    h-8 pl-8 pr-3 text-xs 
    bg-gray-100 dark:bg-gray-900 
    border-0 
    outline-none 
    ring-0 
    focus:ring-0 
    focus:outline-none 
    focus:border-0 
    hover:border-0 
    active:border-0 
    shadow-none
    
  "
                        value={formData.FULL_NAME}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    </div>
                    <AnimatePresence>
                      {user && isFocused.FULL_NAME && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <Button
                            className="h-8 w-8 p-0 bg-green-500 hover:bg-green-600 rounded-lg"
                            type="button"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <AnimatePresence>
                    {errors.FULL_NAME && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[9px] text-red-500 flex items-center gap-1"
                      >
                        <AlertCircle className="h-2.5 w-2.5" />{" "}
                        {errors.FULL_NAME}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </form>
      </div>

      {/* Compact Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 px-5 py-2.5"
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1.5 text-[9px] text-gray-500 dark:text-gray-400">
              <Building2 className="h-3 w-3" />
              <span> DOMAIN NAME</span>
            </div>
            <div>
              <Badge className="flex items-center gap-1.5 text-[10px] bg-blue-100 dark:bg-blue-900 text-blue-500 dark:text-blue-400">
                <input
                  name="DOMAIN_NAME"
                  id="DOMAIN_NAME"
                  type="text"
                  placeholder="Enter Domaain"
                  className="h-6 border-none outline-none bg-transparent focus:border-none focus:outline-none text-black dark:text-white"
                  value={formData.DOMAIN_NAME}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </Badge>
            </div>
          </div>

          {/* <div className="flex items-center gap-1.5 text-[9px] text-gray-500 dark:text-gray-400">
            <CheckCircle2 className="h-3 w-3 text-blue-500" />
            <span>All fields required</span>
          </div> */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              type="button"
              onClick={onClose}
              className="h-7 px-4 text-[10px] font-medium rounded-lg border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="h-7 px-5 text-[10px] font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-1.5">
                  <BeatLoader size={6} color="white" />
                  <span>Saving...</span>
                </div>
              ) : user ? (
                <div className="flex items-center gap-1.5">
                  <Check className="h-3 w-3" />
                  <span>Update</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <UserPlus className="h-3 w-3" />
                  <span>Create User</span>
                </div>
              )}
            </Button>
          </div>
        </div>
      </motion.div>
    </DialogContent>
  );
};

export default UserCreateModal;
