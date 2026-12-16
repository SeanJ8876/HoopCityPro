import Preloader from "../Preloader/Preloader.jsx";
import "./WatchLive.css";

const PLATFORM_NAMES = {
  youtube: "YouTube",
  facebook: "Facebook",
  instagram: "Instagram",
};

// Links come from other members, so only real web addresses become buttons.
function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function formatStart(isoDate) {
  return new Date(isoDate).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function WatchLive({ sessions, isLoading, error, onRefresh }) {
  function renderSessions() {
    if (isLoading) {
      return <Preloader text="Loading live streams" />;
    }
    if (error) {
      return (
        <div className="watch-live__status">
          <p
            className="watch-live__message watch-live__message_error"
            role="alert"
          >
            {error}
          </p>
          <button
            className="button button_solid"
            type="button"
            onClick={onRefresh}
          >
            Try again
          </button>
        </div>
      );
    }
    if (!sessions || sessions.length === 0) {
      return (
        <div className="watch-live__status">
          <h2 className="watch-live__empty-title">Nothing found</h2>
          <p className="watch-live__message">
            No one is live right now. Check back soon.
          </p>
        </div>
      );
    }

    return (
      <ul className="watch-live__list">
        {sessions.map((session) => {
          const buttons = Object.entries(session.links || {}).filter(
            ([platform, url]) => PLATFORM_NAMES[platform] && isHttpUrl(url),
          );
          const canEmbed =
            typeof session.playerUrl === "string" &&
            session.playerUrl.startsWith("https://");

          return (
            <li className="watch-live__item" key={session.id}>
              <span className="watch-live__badge">Live</span>
              <h2 className="watch-live__name">{session.title}</h2>
              <p className="watch-live__meta">
                {`Hosted by ${session.hostName}, started ${formatStart(session.startedAt)}`}
              </p>
              {canEmbed && (
                <iframe
                  className="watch-live__player"
                  src={session.playerUrl}
                  title={`${session.title} live stream`}
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  loading="lazy"
                />
              )}
              {buttons.length > 0 && (
                <div className="watch-live__links">
                  {buttons.map(([platform, url]) => (
                    <a
                      className="button button_outline watch-live__link"
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {`Watch on ${PLATFORM_NAMES[platform]}`}
                    </a>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <main className="watch-live">
      <h1 className="watch-live__title">Watch Live</h1>
      <p className="watch-live__text">
        See who is live right now and watch on your favorite platform.
      </p>
      <button
        className="button button_outline watch-live__refresh"
        type="button"
        onClick={onRefresh}
        disabled={isLoading}
      >
        Refresh
      </button>
      {renderSessions()}
    </main>
  );
}
