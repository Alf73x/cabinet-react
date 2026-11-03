import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./WinnersPage.css";
import {
  getWinners,
  winnersLeagues,
  type WinnersData,
} from "../api/winnersService";
import MultiSelectDropdown from "../components/MultiSelectDropdown";
import CloseButton from "../components/CloseButton";
import LoadingPanel from "../components/LoadingPanel";
import { useSports } from "../context/SportsContext";
import WinnersSeasonsTable from "../pages/WinnersSeasonsTable";
import WinnersTeamsTable from "../pages/WinnersTeamsTable";

export default function WinnersPage() {
  const navigate = useNavigate();

  const { sports, selectedSports, toggleSport } = useSports();

  function handleClose() {
    if (window.innerWidth <= 768) {
      navigate("/");
      return;
    }

    window.close();
  }

  type WinnersView = "seasons" | "teams";
  const [winnersView, setWinnersView] = useState<WinnersView>("seasons");

  const [selectedGroupId, setSelectedGroupId] = useState<number>(1);

  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");

  const [selectedLeagueIds, setSelectedLeagueIds] = useState<number[]>([]);

  const [winnersData, setWinnersData] = useState<WinnersData | null>(null);

  const [winnersLoading, setWinnersLoading] = useState(false);
  const [winnersError, setWinnersError] = useState("");

  useEffect(() => {
    setSelectedLeagueIds(winnersLeagues.map((league) => league.id));
  }, []);

  async function handleStart(): Promise<void> {
    setWinnersLoading(true);
    setWinnersError("");

    try {
      if (
        yearFrom !== "" &&
        yearTo !== "" &&
        Number(yearFrom) > Number(yearTo)
      ) {
        throw new Error("Год «От» не может быть больше года «До»");
      }

      const response = await getWinners(
        selectedGroupId,
        yearFrom,
        yearTo,
        Array.from(selectedSports),
      );

      setWinnersData(response.data);
    } catch (err) {
      console.error("getWinners failed:", err);

      setWinnersError(
        err instanceof Error
          ? err.message
          : "Не удалось загрузить таблицу победителей",
      );
    } finally {
      setWinnersLoading(false);
    }
  }

  return (
    <div className="app">
      <Navbar
        pageTitle="Победители"
        sports={sports}
        selectedSports={selectedSports}
        onToggleSport={toggleSport}
        showTools={false}
        showUser={false}
      />

      <main className="winners-tables-page">
        <section className="winners-toolbar">
          <div className="winners-view-switch">
            <button
              type="button"
              className={winnersView === "seasons" ? "active" : ""}
              onClick={() => setWinnersView("seasons")}
            >
              Сезоны
            </button>

            <button
              type="button"
              className={winnersView === "teams" ? "active" : ""}
              onClick={() => setWinnersView("teams")}
            >
              Команды
            </button>
          </div>

          <label className="winners-filter">
            <span>Группа</span>

            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(Number(e.target.value))}
            >
              <option value={1}>Мужчины</option>
              <option value={2}>Юноши</option>
            </select>
          </label>

          <div className="winners-league-close-row">
            <label className="winners-filter winners-league-filter">
              <span>Лига</span>

              <MultiSelectDropdown
                items={winnersLeagues}
                selectedIds={selectedLeagueIds}
                onChange={setSelectedLeagueIds}
                allText="Всего"
              />
            </label>

            <CloseButton desktop onClick={handleClose} />
          </div>

          <label className="winners-filter winners-year-filter">
            <span>От</span>

            <input
              type="number"
              min={1800}
              max={2200}
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
            />
          </label>

          <label className="winners-filter winners-year-filter">
            <span>До</span>

            <input
              type="number"
              min={1800}
              max={2200}
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value)}
            />
          </label>

          <button
            type="button"
            className="winners-start-button"
            disabled={winnersLoading}
            onClick={() => void handleStart()}
          >
            {winnersLoading ? (
              "Загрузка..."
            ) : (
              <>
                <span className="winners-start-icon">▶ </span>
                Старт
              </>
            )}
          </button>
        </section>

        {winnersError && <div className="winners-error">{winnersError}</div>}

        <section className="winners-results">
          {winnersLoading ? (
            <LoadingPanel text="Загрузка таблицы победителей..." />
          ) : winnersError ? (
            <div className="winners-error">{winnersError}</div>
          ) : (
            <>
              {winnersView === "seasons" ? (
                <WinnersSeasonsTable
                  rows={winnersData?.seasons ?? []}
                  selectedLeagueIds={selectedLeagueIds}
                />
              ) : (
                <WinnersTeamsTable
                  rows={winnersData?.teams ?? []}
                  selectedLeagueIds={selectedLeagueIds}
                />
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
