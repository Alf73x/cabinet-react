import { apiGet } from "./api";

export type WinnersLeague = {
  id: number;
  name: string;
};

export const winnersLeagues: WinnersLeague[] = [
  { id: 1, name: "Чемпионат 1" },
  { id: 2, name: "Чемпионат 2" },
  { id: 3, name: "Чемпионат 3" },
  { id: 4, name: "Чемпионат 4" },
  { id: 5, name: "Чемпионат 5" },
  { id: 0, name: "Кубок" },
];


export type WinnersTableData = {
  title: string;
 // rows: SummaryTableRow[];
};

export interface WinnersSeasonRow {
  season: string;
  sportId: number;

  league1_place1?: string[];
  league1_place2?: string[];
  league1_place3?: string[];

  cup_winner?: string[];
  cup_finalist?: string[];

  league2_place1?: string[];
  league2_place2?: string[];
  league2_place3?: string[];

  league3_place1?: string[];
  league3_place2?: string[];
  league3_place3?: string[];

  league4_place1?: string[];
  league4_place2?: string[];
  league4_place3?: string[];

  league5_place1?: string[];
  league5_place2?: string[];
  league5_place3?: string[];
}

export interface WinnersTeamRow {
  teamId: number;
  teamName: string;
  territoryName: string;
  subTeams?: WinnersTeamRow[];

  [key: string]: string | number | WinnersTeamRow[] | undefined;
}

export interface WinnersData {
  seasons: WinnersSeasonRow[];
  teams: WinnersTeamRow[];
}

export interface WinnersResponse {
  status: string;
  data: WinnersData;
}


export async function getWinners(
  groupId: number,
  yearFrom: string,
  yearTo: string,
  sportIds: number[],
): Promise<WinnersResponse> {
  const params = new URLSearchParams();

  params.set("group_id", String(groupId));

  if (yearFrom) params.set("year_from", yearFrom);
  if (yearTo) params.set("year_to", yearTo);

  if (sportIds.length > 0) {
    params.set("sport_ids", sportIds.join(","));
  }

  return apiGet<WinnersResponse>(`/winners?${params.toString()}`);
}