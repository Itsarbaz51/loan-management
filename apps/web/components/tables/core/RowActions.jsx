"use client";

import Button from "../../ui/Button";

export default function RowActions({
  row,
  actions = [],
}) {
  return (
    <div className="flex items-center justify-end gap-2">
      {actions
        .filter((action) => !action.hidden?.(row))
        .map(
          ({
            key,
            label,
            icon: Icon,
            onClick,
            destructive,
            disabled,
          }) => (
            <Button
              key={key || label}
              size="icon"
              variant="outline"
              title={label}
              aria-label={label}
              disabled={
                typeof disabled === "function"
                  ? disabled(row)
                  : disabled
              }
              onClick={(e) => {
                e.stopPropagation();
                onClick?.(row);
              }}
              className={`
                size-9
                ${
                  destructive
                    ? "border-destructive/30 bg-destructive/10 text-destructive"
                    : "border-primary/30 bg-primary/10 text-primary"
                }
              `}
            >
              {Icon ? (
                <Icon size={16} aria-hidden="true" />
              ) : (
                label
              )}
            </Button>
          )
        )}
    </div>
  );
}