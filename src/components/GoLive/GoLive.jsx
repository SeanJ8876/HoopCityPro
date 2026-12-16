import { useEffect, useRef, useState } from "react";
import { Radio } from "lucide-react";
import { publishStream } from "../../utils/whipPublisher.js";
import { REQUEST_ERROR_MESSAGE } from "../../utils/config.js";
import "./GoLive.css";

const PLATFORMS = [
  {
    id: "youtube",
    name: "YouTube",
    defaultUrl: "rtmp://a.rtmp.youtube.com/live2",
    help: "In YouTube Studio, start a stream and copy its stream key.",
  },
  {
    id: "facebook",
    name: "Facebook",
    defaultUrl: "",
    help: "Open Facebook Live Producer, choose streaming software, and copy the server URL and stream key.",
  },
  {
    id: "instagram",
    name: "Instagram",
    defaultUrl: "",
    help: "Instagram Live Producer needs a public professional account with 1,000 or more followers. The key changes every broadcast.",
  },
];

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function describeError(err) {
  if (err && err.name === "NotAllowedError") {
    return "Camera or microphone access was blocked. Allow it in your browser's site settings and try again.";
  }
  if (err && err.name === "NotFoundError") {
    return "No camera or microphone was found on this device.";
  }
  if (err instanceof TypeError) {
    return REQUEST_ERROR_MESSAGE;
  }
  return err && err.message ? err.message : REQUEST_ERROR_MESSAGE;
}

export default function GoLive({
  isLive,
  canBroadcast,
  onStartLive,
  onEndLive,
}) {
  const [title, setTitle] = useState("");
  const [links, setLinks] = useState({
    youtube: "",
    facebook: "",
    instagram: "",
  });
  const [urls, setUrls] = useState({
    youtube: PLATFORMS[0].defaultUrl,
    facebook: "",
    instagram: "",
  });
  const [keys, setKeys] = useState({
    youtube: "",
    facebook: "",
    instagram: "",
  });
  const [shouldBroadcast, setShouldBroadcast] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [warnings, setWarnings] = useState([]);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const publisherRef = useRef(null);
  const onEndLiveRef = useRef(onEndLive);

  // Keep the latest handler available to the cleanup function below.
  useEffect(() => {
    onEndLiveRef.current = onEndLive;
  });

  // When the page closes: stop broadcasting, end the live, and turn the camera off.
  useEffect(() => {
    return () => {
      if (publisherRef.current) {
        publisherRef.current.stop();
        publisherRef.current = null;
        onEndLiveRef.current().catch((err) => console.error(err));
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  function handleChange(setter) {
    return (e) => {
      const { name, value } = e.target;
      setter((prev) => ({ ...prev, [name]: value }));
    };
  }

  function startCamera() {
    if (streamRef.current) {
      return Promise.resolve(streamRef.current);
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return Promise.reject(
        new Error(
          "This browser can't use the camera. Try a recent browser over HTTPS.",
        ),
      );
    }

    return navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
      })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCamera(true);
        return stream;
      });
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setHasCamera(false);
  }

  function handleStartCamera() {
    setError("");
    startCamera().catch((err) => setError(describeError(err)));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setWarnings([]);

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2) {
      setError("Give your live a title of at least 2 characters.");
      return;
    }

    const cleanLinks = {};
    for (const { id, name } of PLATFORMS) {
      const value = links[id].trim();
      if (value && !isHttpUrl(value)) {
        setError(
          `The ${name} link must be a full web address starting with https://`,
        );
        return;
      }
      if (value) {
        cleanLinks[id] = value;
      }
    }

    if (!shouldBroadcast && Object.keys(cleanLinks).length === 0) {
      setError("Add at least one link to share, or turn on broadcasting.");
      return;
    }

    const destinations = shouldBroadcast
      ? PLATFORMS.filter(({ id }) => urls[id].trim() && keys[id].trim()).map(
          ({ id }) => ({
            platform: id,
            rtmpUrl: urls[id].trim(),
            streamKey: keys[id].trim(),
          }),
        )
      : [];

    setIsBusy(true);

    // Ask for the camera first, so nothing is created on the server if it's denied.
    const prepareCamera = shouldBroadcast
      ? startCamera()
      : Promise.resolve(null);

    prepareCamera
      .then(() =>
        onStartLive({
          title: trimmedTitle,
          links: cleanLinks,
          destinations,
          broadcast: shouldBroadcast,
        }),
      )
      .then((session) => {
        if (session.warnings && session.warnings.length > 0) {
          setWarnings(session.warnings);
        }
        if (!session.whipUrl) {
          return null;
        }
        return publishStream(session.whipUrl, streamRef.current).then(
          (publisher) => {
            publisherRef.current = publisher;
          },
        );
      })
      .catch((err) => {
        console.error(err);
        setError(describeError(err));
        onEndLive().catch((endError) => console.error(endError)); // clean up a half-started live
      })
      .finally(() => setIsBusy(false));
  }

  function handleEnd() {
    setError("");
    setIsBusy(true);

    if (publisherRef.current) {
      publisherRef.current.stop();
      publisherRef.current = null;
    }
    stopCamera();

    onEndLive()
      .catch((err) => {
        console.error(err);
        setError(describeError(err));
      })
      .finally(() => setIsBusy(false));
  }

  return (
    <main className="go-live">
      <h1 className="go-live__title">Go Live</h1>
      <p className="go-live__text">
        Preview your camera, add your links, and let members watch you Play
        live.
      </p>

      <div className="go-live__preview">
        <video
          className="go-live__video"
          ref={videoRef}
          autoPlay
          muted
          playsInline
        />
        {!hasCamera && <p className="go-live__placeholder">Camera is off</p>}
        {isLive && (
          <span className="go-live__badge">
            <Radio size={14} aria-hidden="true" />
            Live
          </span>
        )}
      </div>
      <button
        className="button button_outline go-live__camera-button"
        type="button"
        onClick={handleStartCamera}
        disabled={hasCamera || isBusy}
      >
        Start camera
      </button>

      <form className="go-live__form" onSubmit={handleSubmit} noValidate>
        <div className="go-live__field">
          <label className="go-live__label" htmlFor="live-title">
            Title
          </label>
          <input
            id="live-title"
            className="go-live__input"
            type="text"
            placeholder="Friday night run at the park"
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isLive || isBusy}
          />
        </div>

        <fieldset className="go-live__group">
          <legend className="go-live__legend">Where members can watch</legend>
          <p className="go-live__hint">
            Paste the link to your live on each platform. Members will see a
            button for each one.
          </p>
          {PLATFORMS.map(({ id, name }) => (
            <div className="go-live__field" key={id}>
              <label className="go-live__label" htmlFor={`link-${id}`}>
                {`${name} link`}
              </label>
              <input
                id={`link-${id}`}
                className="go-live__input"
                type="url"
                name={id}
                placeholder="https://"
                value={links[id]}
                onChange={handleChange(setLinks)}
                disabled={isLive || isBusy}
              />
            </div>
          ))}
        </fieldset>

        <label className="go-live__check">
          <input
            type="checkbox"
            checked={shouldBroadcast}
            onChange={(e) => setShouldBroadcast(e.target.checked)}
            disabled={!canBroadcast || isLive || isBusy}
          />
          Broadcast from this device
        </label>
        {!canBroadcast && (
          <p className="go-live__hint">
            Demo mode: broadcasting needs the streaming server, so only link
            sharing works here.
          </p>
        )}

        {shouldBroadcast && (
          <fieldset className="go-live__group">
            <legend className="go-live__legend">Forward my stream to</legend>
            <p className="go-live__hint">
              Optional. Stream keys work like passwords. They are sent to the
              streaming service and are not saved.
            </p>
            {PLATFORMS.map(({ id, name, help }) => (
              <div className="go-live__destination" key={id}>
                <p className="go-live__destination-name">{name}</p>
                <p className="go-live__hint">{help}</p>
                <input
                  className="go-live__input"
                  type="text"
                  name={id}
                  aria-label={`${name} server address`}
                  placeholder="rtmp:// server address"
                  value={urls[id]}
                  onChange={handleChange(setUrls)}
                  disabled={isLive || isBusy}
                />
                <input
                  className="go-live__input"
                  type="password"
                  name={id}
                  aria-label={`${name} stream key`}
                  placeholder="Stream key"
                  autoComplete="off"
                  value={keys[id]}
                  onChange={handleChange(setKeys)}
                  disabled={isLive || isBusy}
                />
              </div>
            ))}
          </fieldset>
        )}

        {error && (
          <p className="go-live__error" role="alert">
            {error}
          </p>
        )}
        {warnings.map((warning) => (
          <p className="go-live__warning" key={warning}>
            {warning}
          </p>
        ))}

        {isLive ? (
          <button
            className="button button_outline go-live__submit"
            type="button"
            onClick={handleEnd}
            disabled={isBusy}
          >
            End live
          </button>
        ) : (
          <button className="go-live__go" type="submit" disabled={isBusy}>
            <Radio size={20} aria-hidden="true" />
            {isBusy ? "Starting" : "Go live"}
          </button>
        )}
      </form>
    </main>
  );
}
