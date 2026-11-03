import { useMemo, useState } from "react";

import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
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

export default function WinnersTeamsTable({
  rows,
  selectedLeagueIds,
}: Props) {
  const [expanded, setExpanded] = useState<ExpandedState>({});

  const [sorting, setSorting] = useState<SortingState>([]);

  const [columnFilters, setColumnFilters] =
    useState<ColumnFiltersState>([]);

  const hasActiveFilter = columnFilters.some(
    (filter) => String(filter.value ?? "").trim() !== "",
  );

  // Columns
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

        cell: ({ row, table }) => {
          if (row.depth > 0) return "";

          const index = table
            .getRowModel()
            .rows
            .filter((item) => item.depth === 0)
            .findIndex((item) => item.id === row.id);

          return index + 1;
        },
      },
      {
        accessorKey: "teamName",
        header: "Команда",
        size: 170,
        sortingFn: "alphanumeric",
        filterFn: "includesString",

        cell: ({ row }) => (
          <div
            className="winners-team-name"
            style={{ paddingLeft: row.depth * 16 }}
          >
            <span className="winners-team-name-text">
              {row.original.teamName}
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
        sortingFn: "alphanumeric",
        filterFn: "includesString",
      },
    ];

    // Leagues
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

          sortingFn: "basic",
          sortDescFirst: true,
          enableColumnFilter: false,

          cell: ({ getValue }) => {
            const value = getValue();

            return typeof value === "number" && value > 0
              ? value
              : "";
          },

          meta: {
            align: "center",
          },
        })),
      });
    }

    return result;
  }, [selectedLeagueIds]);

  // Data
  const data = useMemo(() => {
    return rows.filter((row) =>
      selectedLeagueIds.some((leagueId) => {
        const fields =
          leagueId === 0
            ? ["cup_place1", "cup_place2"]
            : [1, 2, 3].map(
                (place) => `league${leagueId}_place${place}`,
              );

        return fields.some((field) => {
          const value = row[field];

          return typeof value === "number" && value > 0;
        });
      }),
    );
  }, [rows, selectedLeagueIds]);

  // Table
  const table = useReactTable({
    data,
    columns,

    state: {
      expanded,
      sorting,
      columnFilters,
    },

    onExpandedChange: setExpanded,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,

    getRowId: (row, _index, parent) =>
      parent
        ? `${parent.id}.${row.teamId}`
        : String(row.teamId),

    getSubRows: (row) => row.subTeams ?? [],

    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),

    filterFromLeafRows: true,
  });

  return (
    <div className="winners-table-wrap">
      <table
        className="winners-table winners-teams-table"
        style={{
          width: table.getTotalSize(),
          minWidth: 0,
          tableLayout: "fixed",
        }}
      >
        <colgroup>
          {table.getVisibleLeafColumns().map((column) => (
            <col
              key={column.id}
              style={{ width: column.getSize() }}
            />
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
                    style={{
                      width: header.getSize(),
                      textAlign:
                        header.column.columnDef.meta?.align ??
                        "left",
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
                        value={String(
                          header.column.getFilterValue() ?? "",
                        )}
                        onChange={(e) =>
                          header.column.setFilterValue(
                            e.target.value,
                          )
                        }
                        onClick={(e) => e.stopPropagation()}
                      />
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>

        <tbody>
          {table.getRowModel().rows.flatMap((row) => {
            // При активном поиске раскрываем найденные подкоманды.
            // При обычном отображении используем ручное раскрытие.
            if (
              hasActiveFilter &&
              row.depth === 0 &&
              row.getCanExpand() &&
              !row.getIsExpanded()
            ) {
              return [
                row,
                ...row.subRows,
              ];
            }

            return [row];
          }).map((row) => (
            <tr
              key={row.id}
              className={
                row.depth > 0 ? "winners-subteam-row" : ""
              }
            >
              {row.getVisibleCells().map((cell) => {
                const align =
                  cell.column.columnDef.meta?.align ?? "left";

                return (
                  <td
                    key={cell.id}
                    style={{
                      width: cell.column.getSize(),
                      textAlign: align,
                    }}
                  >
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext(),
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}