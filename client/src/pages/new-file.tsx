import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Upload, FileText, Check, AlertCircle } from "lucide-react";

export default function NewFile() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Upload New File</h1>
          <p className="text-muted-foreground mt-1">Submit your ECU read for modification</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Vehicle Information</CardTitle>
                <CardDescription>Enter details about the vehicle and ECU</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Vehicle Make</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Select make" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="audi">Audi</SelectItem>
                        <SelectItem value="bmw">BMW</SelectItem>
                        <SelectItem value="vw">Volkswagen</SelectItem>
                        <SelectItem value="mb">Mercedes-Benz</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Model</Label>
                    <Input placeholder="e.g. 330d" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Generation / Year</Label>
                    <Input placeholder="e.g. F30 / 2015" />
                  </div>
                  <div className="space-y-2">
                    <Label>Engine</Label>
                    <Input placeholder="e.g. 3.0L N57" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>VIN (Optional)</Label>
                  <Input placeholder="Vehicle Identification Number" className="font-mono uppercase" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>ECU Details & Upload</CardTitle>
                <CardDescription>Upload your read file (bin, ori, etc)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>ECU Type</Label>
                    <Input placeholder="e.g. Bosch EDC17C50" />
                  </div>
                  <div className="space-y-2">
                    <Label>Tool Used</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Select tool" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kess">Alientech Kess V3</SelectItem>
                        <SelectItem value="autotuner">Autotuner</SelectItem>
                        <SelectItem value="cmd">CMD Flash</SelectItem>
                        <SelectItem value="magic">MagicMotorsport Flex</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:bg-muted/50 transition-colors cursor-pointer group">
                  <div className="h-12 w-12 rounded-full bg-muted group-hover:bg-background flex items-center justify-center mx-auto mb-4 border border-border">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="font-medium">Drag and drop your file here</h3>
                  <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
                  <p className="text-xs text-muted-foreground mt-4">Supported formats: .bin, .ori, .dat (Max 8MB)</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Modification Options</CardTitle>
                <CardDescription>Select the tuning services you require</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-base">Tuning Stage</Label>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="relative">
                      <input type="radio" name="stage" id="stage1" className="peer sr-only" defaultChecked />
                      <Label htmlFor="stage1" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer h-full">
                        <span className="font-bold text-lg mb-1">Stage 1</span>
                        <span className="text-xs text-center text-muted-foreground">Software Optimization</span>
                        <span className="mt-2 text-sm font-bold text-primary">4 Credits</span>
                      </Label>
                    </div>
                    <div className="relative">
                      <input type="radio" name="stage" id="stage2" className="peer sr-only" />
                      <Label htmlFor="stage2" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer h-full">
                        <span className="font-bold text-lg mb-1">Stage 2</span>
                        <span className="text-xs text-center text-muted-foreground">Exhaust/Intake Mods</span>
                        <span className="mt-2 text-sm font-bold text-primary">6 Credits</span>
                      </Label>
                    </div>
                    <div className="relative">
                      <input type="radio" name="stage" id="eco" className="peer sr-only" />
                      <Label htmlFor="eco" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer h-full">
                        <span className="font-bold text-lg mb-1">Eco</span>
                        <span className="text-xs text-center text-muted-foreground">Fuel Saving</span>
                        <span className="mt-2 text-sm font-bold text-primary">4 Credits</span>
                      </Label>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label className="text-base">Additional Options</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-start space-x-3 space-y-0">
                      <Checkbox id="dpf" />
                      <div className="grid gap-1.5 leading-none">
                        <Label htmlFor="dpf" className="font-medium cursor-pointer">DPF Off</Label>
                        <p className="text-xs text-muted-foreground">Diesel Particulate Filter delete</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3 space-y-0">
                      <Checkbox id="egr" />
                      <div className="grid gap-1.5 leading-none">
                        <Label htmlFor="egr" className="font-medium cursor-pointer">EGR Off</Label>
                        <p className="text-xs text-muted-foreground">Exhaust Gas Recirculation delete</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3 space-y-0">
                      <Checkbox id="adblue" />
                      <div className="grid gap-1.5 leading-none">
                        <Label htmlFor="adblue" className="font-medium cursor-pointer">AdBlue/SCR Off</Label>
                        <p className="text-xs text-muted-foreground">SCR system disable</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3 space-y-0">
                      <Checkbox id="vmax" />
                      <div className="grid gap-1.5 leading-none">
                        <Label htmlFor="vmax" className="font-medium cursor-pointer">Vmax Off</Label>
                        <p className="text-xs text-muted-foreground">Speed limiter removal</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Additional Comments</Label>
                  <Textarea placeholder="Any specific requests or hardware modifications..." className="min-h-[100px]" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service</span>
                    <span>Stage 1 Tuning</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Cost</span>
                    <span>4 Credits</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Options</span>
                    <span>0 Credits</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-primary">4 Credits</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full h-11 text-base shadow-lg shadow-primary/25">
                    Submit Request
                  </Button>
                </CardFooter>
              </Card>

              <div className="bg-muted/50 rounded-lg p-4 flex gap-3 text-sm text-muted-foreground">
                <AlertCircle className="h-5 w-5 flex-shrink-0 text-orange-500" />
                <p>Ensure you have read the ECU correctly. We are not responsible for bricked ECUs due to bad reads.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}