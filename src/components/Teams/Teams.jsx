import { useState } from "react";
import { STATE_TEAMS } from "../../utils/stateTeams.js";
import "./Teams.css";

const TEAMS_PER_PAGE = 3;

export default function Teams() {
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(TEAMS_PER_PAGE);

  const q = query.trim().toLowerCase();
  const teams = STATE_TEAMS.filter((team) =>
    [team.state, team.abbr, team.city, team.name].some((value) =>
      value.toLowerCase().includes(q),
    ),
  );

  function handleChange(e) {
    setQuery(e.target.value);
    setVisibleCount(TEAMS_PER_PAGE);
  }

  function handleShowMore() {
    setVisibleCount((count) => count + TEAMS_PER_PAGE);
  }

  return (
    <main className="teams">
      <h1 className="teams__title">HoopCity Teams</h1>
      <p className="teams__text">
        One team for every state. Search by state, city, or team name.
      </p>
      <label className="teams__label" htmlFor="team-filter">
        Search teams
      </label>
      <input
        id="team-filter"
        className="teams__input"
        type="search"
        placeholder="Try Ohio or Chicago"
        value={query}
        onChange={handleChange}
      />
      {teams.length === 0 ? (
        <div className="teams__empty">
          <h2 className="teams__empty-title">Nothing found</h2>
          <p className="teams__message">
            Sorry, but nothing matched your search terms.
          </p>
        </div>
      ) : (
        <>
          <p className="teams__count">
            {`Showing ${Math.min(visibleCount, teams.length)} of ${teams.length} teams`}
          </p>
          <ul className="teams__list">
            {teams.slice(0, visibleCount).map((team) => (
              <li className="teams__item" key={team.abbr}>
                <p className="teams__state">{team.state}</p>
                <h2 className="teams__name">{team.name}</h2>
                <p className="teams__city">{team.city}</p>
              </li>
            ))}
          </ul>
          {teams.length > visibleCount && (
            <button
              className="button button_outline teams__more"
              type="button"
              onClick={handleShowMore}
            >
              Show more
            </button>
          )}
        </>
      )}
    </main>
  );
}
