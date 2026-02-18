import { useParams } from "react-router";
import { RemoteComponentLoader } from "@/components/remote-component-loader";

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
    <div className="p-4">
      <p>{moduleId}</p>
      <RemoteComponentLoader key={`${moduleId}`} moduleId={moduleId} />
    </div>
  );
};

export default ServiceLoaderPage;
