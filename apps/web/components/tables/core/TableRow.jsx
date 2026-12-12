export default function TableRow({
  row,
  columns,
}) {
  return (
    <tr
      className="
        border-b border-border
        last:border-b-0
        hover:bg-accent/30
        transition-colors
      "
    >
      {columns.map((column) => (
        <td
          key={column.key}
          className={`
            px-6 py-4
            text-sm text-card-foreground
            ${column.cellClassName || ""}
          `}
        >
          {column.render
            ? column.render(row)
            : String(row[column.key] ?? "—")}
        </td>
      ))}
    </tr>
  );
}