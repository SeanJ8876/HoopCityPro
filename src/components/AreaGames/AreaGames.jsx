import { useState } from "react";
import GameCard from "../GameCard/GameCard.jsx";
import Preloader from "../Preloader/Preloader.jsx";
import { TEAM_AREAS, getTeamsInArea } from "../../utils/TeamNames.js";
import "./AreaGames.css";

export default function AreaGames({
  area,
  games,
  isLoading,
  error,
  hasSearched,
  visibleCount,
  onShowMore,
  onSearch,
  isLoggedIn,
  savedGames,
  onToggleSave,
}) {
  const [selected, setSelected] = useState("");
  const [formError, setFormError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (!selected) {
      setFormError("Choose an area to search.");
      return;
    }

    setFormError("");
    onSearch(selected);
  }

  function renderResults() {
    if (isLoading) {
      return <Preloader />;
    }
    if (error) {
      return (
        <p
          className="area-games__message area-games__message_error"
          role="alert"
        >
          {error}
        </p>
      );
    }
    if (games.length === 0) {
      return (
        <div className="area-games__empty">
          <h2 className="area-games__empty-title">Nothing found</h2>
          <p className="area-games__message">
            Sorry, but nothing matched your search terms.
          </p>
        </div>
      );
    }
    return (
      <>
        <h2 className="area-games__subtitle">{`Latest games in ${area}`}</h2>
        <p className="area-games__teams">
          {`Teams in this area: ${getTeamsInArea(area).join(", ")}`}
        </p>
        <ul className="area-games__list">
          {games.slice(0, visibleCount).map((game) => (
            <GameCard
              key={game.id}
              game={game}
              isLoggedIn={isLoggedIn}
              isSaved={savedGames.some((saved) => saved.id === game.id)}
              onToggleSave={onToggleSave}
            />
          ))}
        </ul>
        {games.length > visibleCount && (
          <button
            className="button button_outline area-games__more"
            type="button"
            onClick={onShowMore}
          >
            Show more
          </button>
        )}
      </>
    );
  }

  return (
    <main className="area-games">
      <h1 className="area-games__title">Games by Area</h1>
      <p className="area-games__text">
        Pick a state or region to see the latest games for the teams based
        there.
      </p>
      <form className="area-games__form" onSubmit={handleSubmit} noValidate>
        <label className="area-games__label" htmlFor="area-select">
          Area
        </label>
        <select
          id="area-select"
          className="area-games__select"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          disabled={isLoading}
        >
          <option value="">Choose an area</option>
          {TEAM_AREAS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <button
          className="button button_solid"
          type="submit"
          disabled={isLoading}
        >
          Find games
        </button>
      </form>
      {formError && (
        <p
          className="area-games__message area-games__message_error"
          role="alert"
        >
          {formError}
        </p>
      )}
      {hasSearched && (
        <section className="area-games__results">{renderResults()}</section>
      )}
    </main>
  );
}
