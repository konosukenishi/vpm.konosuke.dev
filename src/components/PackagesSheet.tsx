import { Avatar } from "@/components/Avatar.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import {
  type VRChatRepoListing,
  VRChatRepoListingSchema,
} from "@openvpm/schema";
import {
  ArrowLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  PackageIcon,
  SearchIcon,
  TextAlignStartIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Highlighter from "react-highlight-words";
import { rcompare, valid } from "semver";

async function fetchListing(url: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(url, { ...init });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return VRChatRepoListingSchema.parse(await response.json());
}

export function PackagesSheet({ listingUrl }: { listingUrl: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const [listing, setListing] = useState<VRChatRepoListing>();
  const [selectedPackageId, setSelectedPackageId] = useState<string>();

  useEffect(() => {
    if (!open || listing) {
      return;
    }

    const controller = new AbortController();

    fetchListing(listingUrl, { signal: controller.signal })
      .then(setListing)
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Failed to fetch VPM listing:", error);
        setError(true);
      });

    return () => controller.abort();
  }, [open, listing, listingUrl]);

  return (
    <Sheet
      open={open}
      onOpenChange={(open) => {
        setOpen(open);

        if (open) {
          setSelectedPackageId(undefined);
          setError(false);
        }
      }}
    >
      <SheetTrigger
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground" />
        }
      >
        <PackageIcon />
        View packages
      </SheetTrigger>

      <SheetContent className="overflow-hidden data-[side=right]:w-full">
        {error ? (
          <PackageListError />
        ) : !listing ? (
          <PackageListSkeleton />
        ) : selectedPackageId ? (
          <PackageDetailView
            versions={listing.packages[selectedPackageId].versions}
            onBack={() => setSelectedPackageId(undefined)}
          />
        ) : (
          <PackageListView
            packages={listing.packages}
            onSelect={setSelectedPackageId}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function PackageListSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <SheetHeader className="gap-4">
        <SheetTitle>Packages</SheetTitle>
        <Skeleton className="h-9 w-full" />
      </SheetHeader>

      <div className="overflow-hidden px-4">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-9 shrink-0 rounded-md" />

            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
              <Skeleton className="h-3 w-3/5" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PackageListError() {
  return (
    <>
      <SheetHeader>
        <SheetTitle>Packages</SheetTitle>
      </SheetHeader>
      <p
        role="alert"
        className="grid flex-1 place-items-center text-sm text-destructive"
      >
        Failed to load packages.
      </p>
    </>
  );
}

function PackageListView({
  packages,
  onSelect,
}: {
  packages: VRChatRepoListing["packages"];
  onSelect: (packageId: string) => void;
}) {
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "f"
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 motion-safe:animate-in motion-safe:fade-in-50 motion-safe:slide-in-from-left-2 motion-safe:duration-200 motion-safe:ease-out">
      <SheetHeader className="gap-4">
        <SheetTitle>Packages</SheetTitle>
        <InputGroup>
          <InputGroupInput
            ref={searchInputRef}
            type="search"
            placeholder="Search packages..."
            aria-label="Search packages"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <InputGroupAddon align="inline-start">
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>
      </SheetHeader>

      <div className="min-h-0 flex-1 overflow-y-auto px-4">
        {Object.entries(packages).map(([id, { versions }]) => {
          const latest = Object.keys(versions)
            .filter((version) => valid(version))
            .sort(rcompare)[0];

          if (!latest) {
            return null;
          }

          const manifest = versions[latest];

          if (
            ![id, manifest.displayName, manifest.description].some((value) =>
              value?.toLowerCase().includes(query.trim().toLowerCase()),
            )
          ) {
            return null;
          }

          return (
            <Button
              key={id}
              variant="ghost"
              className="h-auto w-full justify-between gap-3 py-3 text-left whitespace-normal"
              onClick={() => onSelect(id)}
            >
              <span className="shrink-0">
                <Avatar name={manifest.displayName} shape="square" />
              </span>

              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center justify-between gap-2">
                  <Highlighter
                    className="truncate font-medium"
                    searchWords={[query.trim()]}
                    textToHighlight={manifest.displayName}
                    autoEscape
                  />
                  <Badge variant="outline" className="shrink-0">
                    {manifest.version}
                  </Badge>
                </span>
                <Highlighter
                  className="truncate font-mono text-xs text-muted-foreground"
                  searchWords={[query.trim()]}
                  textToHighlight={id}
                  autoEscape
                />
                {manifest.description && (
                  <Highlighter
                    className="line-clamp-2 text-sm font-normal text-muted-foreground"
                    searchWords={[query.trim()]}
                    textToHighlight={manifest.description}
                    autoEscape
                  />
                )}
              </span>

              <ChevronRightIcon className="shrink-0 text-muted-foreground" />
            </Button>
          );
        })}
      </div>
    </div>
  );
}

function PackageDetailView({
  versions,
  onBack,
}: {
  versions: VRChatRepoListing["packages"][string]["versions"];
  onBack: () => void;
}) {
  const sortedVersions = Object.keys(versions)
    .filter((version) => valid(version))
    .sort(rcompare);

  const [selectedVersion, setSelectedVersion] = useState(sortedVersions[0]);
  const manifest = versions[selectedVersion];

  if (!manifest) {
    return null;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 motion-safe:animate-in motion-safe:fade-in-50 motion-safe:slide-in-from-right-2 motion-safe:duration-200 motion-safe:ease-out">
      <SheetHeader className="flex-row items-center gap-3 pr-12">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to packages"
          onClick={onBack}
        >
          <ArrowLeftIcon />
        </Button>
        <div className="flex min-w-0 items-center gap-2">
          <Avatar
            name={manifest.displayName}
            shape="square"
            className="size-6"
            aria-hidden="true"
          />
          <SheetTitle className="truncate">{manifest.displayName}</SheetTitle>
        </div>
      </SheetHeader>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 text-sm">
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3">
          <dt className="text-muted-foreground">Author</dt>
          <dd className="flex items-center gap-2">
            <Avatar name={manifest.author.name} className="size-6" />
            {manifest.author.name}
          </dd>

          {manifest.license && (
            <>
              <dt className="text-muted-foreground">License</dt>
              <dd className="flex items-center gap-2">{manifest.license}</dd>
            </>
          )}

          {manifest.unity && (
            <>
              <dt className="text-muted-foreground">Unity</dt>
              <dd>{manifest.unity}</dd>
            </>
          )}
        </dl>

        {manifest.description && (
          <section className="space-y-2 rounded-lg bg-foreground/5 p-3 motion-safe:transition-colors hover:bg-foreground/10">
            <h3 className="flex items-center gap-2 font-medium">
              <TextAlignStartIcon className="size-3" />
              Description
            </h3>
            <p className="leading-relaxed whitespace-pre-wrap wrap-anywhere">
              {manifest.description}
            </p>
          </section>
        )}
      </div>

      <SheetFooter className="flex-row items-center gap-2 border-t">
        <Select
          value={selectedVersion}
          onValueChange={(value) => {
            if (value !== null) {
              setSelectedVersion(value);
            }
          }}
        >
          <SelectTrigger className="min-w-0 flex-1 font-mono text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortedVersions.map((version) => (
              <SelectItem
                key={version}
                value={version}
                className="font-mono text-xs"
              >
                {version}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          render={<a href={manifest.url} />}
          nativeButton={false}
          className="shrink-0"
        >
          <DownloadIcon />
          Download ZIP
        </Button>
      </SheetFooter>
    </div>
  );
}
