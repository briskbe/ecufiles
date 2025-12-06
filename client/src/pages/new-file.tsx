import { useState, useRef } from "react";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Upload, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export default function NewFile() {
  const [, setLocation] = useLocation();
  const { user, refreshUser } = useAuth();
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleGeneration, setVehicleGeneration] = useState("");
  const [engine, setEngine] = useState("");
  const [vin, setVin] = useState("");
  const [ecuType, setEcuType] = useState("");
  const [toolUsed, setToolUsed] = useState("");
  const [tuningStage, setTuningStage] = useState("stage1");
  const [additionalComments, setAdditionalComments] = useState("");

  const [options, setOptions] = useState({
    dpf: false,
    egr: false,
    adblue: false,
    vmax: false,
  });

  const stagePrices: Record<string, number> = { stage1: 3, stage2: 5, original: 2 };
  const optionPrice = 1;

  const selectedOptions = Object.entries(options).filter(([, v]) => v).map(([k]) => k);
  const totalCredits = (stagePrices[tuningStage] || 3) + selectedOptions.length * optionPrice;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!vehicleMake || !vehicleModel || !tuningStage) {
      setError(t("fillRequiredFields"));
      return;
    }
    if (!selectedFile) {
      setError(t("selectFileToUpload"));
      return;
    }

    setIsSubmitting(true);
    setError("");

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("vehicleMake", vehicleMake);
    formData.append("vehicleModel", vehicleModel);
    formData.append("vehicleGeneration", vehicleGeneration);
    formData.append("engine", engine);
    formData.append("vin", vin);
    formData.append("ecuType", ecuType);
    formData.append("toolUsed", toolUsed);
    formData.append("tuningStage", tuningStage);
    formData.append("options", JSON.stringify(selectedOptions));
    formData.append("additionalComments", additionalComments);

    try {
      const res = await fetch("/api/files/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || t("uploadFailed"));
      }

      await refreshUser();
      setLocation("/files");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold" data-testid="page-title">{t("uploadNewFile")}</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">{t("submitYourEcu")}</p>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-md text-sm mb-6" data-testid="error-message">
            {error}
          </div>
        )}

        <div className="grid gap-6 md:gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t("vehicleInformation")}</CardTitle>
                <CardDescription>{t("enterVehicleDetails")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("vehicleMake")} *</Label>
                    <Select value={vehicleMake} onValueChange={setVehicleMake}>
                      <SelectTrigger data-testid="select-make"><SelectValue placeholder={t("selectMake")} /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Audi">Audi</SelectItem>
                        <SelectItem value="BMW">BMW</SelectItem>
                        <SelectItem value="Volkswagen">Volkswagen</SelectItem>
                        <SelectItem value="Mercedes-Benz">Mercedes-Benz</SelectItem>
                        <SelectItem value="Porsche">Porsche</SelectItem>
                        <SelectItem value="Ford">Ford</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("model")} *</Label>
                    <Input placeholder="e.g. 330d" value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)} data-testid="input-model" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("generationYear")}</Label>
                    <Input placeholder="e.g. F30 / 2015" value={vehicleGeneration} onChange={(e) => setVehicleGeneration(e.target.value)} data-testid="input-generation" />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("engine")}</Label>
                    <Input placeholder="e.g. 3.0L N57" value={engine} onChange={(e) => setEngine(e.target.value)} data-testid="input-engine" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t("vinOptional")}</Label>
                  <Input placeholder="Vehicle Identification Number" className="font-mono uppercase" value={vin} onChange={(e) => setVin(e.target.value)} data-testid="input-vin" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("ecuDetailsUpload")}</CardTitle>
                <CardDescription>{t("uploadReadFile")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t("ecuType")}</Label>
                    <Input placeholder="e.g. Bosch EDC17C50" value={ecuType} onChange={(e) => setEcuType(e.target.value)} data-testid="input-ecu" />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("toolUsed")}</Label>
                    <Select value={toolUsed} onValueChange={setToolUsed}>
                      <SelectTrigger data-testid="select-tool"><SelectValue placeholder={t("selectTool")} /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Alientech Kess V3">Alientech Kess V3</SelectItem>
                        <SelectItem value="Autotuner">Autotuner</SelectItem>
                        <SelectItem value="CMD Flash">CMD Flash</SelectItem>
                        <SelectItem value="MagicMotorsport Flex">MagicMotorsport Flex</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".bin,.ori,.dat"
                  className="hidden"
                  data-testid="input-file"
                />
                <div 
                  className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:bg-muted/50 transition-colors cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  data-testid="dropzone"
                >
                  <div className="h-12 w-12 rounded-full bg-muted group-hover:bg-background flex items-center justify-center mx-auto mb-4 border border-border">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                  </div>
                  {selectedFile ? (
                    <>
                      <h3 className="font-medium text-primary">{selectedFile.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </>
                  ) : (
                    <>
                      <h3 className="font-medium">{t("dragDropHere")}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{t("orClickBrowse")}</p>
                    </>
                  )}
                  <p className="text-xs text-muted-foreground mt-4">{t("supportedFormats")}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("modificationOptions")}</CardTitle>
                <CardDescription>{t("selectTuningServices")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-base">{t("tuningStage")} *</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    {[
                      { id: "stage1", label: t("stage1"), desc: t("softwareOptimization"), credits: 3 },
                      { id: "stage2", label: t("stage2"), desc: t("exhaustIntakeMods"), credits: 5 },
                      { id: "original", label: t("originalFile"), desc: t("restoreStock"), credits: 2 },
                    ].map((stage) => (
                      <div key={stage.id} className="relative">
                        <input
                          type="radio"
                          name="stage"
                          id={stage.id}
                          className="peer sr-only"
                          checked={tuningStage === stage.id}
                          onChange={() => setTuningStage(stage.id)}
                        />
                        <Label
                          htmlFor={stage.id}
                          className={`flex flex-col sm:items-center justify-between rounded-md border-2 bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer h-full ${
                            tuningStage === stage.id ? "border-primary" : "border-muted"
                          }`}
                          data-testid={`radio-${stage.id}`}
                        >
                          <div className="flex sm:flex-col items-center sm:items-center gap-3 sm:gap-0 w-full">
                            <span className="font-bold text-base sm:text-lg sm:mb-1">{stage.label}</span>
                            <span className="text-xs text-muted-foreground sm:text-center hidden sm:block">{stage.desc}</span>
                            <span className="ml-auto sm:ml-0 sm:mt-2 text-sm font-bold text-primary">{stage.credits} Credits</span>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <Label className="text-base">{t("additionalOptions")} ({t("perCreditEach")})</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { id: "dpf", label: t("dpfOff"), desc: t("dpfDesc") },
                      { id: "egr", label: t("egrOff"), desc: t("egrDesc") },
                      { id: "adblue", label: t("adblueOff"), desc: t("adblueDesc") },
                      { id: "vmax", label: t("vmaxOff"), desc: t("vmaxDesc") },
                    ].map((opt) => (
                      <div key={opt.id} className="flex items-start space-x-3 space-y-0">
                        <Checkbox
                          id={opt.id}
                          checked={options[opt.id as keyof typeof options]}
                          onCheckedChange={(checked) => setOptions({ ...options, [opt.id]: checked })}
                          data-testid={`checkbox-${opt.id}`}
                        />
                        <div className="grid gap-1.5 leading-none">
                          <Label htmlFor={opt.id} className="font-medium cursor-pointer">{opt.label}</Label>
                          <p className="text-xs text-muted-foreground">{opt.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t("additionalComments")}</Label>
                  <Textarea
                    placeholder={t("anySpecificRequests")}
                    className="min-h-[100px]"
                    value={additionalComments}
                    onChange={(e) => setAdditionalComments(e.target.value)}
                    data-testid="input-comments"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle>{t("orderSummary")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("service")}</span>
                    <span>{tuningStage.charAt(0).toUpperCase() + tuningStage.slice(1)} {t("tuning")}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("baseCost")}</span>
                    <span>{stagePrices[tuningStage] || 3} {t("credits")}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t("options")} ({selectedOptions.length})</span>
                    <span>{selectedOptions.length * optionPrice} {t("credits")}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>{t("total")}</span>
                    <span className="text-primary" data-testid="text-total-credits">{totalCredits} {t("credits")}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {t("yourBalance")} <span className="font-bold">{user?.creditBalance || 0}</span> {t("credits")}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full h-11 text-base shadow-lg shadow-primary/25"
                    onClick={handleSubmit}
                    disabled={isSubmitting || (user?.creditBalance || 0) < totalCredits}
                    data-testid="button-submit"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t("uploading")}
                      </>
                    ) : (user?.creditBalance || 0) < totalCredits ? (
                      t("insufficientCredits")
                    ) : (
                      t("submitRequest")
                    )}
                  </Button>
                </CardFooter>
              </Card>

              <div className="bg-muted/50 rounded-lg p-4 flex gap-3 text-sm text-muted-foreground">
                <AlertCircle className="h-5 w-5 flex-shrink-0 text-orange-500" />
                <p>{t("ecuWarning")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
