import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Building2, FileText, Search, TrendingUp, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { data: syncStatus } = trpc.procurement.syncStatus.useQuery();
  const triggerSync = trpc.procurement.triggerSync.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success(`Sync completed: ${result.recordsAdded} new, ${result.recordsUpdated} updated`);
      } else {
        toast.error(`Sync failed: ${result.error}`);
      }
    },
    onError: (error) => {
      toast.error(`Sync error: ${error.message}`);
    },
  });

  const handleSync = () => {
    if (user?.role === 'admin') {
      triggerSync.mutate();
    } else {
      toast.error('Admin access required');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />}
            <h1 className="text-xl font-semibold text-foreground">{APP_TITLE}</h1>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
                {user?.role === 'admin' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSync}
                    disabled={triggerSync.isPending}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${triggerSync.isPending ? 'animate-spin' : ''}`} />
                    Sync Data
                  </Button>
                )}
              </>
            ) : (
              <Button asChild variant="default" size="sm">
                <a href={getLoginUrl()}>Sign In</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/5 to-background py-20">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">
              Monitor Latvian Public Procurement
            </h2>
            <p className="text-xl text-muted-foreground">
              Access and track public procurement notices from Latvia's Procurement Monitoring Bureau. 
              Search through thousands of procurement opportunities updated daily.
            </p>
            <div className="flex gap-4 justify-center pt-4">
              <Button asChild size="lg">
                <Link href="/procurements">
                  <Search className="mr-2 h-5 w-5" />
                  Browse Procurements
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/analytics">
                  <TrendingUp className="mr-2 h-5 w-5" />
                  View Analytics
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <FileText className="h-10 w-10 text-primary mb-4" />
                <CardTitle>Daily Updates</CardTitle>
                <CardDescription>
                  Procurement notices are synchronized daily from the official open data service
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Search className="h-10 w-10 text-primary mb-4" />
                <CardTitle>Advanced Search</CardTitle>
                <CardDescription>
                  Filter by organization, notice type, date range, and CPV codes to find relevant opportunities
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Building2 className="h-10 w-10 text-primary mb-4" />
                <CardTitle>Organization Tracking</CardTitle>
                <CardDescription>
                  Track procurement activities by specific government organizations and contracting authorities
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Sync Status Section */}
      {syncStatus && (
        <section className="py-12 bg-muted/30">
          <div className="container">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Data Synchronization Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last Sync:</span>
                  <span className="font-medium">
                    {new Date(syncStatus.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <span className={`font-medium ${
                    syncStatus.status === 'success' ? 'text-green-600' :
                    syncStatus.status === 'failed' ? 'text-red-600' :
                    'text-yellow-600'
                  }`}>
                    {syncStatus.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Records Processed:</span>
                  <span className="font-medium">{syncStatus.recordsProcessed}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">New Records:</span>
                  <span className="font-medium text-green-600">{syncStatus.recordsAdded}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Updated Records:</span>
                  <span className="font-medium text-blue-600">{syncStatus.recordsUpdated}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-auto border-t py-8 bg-card">
        <div className="container text-center text-sm text-muted-foreground">
          <p>Data source: Procurement Monitoring Bureau (Iepirkumu uzraudzības birojs)</p>
          <p className="mt-2">
            <a 
              href="https://www.iub.gov.lv/en/open-data" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Learn more about Latvia's open procurement data
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
