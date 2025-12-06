import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Download, Eye, FileText } from "lucide-react";

export default function FileHistory() {
  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">File History</h1>
          <p className="text-muted-foreground mt-1">Manage and download your tuning files</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between bg-card p-4 rounded-lg border border-border">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by vehicle, VIN, or ID..." className="pl-10" />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              Filter
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-md border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>ID</TableHead>
                <TableHead>Vehicle Info</TableHead>
                <TableHead className="hidden md:table-cell">Details</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <TableRow key={i}>
                  <TableCell className="font-mono text-xs text-muted-foreground">#102{i}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">Audi A4 B9</span>
                      <span className="text-xs text-muted-foreground">2.0 TDI 190HP</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex flex-col text-xs text-muted-foreground">
                      <span>EDC17C74</span>
                      <span className="font-mono">WAUZZZ...992</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">Stage 1 + EGR</Badge>
                  </TableCell>
                  <TableCell>
                    {i === 1 ? (
                      <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10">Processing</Badge>
                    ) : (
                      <Badge variant="outline" className="text-green-500 border-green-500/30 bg-green-500/10">Completed</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    Today, 10:2{i} AM
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" disabled={i === 1}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}