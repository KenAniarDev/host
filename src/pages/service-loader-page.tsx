import { useParams } from "react-router";
import { RemoteComponentLoader } from "@/components/remote-component-loader";
import { Checkbox } from "@/components/ui/checkbox";

const ServiceLoaderPage = () => {
  const { moduleId } = useParams();

  if (!moduleId) {
    return (
      <div className="p-4">
        <p className="text-sm text-muted-foreground">No component specified.</p>
      </div>
    );
  }

  return (
    <div className="p-4 flex flex-1 flex-col max-h-[calc(100vh-var(--header-height)-var(--spacing))] overflow-y-auto">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <RemoteComponentLoader key={`${moduleId}`} moduleId={moduleId} />
      </div>
    </div>
  );
};

export default ServiceLoaderPage;
