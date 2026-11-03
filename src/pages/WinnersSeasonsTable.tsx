import type { WinnersSeasonRow } from "../api/winnersService";

interface Props {
  rows: WinnersSeasonRow[];
  selectedLeagueIds: number[];
}

type Column = {
  title: string;
  field: keyof WinnersSeasonRow;
};

type ColumnGroup = {
  id: number;
  title: string;
  columns: Column[];
};

const columnGroups: ColumnGroup[] = [
  {
    id: 1,
    title: "Лига 1",
    columns: [
      { title: "Место 1", field: "league1_place1" },
      { title: "Место 2", field: "league1_place2" },
      { title: "Место 3", field: "league1_place3" },
    ],
  },
  {
    id: 0,
    title: "Кубок",
    columns: [
      { title: "Победитель", field: "cup_winner" },
      { title: "Финалист", field: "cup_finalist" },
    ],
  },
  ...[2, 3, 4, 5].map(
    (id): ColumnGroup => ({
      id,
      title: `Лига ${id}`,
      columns: [
        {
          title: "Место 1",
          field: `league${id}_place1` as keyof WinnersSeasonRow,
        },
        {
          title: "Место 2",
          field: `league${id}_place2` as keyof WinnersSeasonRow,
        },
        {
          title: "Место 3",
          field: `league${id}_place3` as keyof WinnersSeasonRow,
        },
      ],
    }),
  ),
];

export default function WinnersSeasonsTable({
  rows,
  selectedLeagueIds,
}: Props) {
  const visibleGroups = columnGroups.filter((group) =>
    selectedLeagueIds.includes(group.id),
  );

  const visibleRows = rows.filter((row) =>
    visibleGroups.some((group) =>
      group.columns.some((column) => {
        const value = row[column.field];

        return Array.isArray(value) && value.length > 0;
      }),
    ),
  );

  return (
    <div className="winners-table-wrap">
      <table className="winners-table">
        <thead>
          <tr>
            <th className="winners-season-header-empty" />

            {visibleGroups.map((group) => (
              <th
                key={group.id}
                colSpan={group.columns.length}
                className="winners-group-header"
              >
                {group.title}
              </th>
            ))}
          </tr>

          <tr>
            <th className="winners-season-header">Сезоны</th>

            {visibleGroups.flatMap((group) =>
              group.columns.map((column) => (
                <th key={column.field}>{column.title}</th>
              )),
            )}
          </tr>
        </thead>

        <tbody>
          {visibleRows.map((row, index) => (
            <tr key={`${row.sportId}-${row.season}-${index}`}>
              <td>{row.season}</td>

              {visibleGroups.flatMap((group) =>
                group.columns.map((column) => {
                  const value = row[column.field];
                  const teams = Array.isArray(value) ? value : [];

                  return (
                    <td key={column.field}>
                      {teams.map((team, i) => (
                        <div key={i}>{team}</div>
                      ))}
                    </td>
                  );
                }),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
