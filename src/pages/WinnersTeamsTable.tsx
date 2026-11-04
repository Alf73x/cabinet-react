import { useEffect, useMemo, useState, type CSSProperties } from "react";

import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type VisibilityState,
  type ExpandedState,
  type SortingState,
} from "@tanstack/react-table";

import type { WinnersTeamRow } from "../api/winnersService";

interface Props {
  rows: WinnersTeamRow[];
  selectedLeagueIds: number[];
}

const leagueGroups = [
  { id: 1, title: "Лига 1" },
  { id: 0, title: "Кубок" },
  { id: 2, title: "Лига 2" },
  { id: 3, title: "Лига 3" },
  { id: 4, title: "Лига 4" },
  { id: 5, title: "Лига 5" },
];

function getFrozenClass(columnId: string): string {
  switch (columnId) {
    case "number":
      return "winners-frozen-number";
    case "teamName":
      return "winners-frozen-team";
    case "territoryName":
      return "winners-frozen-territory";
    default:
      return "";
  }
}

function getFrozenStyle(
  columnId: string,
  isHeader: boolean,
  leftOffsets: Record<string, number>,
): CSSProperties {
  if (!Object.prototype.hasOwnProperty.call(leftOffsets, columnId)) {
    return {};
  }

  return {
    position: "sticky",
    left: leftOffsets[columnId],
    zIndex: isHeader ? 50 : 10,
    backgroundColor: isHeader ? "#f5f7fa" : "#fff",
  };
}

export default function WinnersTeamsTable({ rows, selectedLeagueIds }: Props) {
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 768px)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const onChange = () => setIsMobile(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const columnVisibility: VisibilityState = {
    territoryName: !isMobile,
  };


  const hasActiveFilter = columnFilters.some(
    (filter) => String(filter.value ?? "").trim() !== "",
  );

  const columns = useMemo<ColumnDef<WinnersTeamRow>[]>(() => {
    const result: ColumnDef<WinnersTeamRow>[] = [
      {
        id: "number",
        header: "№",
        size: 30,
        minSize: 30,
        maxSize: 30,
        enableSorting: false,
        enableColumnFilter: false,
        cell: () => null,
      },
      {
        accessorKey: "teamName",
        header: "Команда",
        size: isMobile ? 190 : 170,
        minSize: isMobile ? 190 : 170,
        sortingFn: "alphanumeric",
        filterFn: "includesString",
        cell: ({ row }) => (
          <div
            className="winners-team-name"
            style={{ paddingLeft: row.depth * 16 }}
          >
            <span
              className="winners-team-name-text"
              style={isMobile ? { display: "flex", flexDirection: "column", gap: 2 } : undefined}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {row.original.teamName}
              </span>
              {isMobile && (
                <span
                  className="winners-team-city"
                  style={{ color: "#64748b", fontSize: 11, fontWeight: 400 }}
                >
                  {row.original.territoryName}
                </span>
              )}
            </span>

            {row.getCanExpand() && (
              <button
                type="button"
                className="winners-team-expand"
                onClick={row.getToggleExpandedHandler()}
                aria-expanded={row.getIsExpanded()}
                aria-label={
                  row.getIsExpanded()
                    ? `Свернуть ${row.original.teamName}`
                    : `Развернуть ${row.original.teamName}`
                }
              >
                {row.getIsExpanded() ? "▼" : "▶"}
              </button>
            )}
          </div>
        ),
      },
      {
        accessorKey: "territoryName",
        header: "Город/Регион",
        size: 130,
        minSize: 130,
        sortingFn: "alphanumeric",
        filterFn: "includesString",
      },
    ];

    for (const group of leagueGroups) {
      if (!selectedLeagueIds.includes(group.id)) {
        continue;
      }

      const fields =
        group.id === 0
          ? [
              { name: "Победитель", field: "cup_place1" },
              { name: "Финалист", field: "cup_place2" },
            ]
          : [1, 2, 3].map((place) => ({
              name: `Место ${place}`,
              field: `league${group.id}_place${place}`,
            }));

      result.push({
        id: `group-${group.id}`,
        header: group.title,
        enableSorting: false,
        columns: fields.map((item) => ({
          id: item.field,
          header: item.name,
          accessorFn: (row) => row[item.field] ?? 0,
          size: 65,
          minSize: 65,
          sortingFn: "basic",
          sortDescFirst: true,
          enableColumnFilter: false,
          cell: ({ getValue }) => {
            const value = getValue();
            return typeof value === "number" && value > 0 ? value : "";
          },
          meta: { align: "center" },
        })),
      });
    }

    return result;
  }, [selectedLeagueIds, isMobile]);

  const data = useMemo(() => {
    return rows.filter((row) =>
      selectedLeagueIds.some((leagueId) => {
        const fields =
          leagueId === 0
            ? ["cup_place1", "cup_place2"]
            : [1, 2, 3].map((place) => `league${leagueId}_place${place}`);

        return fields.some((field) => {
          const value = row[field];
          return typeof value === "number" && value > 0;
        });
      }),
    );
  }, [rows, selectedLeagueIds]);

  const table = useReactTable({
    data,
    columns,
    state: {
      expanded: hasActiveFilter ? true : expanded,
      sorting,
      columnFilters,
      columnVisibility,
    },
    onExpandedChange: setExpanded,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getRowId: (row, _index, parent) =>
      parent ? `${parent.id}.${row.teamId}` : String(row.teamId),
    getSubRows: (row) => row.subTeams ?? [],
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    filterFromLeafRows: true,
  });

  // Offsets are calculated from the actual TanStack column widths.
  const leftOffsets: Record<string, number> = {
    number: 0,

    teamName: table.getColumn("number")?.getSize() ?? 30,

    territoryName:
      (table.getColumn("number")?.getSize() ?? 30) +
      (table.getColumn("teamName")?.getSize() ?? 170),
  };

  const displayedRows = table.getRowModel().rows;
  const teamNumbers = new Map<string, number>();
  let nextNumber = 0;

  for (const row of displayedRows) {
    if (row.depth === 0) {
      teamNumbers.set(row.id, ++nextNumber);
    }
  }

  return (
    <div className="winners-table-wrap">
      <table
        className="winners-table winners-teams-table"
        style={{
          width: table.getTotalSize(),
          minWidth: table.getTotalSize(),
          tableLayout: "fixed",
        }}
      >
        <colgroup>
          {table.getVisibleLeafColumns().map((column) => (
            <col key={column.id} style={{ width: column.getSize() }} />
          ))}
        </colgroup>

        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const sorted = header.column.getIsSorted();
                const canSort = header.column.getCanSort();
                const showFilter =
                  !header.isPlaceholder &&
                  (header.column.id === "teamName" ||
                    header.column.id === "territoryName");

                return (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    className={getFrozenClass(header.column.id)}
                    style={{
                      width: header.getSize(),
                      textAlign: header.column.columnDef.meta?.align ?? "left",
                      ...getFrozenStyle(header.column.id, true, leftOffsets),
                    }}
                  >
                    <div
                      onClick={
                        canSort
                          ? header.column.getToggleSortingHandler()
                          : undefined
                      }
                      style={{
                        cursor: canSort ? "pointer" : "default",
                        userSelect: "none",
                      }}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                      {sorted === "asc" && " ▲"}
                      {sorted === "desc" && " ▼"}
                    </div>

                    {showFilter && (
                      <input
                        type="text"
                        className="winners-column-filter"
                        value={String(header.column.getFilterValue() ?? "")}
                        onChange={(event) =>
                          header.column.setFilterValue(event.target.value)
                        }
                        onClick={(event) => event.stopPropagation()}
                      />
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>

        <tbody>
          {displayedRows.map((row) => (
            <tr
              key={row.id}
              className={row.depth > 0 ? "winners-subteam-row" : ""}
            >
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={getFrozenClass(cell.column.id)}
                  style={{
                    width: cell.column.getSize(),
                    textAlign: cell.column.columnDef.meta?.align ?? "left",
                    ...getFrozenStyle(cell.column.id, false, leftOffsets),
                  }}
                >
                  {cell.column.id === "number"
                    ? row.depth === 0
                      ? teamNumbers.get(row.id)
                      : null
                    : flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
