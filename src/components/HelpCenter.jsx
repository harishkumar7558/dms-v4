import {
  Plus,
  Filter,
  ChevronRight,
  Search,
  MessageCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  Settings,
  MoreHorizontal,
  Calendar,
  User,
  X,
  Type,
  Image,
  Smile,
  Paperclip,
  Link,
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

const initialTickets = [
  {
    id: 1,
    title: "Critical Website Performance Issues",
    date: "2025-09-25",
    status: "Open",
    priority: "Critical",
    description:
      "Homepage loading time exceeds 5 seconds causing user drop-off. Multiple customers have reported slow loading times affecting their user experience. Need immediate attention to prevent further revenue loss.",
    assignee: "John Smith",
    category: "Technical",
    lastUpdate: "2 hours ago",
    fullDescription:
      "The website homepage is experiencing significant performance degradation with loading times exceeding 5 seconds. This is causing a 40% increase in bounce rates and affecting conversion rates. The issue appears to be related to unoptimized images and inefficient database queries.",
  },
  {
    id: 2,
    title: "Database Query Optimization",
    date: "2025-09-24",
    status: "In Progress",
    priority: "High",
    description: "Slow query performance affecting dashboard load times",
    assignee: "Sarah Johnson",
    category: "Backend",
    lastUpdate: "1 day ago",
    fullDescription:
      "Dashboard queries are taking up to 8 seconds to load user data. This is affecting all users accessing their analytics dashboard. The issue requires query optimization and potential database indexing improvements.",
  },
  {
    id: 3,
    title: "Dashboard UI/UX Improvements",
    date: "2025-09-23",
    status: "Completed",
    priority: "Medium",
    description: "Modernize dashboard interface for better user experience",
    assignee: "Mike Davis",
    category: "Design",
    lastUpdate: "3 days ago",
    fullDescription:
      "Complete redesign of the user dashboard to improve usability and modernize the interface. Includes new navigation patterns, improved data visualization components, and enhanced mobile responsiveness.",
  },
  {
    id: 4,
    title: "Payment Gateway Integration",
    date: "2025-09-22",
    status: "Open",
    priority: "High",
    description: "Implement Stripe payment processing for premium features",
    assignee: "Alex Chen",
    category: "Integration",
    lastUpdate: "4 days ago",
    fullDescription:
      "Integration of Stripe payment gateway to handle subscription payments for premium features. Includes secure token handling, subscription management, and compliance with PCI DSS standards.",
  },
  {
    id: 5,
    title: "Mobile App Compatibility Fix",
    date: "2025-09-21",
    status: "In Progress",
    priority: "Medium",
    description: "Resolve iOS 17 compatibility issues with push notifications",
    assignee: "Emma Wilson",
    category: "Mobile",
    lastUpdate: "5 days ago",
    fullDescription:
      "iOS 17 update broke push notification functionality for 30% of our mobile users. The issue requires updates to notification handling and compatibility fixes for the latest iOS APIs.",
  },
  {
    id: 6,
    title: "API Documentation Update",
    date: "2025-09-20",
    status: "Completed",
    priority: "Low",
    description: "Update REST API documentation with new endpoints",
    assignee: "David Brown",
    category: "Documentation",
    lastUpdate: "1 week ago",
    fullDescription:
      "Comprehensive update to API documentation including new endpoints for user management, analytics, and reporting features. Added code examples for multiple programming languages.",
  },
];

const statusConfig = {
  Open: {
    color: "bg-red-50 text-red-700 border-red-200",
    icon: AlertCircle,
    bgClass: "bg-gradient-to-br from-red-500 to-red-600",
    borderClass: "border-l-red-500",
  },
  "In Progress": {
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: Clock,
    bgClass: "bg-gradient-to-br from-blue-500 to-blue-600",
    borderClass: "border-l-blue-500",
  },
  Completed: {
    color: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle,
    bgClass: "bg-gradient-to-br from-green-500 to-green-600",
    borderClass: "border-l-green-500",
  },
};

const priorityConfig = {
  Critical: "bg-red-500 text-white",
  High: "bg-orange-500 text-white",
  Medium: "bg-yellow-500 text-white",
  Low: "bg-green-500 text-white",
};

export default function ProfessionalHelpCenter() {
  const [tickets, setTickets] = useState(initialTickets);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [ticketName, setTicketName] = useState("");
  const [priority, setPriority] = useState("medium");
  const [ticketType, setTicketType] = useState("");
  const [assignTo, setAssignTo] = useState("");
  const [message, setMessage] = useState("");

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    All: tickets.length,
    Open: tickets.filter((t) => t.status === "Open").length,
    "In Progress": tickets.filter((t) => t.status === "In Progress").length,
    Completed: tickets.filter((t) => t.status === "Completed").length,
  };

  const handleCreateTicket = () => {
    if (!ticketName.trim()) return;

    const newTicket = {
      id: Math.max(...tickets.map((t) => t.id)) + 1,
      title: ticketName,
      date: new Date().toISOString().split("T")[0],
      status: "Open",
      priority: priority.charAt(0).toUpperCase() + priority.slice(1),
      description:
        message.substring(0, 100) + (message.length > 100 ? "..." : ""),
      fullDescription: message,
      assignee: assignTo || "Unassigned",
      category: ticketType || "General",
      lastUpdate: "Just now",
    };

    setTickets([newTicket, ...tickets]);
    setShowCreateModal(false);
    resetForm();
  };

  const resetForm = () => {
    setTicketName("");
    setPriority("medium");
    setTicketType("");
    setAssignTo("");
    setMessage("");
  };

  return (
    <div className="min-h-screen">
      <div className="w-full">
        <h2 className="text-2xl font-bold mb-4">Support Ticketing System</h2>

        {/* Filters and Search */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search tickets, categories, or assignees..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Status Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(statusCounts).map(([status, count]) => (
              <Button
                key={status}
                variant={statusFilter === status ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(status)}
                className={
                  statusFilter === status
                    ? "bg-slate-900 hover:bg-slate-800"
                    : ""
                }
              >
                {status}
                <Badge variant="secondary" className="ml-2 text-xs">
                  {count}
                </Badge>
              </Button>
            ))}
          </div>
          <Button
            className="bg-slate-900 h-8 hover:bg-slate-800"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Ticket
          </Button>
        </div>

        {/* Ticket Grid */}
        <div className="space-y-4">
          {filteredTickets.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No tickets found
                </h3>
                <p className="text-slate-600">
                  Try adjusting your search criteria or create a new ticket
                </p>
                <Button
                  className="mt-4 bg-slate-900 hover:bg-slate-800"
                  onClick={() => setShowCreateModal(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Ticket
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-2">
              {filteredTickets.map((ticket) => {
                const statusInfo = statusConfig[ticket.status];
                const IconComponent = statusInfo.icon;

                return (
                  <Card
                    key={ticket.id}
                    className={`hover:shadow-lg transition-all duration-300 px-2 py-2 rounded-lg group cursor-pointer`}
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    <CardHeader className="px-1 relative">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-4 bg-slate-200 rounded-lg group-hover:bg-slate-300 transition-colors">
                            <IconComponent className="w-4 h-4 text-slate-600" />
                          </div>
                        
                          <CardTitle className="text-lg w-full truncate leading-tight group-hover:text-slate-600 transition-colors">
                            <div className="truncate w-3/4 mb-1">
                              {ticket.title}
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge
                                variant="outline"
                                className={`${statusInfo.color}`}
                              >
                                {ticket.status}
                              </Badge>
                              <Badge
                                className={priorityConfig[ticket.priority]}
                              >
                                {ticket.priority}
                              </Badge>
                            </div>
                          </CardTitle>
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-fit absolute top-2 right-1 rounded-full justify-between bg-blue-50 text-blue-500 hover:bg-blue-100 hover:text-blue-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTicket(ticket);
                        }}
                      >
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Ticket Detail Dialog */}
      <Dialog open={selectedTicket !== null} onOpenChange={() => setSelectedTicket(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0">
          {selectedTicket && (
            <>
              <DialogHeader className="p-6 border-b">
                <DialogTitle className="text-2xl font-bold text-gray-900">
                  {selectedTicket.title}
                </DialogTitle>
              </DialogHeader>
              
              <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
                <div className="p-6 space-y-6">
                  {/* Header Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Status
                      </label>
                      <Badge
                        variant="outline"
                        className={statusConfig[selectedTicket.status].color}
                      >
                        {selectedTicket.status}
                      </Badge>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Priority
                      </label>
                      <Badge className={priorityConfig[selectedTicket.priority]}>
                        {selectedTicket.priority}
                      </Badge>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Category
                      </label>
                      <span className="text-sm text-gray-900">
                        {selectedTicket.category}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Assignee
                      </label>
                      <span className="text-sm text-gray-900">
                        {selectedTicket.assignee}
                      </span>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Created Date
                      </label>
                      <span className="text-sm text-gray-900">
                        {selectedTicket.date}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Last Updated
                      </label>
                      <span className="text-sm text-gray-900">
                        {selectedTicket.lastUpdate}
                      </span>
                    </div>
                  </div>

                  {/* Full Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-3">
                      Description
                    </label>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-700 leading-relaxed">
                        {selectedTicket.fullDescription}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
                <Button variant="outline" onClick={() => setSelectedTicket(null)}>
                  Close
                </Button>
                <Button className="bg-slate-900 hover:bg-slate-800">
                  Edit Ticket
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Ticket Dialog */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader className="p-6 border-b">
            <DialogTitle className="text-2xl font-bold text-gray-900">
              Create New Ticket
            </DialogTitle>
          </DialogHeader>
          
          <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
            <div className="p-6 space-y-6">
              {/* Ticket Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ticket Name
                </label>
                <Input
                  type="text"
                  placeholder="Enter ticket title"
                  value={ticketName}
                  onChange={(e) => setTicketName(e.target.value)}
                  className="w-full"
                />
              </div>

              {/* Priority and Type */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {["high", "medium", "low"].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setPriority(level)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                          priority === level
                            ? level === "high"
                              ? "bg-red-100 text-red-700 border border-red-200"
                              : level === "medium"
                              ? "bg-yellow-100 text-yellow-700 border border-yellow-200"
                              : "bg-green-100 text-green-700 border border-green-200"
                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                        }`}
                      >
                        • {level.charAt(0).toUpperCase() + level.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ticket Type
                  </label>
                  <select
                    value={ticketType}
                    onChange={(e) => setTicketType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select type</option>
                    <option value="Technical">Technical</option>
                    <option value="Design">Design</option>
                    <option value="Backend">Backend</option>
                    <option value="Mobile">Mobile</option>
                    <option value="Integration">Integration</option>
                  </select>
                </div>
              </div>

              {/* Assignee */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assign To
                </label>
                <select
                  value={assignTo}
                  onChange={(e) => setAssignTo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select assignee</option>
                  <option value="John Smith">John Smith</option>
                  <option value="Sarah Johnson">Sarah Johnson</option>
                  <option value="Mike Davis">Mike Davis</option>
                  <option value="Alex Chen">Alex Chen</option>
                  <option value="Emma Wilson">Emma Wilson</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  placeholder="Describe the issue or request in detail..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateModal(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateTicket}
              className="bg-slate-900 hover:bg-slate-800"
              disabled={!ticketName.trim()}
            >
              Create Ticket
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8">
        <Button
          size="lg"
          className="rounded-full h-14 w-14 shadow-2xl bg-slate-900 hover:bg-slate-800 hover:scale-110 transition-all duration-300"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}