import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { APP_LOGO, APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Building2, Calendar, ExternalLink, FileText, Mail, Phone } from "lucide-react";
import { Link, useParams } from "wouter";

export default function ProcurementDetail() {
  const params = useParams<{ id: string }>();
  const noticeId = params.id ? parseInt(params.id) : 0;

  const { data: notice, isLoading } = trpc.procurement.getById.useQuery({ id: noticeId });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading procurement details...</p>
      </div>
    );
  }

  if (!notice) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="border-b bg-card">
          <div className="container py-4">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer hover:opacity-80">
                {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />}
                <h1 className="text-xl font-semibold text-foreground">{APP_TITLE}</h1>
              </div>
            </Link>
          </div>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Procurement notice not found</p>
              <Button asChild className="mt-4">
                <Link href="/procurements">Back to List</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container py-4">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer hover:opacity-80">
              {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />}
              <h1 className="text-xl font-semibold text-foreground">{APP_TITLE}</h1>
            </div>
          </Link>
        </div>
      </header>

      <div className="container py-8">
        <Button asChild variant="ghost" className="mb-6">
          <Link href="/procurements">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to List
          </Link>
        </Button>

        {/* Main Notice Information */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-2xl mb-2">{notice.name}</CardTitle>
                {notice.noticeType && (
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                    {notice.noticeType}
                  </span>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {notice.description && (
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground">{notice.description}</p>
              </div>
            )}

            <Separator />

            {/* Key Details */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold">Procurement Details</h3>
                {notice.cpvType && (
                  <div className="flex items-start gap-2">
                    <FileText className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">CPV Code</p>
                      <p className="text-sm text-muted-foreground">{notice.cpvType}</p>
                    </div>
                  </div>
                )}
                {notice.procedureType && (
                  <div>
                    <p className="text-sm font-medium">Procedure Type</p>
                    <p className="text-sm text-muted-foreground">{notice.procedureType}</p>
                  </div>
                )}
                {notice.mainNatureType && (
                  <div>
                    <p className="text-sm font-medium">Nature Type</p>
                    <p className="text-sm text-muted-foreground">{notice.mainNatureType}</p>
                  </div>
                )}
                {notice.estimatedValue && (
                  <div>
                    <p className="text-sm font-medium">Estimated Value</p>
                    <p className="text-lg font-semibold text-primary">
                      €{parseFloat(notice.estimatedValue).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold">Important Dates</h3>
                {notice.publicOpeningDate && (
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Public Opening Date</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(notice.publicOpeningDate).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
                {notice.deadlineReceiptTendersDate && (
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 mt-1 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Deadline for Tenders</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(notice.deadlineReceiptTendersDate).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Organization Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Contracting Authority
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {notice.organizationName && (
              <div>
                <p className="text-sm font-medium">Organization</p>
                <p className="text-muted-foreground">{notice.organizationName}</p>
              </div>
            )}
            {notice.organizationCity && (
              <div>
                <p className="text-sm font-medium">City</p>
                <p className="text-muted-foreground">{notice.organizationCity}</p>
              </div>
            )}
            {notice.organizationIdentifier && (
              <div>
                <p className="text-sm font-medium">Registration Number</p>
                <p className="text-muted-foreground">{notice.organizationIdentifier}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contact Information */}
        {(notice.contactName || notice.contactEmail || notice.contactTelephone) && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {notice.contactName && (
                <div>
                  <p className="text-sm font-medium">Contact Person</p>
                  <p className="text-muted-foreground">{notice.contactName}</p>
                </div>
              )}
              {notice.contactEmail && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${notice.contactEmail}`} className="text-primary hover:underline">
                    {notice.contactEmail}
                  </a>
                </div>
              )}
              {notice.contactTelephone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <a href={`tel:${notice.contactTelephone}`} className="text-primary hover:underline">
                    {notice.contactTelephone}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Links */}
        {(notice.documentsURL || notice.submissionURL) && (
          <Card>
            <CardHeader>
              <CardTitle>External Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {notice.documentsURL && (
                <Button asChild variant="outline" className="w-full justify-start">
                  <a href={notice.documentsURL} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View Procurement Documents
                  </a>
                </Button>
              )}
              {notice.submissionURL && (
                <Button asChild variant="outline" className="w-full justify-start">
                  <a href={notice.submissionURL} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Submission Portal
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
