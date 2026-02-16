import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Link } from "react-router-dom";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { callSoapService } from "@/api/callSoapService";
import { TableHead } from "@/components/ui/table";
import { ChevronRight, Delete, Edit, Plus, Trash } from "lucide-react";
import { CategoryTable } from "@/components/features/category/CategoryTable";
import { VendorTable } from "@/components/features/category/VendorTable";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const VendorMasterPage = () => {
  const { userData } = useAuth();

  const [data, setData] = useState([]);

  const { clientURL, userEmail, userName } = userData;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const payload = {
      DataModelName: "VENDOR_MASTER",
      WhereCondition: "",
      Orderby: "",
    };

    const response = await callSoapService(
      clientURL,
      "DataModel_GetData",
      payload,
    );
    setData(response);

    console.log("Vendor Master Data:", response);
  };

  const handleCreate = () => {
    setMode("create");
    setSelectedVendor({
      VENDOR_NAME: "",
      ADDRESS_LOCATION: "",
    });
    setIsDialogOpen(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2 px-2">
        <div>
          <CardTitle className="text-xl  font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Vendor Details
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Manage your vendor accounts and information
          </CardDescription>
        </div>
        {/* 
        <div>
          <Button
            variant="outline"
            className="ml-auto bg-primary text-primary-foreground hover:bg-primary/80 "
            onClick={handleCreate}
          >
            <Plus className="mr-2 h-4 w-4" /> Add Vendor
          </Button>
        </div> */}
      </div>

      <VendorTable
        categories={data}
        // loading={loading}
        // error={error}
        // onEdit={handleEdit}
        // onDelete={handleDelete}`
      />
    </div>
  );
};
