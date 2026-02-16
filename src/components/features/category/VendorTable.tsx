// import { DataTable } from '@/components/common/DataTable';
// import { Button } from '@/components/ui/button';
// import { ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
// import { Checkbox } from '@/components/ui/checkbox';
// import type { ColumnDef } from '@tanstack/react-table';
// import type { Category } from '@/types';

// interface VendorTableProps {
//   categories: Category[];
//   loading: boolean;
//   error: string | null;
//   onEdit: (category: Category) => void;
//   onDelete: (category: Category) => void;
// }

// export function VendorTable({ categories, loading, error, onEdit, onDelete }: VendorTableProps) {
//   const columns: ColumnDef<Category>[] = [
//     {
//       id: 'select',
//       header: ({ table }) => (
//         <Checkbox
//           checked={table.getIsAllPageRowsSelected()}
//           onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
//           aria-label="Select all"
//         />
//       ),
//       cell: ({ row }) => (
//         <Checkbox
//           checked={row.getIsSelected()}
//           onCheckedChange={(value) => row.toggleSelected(!!value)}
//           aria-label="Select row"
//         />
//       ),
//       enableSorting: false,
//       enableHiding: false,
//     },
//     {
//       accessorKey: 'VENDOR_NAME',
//       header: ({ column }) => (
//         <Button
//           variant="ghost"
//           onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
//           className="p-0 font-semibold hover:bg-muted"
//         >
//           Vendor Name
//           <ArrowUpDown className="ml-2 h-4 w-4" />
//         </Button>
//       ),
//       cell: ({ row }) => (
//         <div
//           className="capitalize"
//           title={row.getValue('VENDOR_NAME') || '-'}
//         >
//           {row.getValue('VENDOR_NAME') || '-'}
//         </div>
//       ),
//       enableSorting: true,
//       enableHiding: true,
//     },
//     {
//       accessorKey: 'VENDOR_ID',
//       header: () => <div className="font-semibold">Vendor ID</div>,
//       cell: ({ row }) => (
//         <div
//           className="capitalize"
//           title={row.getValue('VENDOR_ID') || '-'}
//         >
//           {row.getValue('VENDOR_ID') || '-'}
//         </div>
//       ),
//       enableSorting: true,
//       enableHiding: true,
//     },
//     {
//       accessorKey: 'ADDRESS_LOCATION',
//       header: () => <div className="font-semibold">Address Location</div>,
//       cell: ({ row }) => (
//         <div
//           className="capitalize"
//           title={row.getValue('ADDRESS_LOCATION') || '-'}
//         >
//           {row.getValue('ADDRESS_LOCATION') || '-'}
//         </div>
//       ),
//       enableSorting: true,
//       enableHiding: true,
//     },
//     {
//       accessorKey: 'ADDRESS_POSTAL',
//       header: () => <div className="font-semibold">Address Postal</div>,
//       cell: ({ row }) => (
//         <div
//           className="capitalize"
//           title={row.getValue('ADDRESS_POSTAL') || '-'}
//         >
//           {row.getValue('ADDRESS_POSTAL') || '-'}
//         </div>
//       ),
//       enableSorting: true,
//       enableHiding: true,
//     },
//     {
//       accessorKey: 'ACCOUNT_CODE',
//       header: () => <div className="font-semibold">Account Code</div>,
//       cell: ({ row }) => (
//         <div
//           className="capitalize"
//           title={row.getValue('ACCOUNT_CODE') || '-'}
//         >
//           {row.getValue('ACCOUNT_CODE') || '-'}
//         </div>
//       ),
//       enableSorting: true,
//       enableHiding: true,
//     },
//     {
//       id: 'action',
//       header: () => <div className="font-semibold">Action</div>,
//       cell: ({ row }) => {
//         const item = row.original;
//         return (
//           <DropdownMenu>
//             <DropdownMenuTrigger asChild>
//               <Button variant="ghost" className="h-8 w-8 p-0">
//                 <span className="sr-only">Open menu</span>
//                 <MoreHorizontal className="h-4 w-4" />
//               </Button>
//             </DropdownMenuTrigger>
//             <DropdownMenuContent align="end">
//               <DropdownMenuLabel>Actions</DropdownMenuLabel>
//               <DropdownMenuSeparator />
//               <DropdownMenuItem
//                 onClick={() => onEdit(item)}
//                 className="flex items-center gap-2"
//               >
//                 <Pencil className="h-4 w-4" /> Edit
//               </DropdownMenuItem>
//               <DropdownMenuItem
//                 className="flex items-center gap-2 text-destructive"
//                 onClick={() => onDelete(item)}
//               >
//                 <Trash2 className="h-4 w-4" /> Delete
//               </DropdownMenuItem>
//             </DropdownMenuContent>
//           </DropdownMenu>
//         );
//       },
//       enableSorting: false,
//       enableHiding: false,
//     },
//   ];

//   return <DataTable columns={columns} data={categories} loading={loading} error={error} />;
// }

import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2, Eye, Building2, MapPin, FileText,  BadgeCheck, AlertCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
// import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { ColumnDef } from '@tanstack/react-table';
import type { Category } from '@/types';
// import { useState } from 'react';

interface VendorTableProps {
  categories: Category[];
  loading: boolean;
  error: string | null;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  onView: (category: Category) => void;
  onCreate: () => void;
}

export function VendorTable({ 
  categories, 
  loading, 
  error, 
  onEdit, 
  onDelete, 
  onView,
//   onCreate 
}: VendorTableProps) {
//   const [searchTerm, setSearchTerm] = useState('');


  const getVendorInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const columns: ColumnDef<Category>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="border-muted-foreground/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 40,
    },
    {
      id: 'VENDOR_ID',
      header: ({ column }) => <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="p-0 ml-2  font-semibold text-sm hover:bg-transparent hover:text-primary transition-colors">VENDOR <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" /></Button>,
      cell: ({ row }) => {
        const vendorName = row.getValue('VENDOR_NAME') as string;
        const vendorId = row.getValue('VENDOR_ID') as string;
        
        return (
          <div className="flex items-center gap-3 ml-2">
            <Avatar className="h-10 w-10 border border-muted-foreground/10 bg-gradient-to-br from-primary/10 to-secondary/10">
              <AvatarFallback className="bg-gradient-to-br from-primary/20 to-secondary/20 text-primary font-semibold">
                {getVendorInitials(vendorName || 'V')}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium truncate text-foreground">
                  {vendorName || 'Unnamed Vendor'}
                </span>
                <Badge 
                  variant='default' 
                  className={`text-xs px-2 py-0.5 bg-green-500/10 text-green-600 border-green-200`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full mr-1 bg-green-500`} />
                  Active
                </Badge>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <BadgeCheck className="h-3 w-3 text-blue-500" />
                <span>ID: {vendorId || 'N/A'}</span>
              </div>
            </div>
          </div>
        );
      },
      enableSorting: true,
    },
    {
      accessorKey: 'VENDOR_NAME',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="p-0 hidden font-semibold text-sm hover:bg-transparent hover:text-primary transition-colors"
        >
          Vendor Name
          <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="max-w-[200px]">
          <div className="font-medium hidden text-foreground truncate">
            {row.getValue('VENDOR_NAME') || '-'}
          </div>
        </div>
      ),
      enableSorting: true,
      enableHiding: true,
    },
     {
      accessorKey: 'VENDOR_ID',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="p-0 hidden font-semibold text-sm hover:bg-transparent hover:text-primary transition-colors"
        >
          Vendor ID
          <ArrowUpDown className="ml-2 h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="max-w-[200px]">
          <div className="font-medium hidden text-foreground truncate">
            {row.getValue('VENDOR_ID') || '-'}
          </div>
        </div>
      ),
      enableSorting: true,
      enableHiding: true,
    },
    {
      accessorKey: 'ADDRESS_LOCATION',
      header: () => (
        <div className="font-semibold text-sm text-muted-foreground flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5" />
          LOCATION
        </div>
      ),
      cell: ({ row }) => {
        const address = row.getValue('ADDRESS_LOCATION') as string;
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="max-w-[180px]">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <span className="text-sm truncate text-foreground/80">
                      {address || 'No address'}
                    </span>
                  </div>
                </div>
              </TooltipTrigger>
              {address && (
                <TooltipContent>
                  <p className="max-w-xs">{address}</p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        );
      },
    },
    {
      accessorKey: 'ADDRESS_POSTAL',
      header: () => (
        <div className="font-semibold text-sm text-muted-foreground flex items-center gap-2">
          <FileText className="h-3.5 w-3.5" />
          POSTAL CODE
        </div>
      ),
      cell: ({ row }) => (
        <Badge variant="outline" className="font-normal text-xs px-2 py-1 border-muted-foreground/20">
          {row.getValue('ADDRESS_POSTAL') || 'N/A'}
        </Badge>
      ),
    },
    {
      accessorKey: 'ACCOUNT_CODE',
      header: () => (
        <div className="font-semibold text-sm text-muted-foreground flex items-center gap-2">
          <Building2 className="h-3.5 w-3.5" />
          ACCOUNT
        </div>
      ),
      cell: ({ row }) => (
        <div className="font-mono text-sm font-medium bg-gradient-to-r from-primary/5 to-transparent px-3 py-1.5 rounded-md border border-primary/10 text-primary">
          {row.getValue('ACCOUNT_CODE') || 'N/A'}
        </div>
      ),
    },
    // {
    //   id: 'contact',
    //   header: () => <div className="font-semibold text-sm text-muted-foreground">CONTACT INFO</div>,
    //   cell: () => (
    //     <div className="flex items-center gap-3">
    //       <TooltipProvider>
    //         <Tooltip>
    //           <TooltipTrigger asChild>
    //             <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-blue-100 hover:text-blue-600">
    //               <Mail className="h-4 w-4" />
    //             </Button>
    //           </TooltipTrigger>
    //           <TooltipContent>
    //             <p>Send Email</p>
    //           </TooltipContent>
    //         </Tooltip>
    //       </TooltipProvider>
    //       <TooltipProvider>
    //         <Tooltip>
    //           <TooltipTrigger asChild>
    //             <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-green-100 hover:text-green-600">
    //               <Phone className="h-4 w-4" />
    //             </Button>
    //           </TooltipTrigger>
    //           <TooltipContent>
    //             <p>Call Vendor</p>
    //           </TooltipContent>
    //         </Tooltip>
    //       </TooltipProvider>
    //     </div>
    //   ),
    // },
    {
      id: 'actions',
      header: () => <div className="font-semibold text-sm text-muted-foreground">ACTIONS</div>,
      cell: ({ row }) => {
        const item = row.original;
    
        
        return (
          <div className="flex items-center gap-2">
            {/* <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onView(item)}
                    className="h-8 w-8 rounded-full hover:bg-blue-100 hover:text-blue-600"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Details</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider> */}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="h-8 w-8 rounded-full hover:bg-muted"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="end" 
                className="w-48 border border-muted-foreground/10 shadow-lg"
              >
                <DropdownMenuLabel className="font-semibold text-foreground">
                  Vendor Actions
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-muted-foreground/10" />
                <DropdownMenuItem 
                  onClick={() => onView(item)}
                  className="cursor-pointer hover:bg-muted/50 focus:bg-muted/50"
                >
                  <Eye className="mr-2 h-4 w-4 text-blue-500" />
                  <span>View Details</span>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => onEdit(item)}
                  className="cursor-pointer hover:bg-muted/50 focus:bg-muted/50"
                >
                  <Pencil className="mr-2 h-4 w-4 text-amber-500" />
                  <span>Edit Vendor</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-muted-foreground/10" />
                <DropdownMenuItem 
                  onClick={() => onDelete(item)}
                  className="cursor-pointer text-destructive hover:bg-destructive/10 focus:bg-destructive/10"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete Vendor</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      enableSorting: false,
      size: 100,
    },
  ];

  if (loading) {
    return (
      <Card className="border-muted-foreground/20 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <div>
              <Skeleton className="h-7 w-48 mb-2" />
              <Skeleton className="h-4 w-64" />
            </div>
            <Skeleton className="h-9 w-32" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="border-red-200 bg-red-50">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="text-red-700">
          {error}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="shadow-none border-none overflow-hidden p-0">
      {/* <CardHeader className="pb-3 shadow-none border-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Vendor Management
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Manage your vendor accounts and information
            </CardDescription>
          </div>
          <Button 
            onClick={onCreate}
            className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-sm"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Vendor
          </Button>
        </div>
      </CardHeader> */}
      
      <CardContent className="p-2 shadow-none border-none">
        {/* <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search vendors by name, ID, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-muted-foreground/20 focus:border-primary/50"
            />
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2 border-muted-foreground/20">
              <Filter className="h-4 w-4" />
              Filter
            </Button>
            <Button variant="outline" size="sm" className="gap-2 border-muted-foreground/20">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </div> */}

        <div className="rounded-lg shadow-none border-none overflow-hidden">
          <DataTable 
            columns={columns} 
            data={categories} 
            loading={false}
            error={null}
          />
        </div>

        {/* <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6 border-t border-muted-foreground/10">
          <div className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{categories.length}</span> vendors
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-muted-foreground/20">
              ←
            </Button>
            <Button variant="outline" size="sm" className="h-8 border-muted-foreground/20">
              1
            </Button>
            <Button variant="ghost" size="sm" className="h-8">
              2
            </Button>
            <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-muted-foreground/20">
              →
            </Button>
          </div>
        </div> */}
      </CardContent>
    </Card>
  );
}