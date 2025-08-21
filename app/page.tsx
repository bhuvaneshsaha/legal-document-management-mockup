"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { FileText, Upload, Check, X, Search, Undo2, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

const mockAssets = [
  {
    id: 1,
    name: "Contract_2024_001.pdf",
    submissionForms: [{ id: "sf1", name: "Consent_Form_A.pdf", uploadDate: "2024-01-15" }],
    photoReleases: [],
  },
  {
    id: 2,
    name: "Marketing_Photo_A.jpg",
    submissionForms: [],
    photoReleases: [
      { id: "pr1", name: "Photo_Release_John.pdf", uploadDate: "2024-01-10" },
      { id: "pr2", name: "Photo_Release_Jane.pdf", uploadDate: "2024-01-12" },
    ],
  },
  {
    id: 3,
    name: "Employee_Headshot_John.jpg",
    submissionForms: [],
    photoReleases: [],
  },
  {
    id: 4,
    name: "Product_Demo_Video.mp4",
    submissionForms: [
      { id: "sf2", name: "Video_Consent.pdf", uploadDate: "2024-01-08" },
      { id: "sf3", name: "Additional_Consent.pdf", uploadDate: "2024-01-09" },
    ],
    photoReleases: [],
  },
  {
    id: 5,
    name: "Conference_Group_Photo.jpg",
    submissionForms: [],
    photoReleases: [],
  },
  {
    id: 6,
    name: "Legal_Document_Draft.pdf",
    submissionForms: [],
    photoReleases: [],
  },
  {
    id: 7,
    name: "Brand_Guidelines.pdf",
    submissionForms: [{ id: "sf4", name: "Brand_Consent.pdf", uploadDate: "2024-01-05" }],
    photoReleases: [],
  },
  {
    id: 8,
    name: "Team_Building_Photos.zip",
    submissionForms: [],
    photoReleases: [{ id: "pr3", name: "Group_Release_1.pdf", uploadDate: "2024-01-20" }],
  },
]

type DocumentType = "submission" | "photo-release"
type Step = 1 | 2 | 3 | 4

interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
}

export default function LegalDocumentManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState<Step>(1)
  const [selectedDocType, setSelectedDocType] = useState<DocumentType | null>(null)
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [selectedAssets, setSelectedAssets] = useState<number[]>([])
  const [attachToAll, setAttachToAll] = useState<boolean | "all">(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showSuccess, setShowSuccess] = useState(false)

  const steps = [
    { number: 1, title: "Document Type", completed: currentStep > 1 },
    { number: 2, title: "Upload Files", completed: currentStep > 2 },
    { number: 3, title: "Select Assets", completed: currentStep > 3 },
    { number: 4, title: "Review", completed: currentStep > 4 },
    // { number: 5, title: "Confirm", completed: currentStep > 5 },
    // { number: 6, title: "Complete", completed: currentStep > 6 },
  ]

  const filteredAssets = mockAssets.filter((asset) => asset.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const unlinkedAssets = filteredAssets.filter((asset) => {
    if (selectedDocType === "submission") return asset.submissionForms.length === 0
    if (selectedDocType === "photo-release") return asset.photoReleases.length === 0
    return true
  })

  const handleFileUpload = (files: FileList) => {
    const newFiles: UploadedFile[] = Array.from(files).map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
    }))
    setUploadedFiles((prev) => [...prev, ...newFiles])
  }

  const removeFile = (fileId: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId))
  }

  const toggleAssetSelection = (assetId: number) => {
    setSelectedAssets((prev) => (prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]))
  }

  const handleNext = () => {
    if (currentStep < 6) {
      setCurrentStep((prev) => (prev + 1) as Step)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as Step)
    }
  }

  const handleConfirm = () => {
    setShowSuccess(true)
    setTimeout(() => {
      setIsModalOpen(false)
      setShowSuccess(false)
      setCurrentStep(1)
      setSelectedDocType(null)
      setUploadedFiles([])
      setSelectedAssets([])
      setAttachToAll(true)
    }, 2000)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getAffectedAssetsCount = () => {
    if (attachToAll) {
      return unlinkedAssets.length
    }
    return selectedAssets.length
  }

  const getAffectedAssets = () => {
    if (attachToAll) {
      return unlinkedAssets
    }
    return filteredAssets.filter((asset) => selectedAssets.includes(asset.id))
  }

  const getTotalDocumentCount = (type: DocumentType) => {
    return mockAssets.reduce((total, asset) => {
      return total + (type === "submission" ? asset.submissionForms.length : asset.photoReleases.length)
    }, 0)
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="font-serif font-black text-4xl text-foreground mb-2">Legal Document Management</h1>
          <p className="text-muted-foreground text-lg">Manage and attach legal documents to your asset collection</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-serif font-bold">Assets</CardTitle>
              <CardDescription>Total items in collection</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{mockAssets.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif font-bold">Submission Forms</CardTitle>
              <CardDescription>{getTotalDocumentCount("submission")} total documents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-secondary">
                {mockAssets.filter((a) => a.submissionForms.length > 0).length}
              </div>
              <p className="text-sm text-muted-foreground mt-1">assets with forms</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-serif font-bold">Photo Releases</CardTitle>
              <CardDescription>{getTotalDocumentCount("photo-release")} total documents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">
                {mockAssets.filter((a) => a.photoReleases.length > 0).length}
              </div>
              <p className="text-sm text-muted-foreground mt-1">assets with releases</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-serif font-bold">Asset Collection</CardTitle>
              <CardDescription>Manage legal documents for your assets</CardDescription>
            </div>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              <Upload className="w-4 h-4 mr-2" />
              Bulk Attach Legal Document
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockAssets.map((asset) => (
                <div key={asset.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium">{asset.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {asset.submissionForms.length > 0 && (
                      <Badge variant="secondary" className="bg-secondary/10 text-secondary">
                        📄 {asset.submissionForms.length} Submission Form{asset.submissionForms.length > 1 ? "s" : ""}
                      </Badge>
                    )}
                    {asset.photoReleases.length > 0 && (
                      <Badge variant="secondary" className="bg-accent/10 text-accent">
                        📸 {asset.photoReleases.length} Photo Release{asset.photoReleases.length > 1 ? "s" : ""}
                      </Badge>
                    )}
                    {asset.submissionForms.length === 0 && asset.photoReleases.length === 0 && (
                      <Badge variant="outline" className="text-muted-foreground">
                        No documents
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Bulk Attach Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="w-[80vw] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-serif font-bold text-2xl">Bulk Attach Legal Document</DialogTitle>
            </DialogHeader>

            {/* Progress Stepper */}
            <div className="mb-8">
              <Progress value={(currentStep / 4) * 100} className="mb-4" />
              <div className="flex justify-between">
                {steps.map((step) => (
                  <div key={step.number} className="flex flex-col items-center">
                    <div
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold mb-2",
                        step.completed || currentStep === step.number
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {step.completed ? <Check className="w-4 h-4" /> : step.number}
                    </div>
                    <span className="text-xs text-center font-medium">{step.title}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Step Content */}
            <div className="min-h-[400px]">
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-serif font-bold text-xl mb-2">Select Document Type</h3>
                    <p className="text-muted-foreground mb-6">
                      Choose the type of legal document you want to attach to your assets. Documents will be added to
                      existing collections.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card
                      className={cn(
                        "cursor-pointer transition-all hover:shadow-md",
                        selectedDocType === "submission" && "ring-2 ring-primary",
                      )}
                      onClick={() => setSelectedDocType("submission")}
                    >
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                            📄
                          </div>
                          <div>
                            <CardTitle className="font-serif font-bold">Submission Form</CardTitle>
                            <CardDescription>Consent from the uploader of the asset</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Use this when you have consent forms from the person who uploaded or submitted the asset to
                          your collection. Multiple forms can be attached to each asset.
                        </p>
                      </CardContent>
                    </Card>

                    <Card
                      className={cn(
                        "cursor-pointer transition-all hover:shadow-md",
                        selectedDocType === "photo-release" && "ring-2 ring-primary",
                      )}
                      onClick={() => setSelectedDocType("photo-release")}
                    >
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">📸</div>
                          <div>
                            <CardTitle className="font-serif font-bold">Photo Release</CardTitle>
                            <CardDescription>Consent from a person shown in the asset</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Use this when you have consent forms from people who appear in photos, videos, or other media
                          assets. Multiple releases can be attached per asset.
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-serif font-bold text-xl mb-2">Upload Document(s)</h3>
                    <p className="text-muted-foreground mb-6">
                      Upload one or more files for your{" "}
                      {selectedDocType === "submission" ? "Submission Form" : "Photo Release"}. These will be added to
                      the existing document collections for each asset.
                    </p>
                  </div>

                  <div
                    className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => document.getElementById("file-upload")?.click()}
                    onDrop={(e) => {
                      e.preventDefault()
                      if (e.dataTransfer.files) {
                        handleFileUpload(e.dataTransfer.files)
                      }
                    }}
                    onDragOver={(e) => e.preventDefault()}
                  >
                    <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg font-semibold mb-2">Drop files here or click to browse</p>
                    <p className="text-sm text-muted-foreground">
                      Accepted formats: PDF, JPG, PNG • Maximum 10MB per file
                    </p>
                    <input
                      id="file-upload"
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                    />
                  </div>

                  {uploadedFiles.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="font-semibold">Uploaded Files ({uploadedFiles.length})</h4>
                      {uploadedFiles.map((file) => (
                        <div key={file.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{file.name}</p>
                              <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(file.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-serif font-bold text-xl mb-2">Attach to Assets</h3>
                    <p className="text-muted-foreground mb-6">
                      Choose which assets to attach your{" "}
                      {selectedDocType === "submission" ? "Submission Form" : "Photo Release"} to. Documents will be
                      added to existing collections.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left - Asset List */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold">Assets ({filteredAssets.length})</h4>
                        <div className="relative">
                          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="Search assets..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 w-64"
                          />
                        </div>
                      </div>

                      <div className="space-y-2 max-h-80 overflow-y-auto">
                        {filteredAssets.map((asset) => {
                          const existingDocs =
                            selectedDocType === "submission" ? asset.submissionForms : asset.photoReleases
                          return (
                            <div key={asset.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div className="flex items-center gap-3">
                                <Checkbox
                                  checked={selectedAssets.includes(asset.id)}
                                  onCheckedChange={() => toggleAssetSelection(asset.id)}
                                  disabled={attachToAll}
                                />
                                <FileText className="w-4 h-4 text-muted-foreground" />
                                <span className="text-sm font-medium">{asset.name}</span>
                              </div>
                              {existingDocs.length > 0 && (
                                <Badge variant="secondary" className="text-xs">
                                  {existingDocs.length} existing {selectedDocType === "submission" ? "form" : "release"}
                                  {existingDocs.length > 1 ? "s" : ""}
                                </Badge>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Right - Action Options */}
                    <div>
                      <h4 className="font-semibold mb-4">Attachment Options</h4>
                      <div className="space-y-4">
                        <Card
                          className={cn("cursor-pointer transition-all", attachToAll === true && "ring-2 ring-primary")}
                          onClick={() => setAttachToAll(true)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center mt-0.5">
                                {attachToAll === true && <div className="w-2 h-2 bg-primary rounded-full" />}
                              </div>
                              <div>
                                <p className="font-semibold">Attach to All Assets Without This Document Type</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                  <span className="font-bold text-primary">Recommended.</span> Attach to all <strong>{unlinkedAssets.length}</strong> assets that do not yet have any documents of this type.
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card
                          className={cn("cursor-pointer transition-all", attachToAll === "all" && "ring-2 ring-primary")}
                          onClick={() => setAttachToAll("all" as any)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center mt-0.5">
                                {attachToAll === "all" && <div className="w-2 h-2 bg-primary rounded-full" />}
                              </div>
                              <div>
                                <p className="font-semibold">Attach to All Assets</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Attach to every asset in your collection, regardless of existing documents.
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card
                          className={cn("cursor-pointer transition-all", !attachToAll && "ring-2 ring-primary")}
                          onClick={() => setAttachToAll(false)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center mt-0.5">
                                {!attachToAll && <div className="w-2 h-2 bg-primary rounded-full" />}
                              </div>
                              <div>
                                <p className="font-semibold">Attach to Specific Assets</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Choose exactly which assets to attach the document to. Documents will be added to
                                  existing collections.
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {!attachToAll && (
                        <div className="mt-4 p-3 bg-muted rounded-lg">
                          <p className="text-sm">
                            <strong>{selectedAssets.length}</strong> assets selected
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-serif font-bold text-xl mb-2">Review Your Changes</h3>
                    <p className="text-muted-foreground mb-6">
                      Please review the details before adding the documents to your assets.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="font-serif font-bold text-lg">Document Details</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label className="text-sm font-semibold">Document Type</Label>
                          <p className="text-sm text-muted-foreground">
                            {selectedDocType === "submission" ? "📄 Submission Form" : "📸 Photo Release"}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-semibold">Files to Upload ({uploadedFiles.length})</Label>
                          <div className="space-y-1 mt-1">
                            {uploadedFiles.map((file) => (
                              <p key={file.id} className="text-sm text-muted-foreground">
                                {file.name} ({formatFileSize(file.size)})
                              </p>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="font-serif font-bold text-lg">Impact Summary</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label className="text-sm font-semibold">Assets Affected</Label>
                          <p className="text-sm text-muted-foreground">
                            {getAffectedAssetsCount()} assets will receive these documents
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-semibold">Sample Assets</Label>
                          <div className="space-y-1 mt-1">
                            {getAffectedAssets()
                              .slice(0, 3)
                              .map((asset) => {
                                const existingCount =
                                  selectedDocType === "submission"
                                    ? asset.submissionForms.length
                                    : asset.photoReleases.length
                                return (
                                  <p key={asset.id} className="text-sm text-muted-foreground">
                                    {asset.name} {existingCount > 0 && `(+${existingCount} existing)`}
                                  </p>
                                )
                              })}
                            {getAffectedAssets().length > 3 && (
                              <p className="text-sm text-muted-foreground">
                                +{getAffectedAssets().length - 3} more assets
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {currentStep === 5 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <AlertCircle className="w-16 h-16 text-primary mx-auto mb-4" />
                    <h3 className="font-serif font-bold text-xl mb-2">Confirm Attachment</h3>
                    <p className="text-muted-foreground mb-6">
                      You are about to add {uploadedFiles.length}{" "}
                      {selectedDocType === "submission" ? "Submission Form(s)" : "Photo Release(s)"} to{" "}
                      {getAffectedAssetsCount()} assets.
                    </p>
                  </div>

                  <Card className="bg-muted/50">
                    <CardContent className="p-6">
                      <div className="text-center space-y-2">
                        <p className="text-sm">
                          • Assets with existing documents will have these added to their collections
                        </p>
                        <p className="text-sm">• Assets without this document type will start new collections</p>
                        <p className="text-sm font-semibold">Do you want to continue?</p>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">This action can be undone from the success message.</p>
                  </div>
                </div>
              )}

              {currentStep === 6 && (
                <div className="text-center space-y-6">
                  {showSuccess ? (
                    <>
                      <Check className="w-16 h-16 text-green-500 mx-auto" />
                      <h3 className="font-serif font-bold text-xl text-green-600">Documents Successfully Attached!</h3>
                      <p className="text-muted-foreground">
                        {selectedDocType === "submission" ? "Submission Form" : "Photo Release"} attached to{" "}
                        {getAffectedAssetsCount()} assets.
                      </p>
                      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Undo2 className="w-4 h-4" />
                        <span>Undo option available for 30 seconds</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                      <h3 className="font-serif font-bold text-xl">Attaching Documents...</h3>
                      <p className="text-muted-foreground">Please wait while we process your request.</p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <Separator />
            <div className="flex items-center justify-between pt-4">
              <Button variant="outline" onClick={handleBack} disabled={currentStep === 1 || currentStep === 6}>
                Back
              </Button>

              <div className="flex items-center gap-2">
                {currentStep < 4 && (
                  <Button
                    onClick={handleNext}
                    disabled={
                      (currentStep === 1 && !selectedDocType) ||
                      (currentStep === 2 && uploadedFiles.length === 0) ||
                      (currentStep === 3 && !attachToAll && selectedAssets.length === 0)
                    }
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    Next
                  </Button>
                )}
                {currentStep === 4 && (
                  <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    Submit
                  </Button>
                )}
                {currentStep === 5 && (
                  <Button onClick={handleConfirm} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    Confirm & Attach
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
