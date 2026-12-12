import TableRow from "./TableRow";
import DataSearchEmpty from "../../DataSearchEmpty";
import Spinner from "../../ui/Spinner";

export default function TableBody({
  rows = [],
  columns,
  rowKey = "id",
  loading = false,
  error,
  filtered = false,
  onClear,
}) {
  return (
    <tbody>
      {loading || error || !rows.length ? (
        <tr>
          <td colSpan={columns.length}>
            {loading ? (
              <div
                role="status"
                className="
                  flex items-center justify-center
                  gap-2 py-12
                  text-muted-foreground
                "
              >
                <Spinner />
                Loading...
              </div>
            ) : error ? (
              <p
                role="alert"
                className="
                  py-12 text-center
                  text-destructive
                "
              >
                {String(error.message || error)}
              </p>
            ) : (
              <DataSearchEmpty
                filtered={filtered}
                onClear={onClear}
              />
            )}
          </td>
        </tr>
      ) : (
        rows.map((row, index) => (
          <TableRow
            key={
              (typeof rowKey === "function"
                ? rowKey(row)
                : row[rowKey]) ?? index
            }
            row={row}
            columns={columns}
          />
        ))
      )}
    </tbody>
  );
}