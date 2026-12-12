import {
  SearchX,
  Inbox,
} from "lucide-react";
import Button from "./ui/Button";

// import Button from "../../ui/Button";

export default function DataSearchEmpty({
  filtered = false,
  onClear,
  message,
}) {
  const Icon = filtered ? SearchX : Inbox;

  return (
    <div
      className="
        flex flex-col items-center
        gap-3 py-12
        text-center
        text-muted-foreground
      "
    >
      <Icon size={30} aria-hidden="true" />

      <p className="text-sm">
        {message ||
          (filtered
            ? "No matching records found"
            : "No records available")}
      </p>

      {filtered && onClear && (
        <Button
          variant="outline"
          onClick={onClear}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}