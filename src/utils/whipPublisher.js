// Sends a camera stream to a WHIP address over WebRTC. This is how a browser
// hands live video to a streaming service such as Cloudflare Stream.
const ICE_SERVERS = [{ urls: "stun:stun.cloudflare.com:3478" }];
const ICE_TIMEOUT_MS = 2000;

// Waits until the connection has found its network routes (or a short timeout passes).
function waitForIceGathering(connection) {
  return new Promise((resolve) => {
    if (connection.iceGatheringState === "complete") {
      resolve();
      return;
    }

    function handleChange() {
      if (connection.iceGatheringState === "complete") {
        connection.removeEventListener("icegatheringstatechange", handleChange);
        resolve();
      }
    }

    connection.addEventListener("icegatheringstatechange", handleChange);
    setTimeout(resolve, ICE_TIMEOUT_MS);
  });
}

// Resolves with { stop } once the stream is publishing. Call stop() to end it.
export function publishStream(whipUrl, mediaStream) {
  const connection = new RTCPeerConnection({
    iceServers: ICE_SERVERS,
    bundlePolicy: "max-bundle",
  });

  mediaStream.getTracks().forEach((track) => {
    connection.addTransceiver(track, { direction: "sendonly" });
  });

  return connection
    .createOffer()
    .then((offer) => connection.setLocalDescription(offer))
    .then(() => waitForIceGathering(connection))
    .then(() =>
      fetch(whipUrl, {
        method: "POST",
        headers: { "Content-Type": "application/sdp" },
        body: connection.localDescription.sdp,
      }),
    )
    .then((res) => {
      if (!res.ok) {
        return Promise.reject(
          new Error(`Error: ${res.status} ${res.statusText}`),
        );
      }
      return res.text();
    })
    .then((answer) =>
      connection.setRemoteDescription({ type: "answer", sdp: answer }),
    )
    .then(() => ({ stop: () => connection.close() }))
    .catch((err) => {
      connection.close();
      throw err;
    });
}
