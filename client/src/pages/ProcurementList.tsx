import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { APP_LOGO, APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { Building2, Calendar, ChevronLeft, ChevronRight, FileText, Search } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function ProcurementList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [noticeType, setNoticeType] = useState<string>("");
  const [searchInput, setSearchInput] = useState("");

  const { data, isLoading } = trpc.procurement.list.useQuery({
    page,
    limit: 20,
    search: search || undefined,
    noticeType: noticeType || undefined,
  });

  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer hover:opacity-80">
              {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />}
              <h1 className="text-xl font-semibold text-foreground">{APP_TITLE}</h1>
            </div>
          </Link>
        </div>
      </header>

      <div className="container py-8 flex-1">
        {/* Search and Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Search Procurement Notices</CardTitle>
            <CardDescription>
              Filter by organization name, procurement title, or CPV code
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <Input
                  placeholder="Search by name, organization, or CPV code..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="w-full"
                />
              </div>
              <Select value={noticeType} onValueChange={(value) => {
                setNoticeType(value);
                setPage(1);
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Notice Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="pil-planned-contract">Planned Contract</SelectItem>
                  <SelectItem value="mk-contract">Contract</SelectItem>
                  <SelectItem value="sps-discussion">Discussion</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleSearch} className="w-full">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading procurement notices...</p>
          </div>
        ) : data && data.items.length > 0 ? (
          <>
            <div className="mb-4 text-sm text-muted-foreground">
              Showing {((page - 1) * 20) + 1} - {Math.min(page * 20, data.total)} of {data.total} results
            </div>

            <div className="space-y-4">
              {data.items.map((notice) => (
                <Link key={notice.id} href={`/procurement/${notice.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">{notice.name}</CardTitle>
                          <CardDescription className="line-clamp-2">
                            {notice.description || 'No description available'}
                          </CardDescription>
                        </div>
                        {notice.noticeType && (
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary whitespace-nowrap">
                            {notice.noticeType}
                          </span>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-4 text-sm">
                        {notice.organizationName && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Building2 className="h-4 w-4" />
                            <span className="truncate">{notice.organizationName}</span>
                          </div>
                        )}
                        {notice.publicOpeningDate && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(notice.publicOpeningDate).toLocaleDateString()}</span>
                          </div>
                        )}
                        {notice.cpvType && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <FileText className="h-4 w-4" />
                            <span>CPV: {notice.cpvType}</span>
                          </div>
                        )}
                      </div>
                      {notice.estimatedValue && (
                        <div className="mt-3 pt-3 border-t">
                          <span className="text-sm font-medium">
                            Estimated Value: €{parseFloat(notice.estimatedValue).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground px-4">
                  Page {page} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                  disabled={page === data.totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No procurement notices found</p>
              <p className="text-sm text-muted-foreground mt-2">
                Try adjusting your search criteria
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
