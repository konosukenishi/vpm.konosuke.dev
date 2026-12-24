import CopyableInput from "@/components/CopyableInput.tsx";
import { PackagesSheet } from "@/components/PackagesSheet.tsx";
import { Button } from "@/components/ui/button.tsx";
import { PlusIcon } from "lucide-react";

export default function App() {
  const listingUrl = `${window.location.origin}/index.json`;
  const vccUrl = `vcc://vpm/addRepo?url=${encodeURIComponent(listingUrl)}`;

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 text-center">
      <header className="space-y-2">
        <h1 className="flex itemscenter justify-center gap-4 font-outfit text-3xl font-bold tracking-tight sm:text-4xl">
          <img src="/avatar.png" alt="" className="size-12 rounded-full" />
          <span>
            Konosuke VPM L<span className="accent-dot">i</span>sting
          </span>
        </h1>
        <p className="text-sm text-muted-foreground">My VRChat packages.</p>
      </header>

      <div className="w-full flex flex-col max-w-lg gap-2 sm:flex-row">
        <CopyableInput
          type="url"
          value={listingUrl}
          aria-label="VPM listing URL"
          readOnly
        />
        <Button render={<a href={vccUrl} />} nativeButton={false}>
          <PlusIcon />
          Add to VCC
        </Button>
      </div>

      <PackagesSheet listingUrl={listingUrl} />
    </main>
  );
}
