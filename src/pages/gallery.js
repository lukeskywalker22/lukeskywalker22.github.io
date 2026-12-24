import "./template.css";
import { useLayoutEffect, useRef } from "react";

const feedSelector = '.juicer-feed[data-feed-id="lukeyeo30" i]';
const scriptHostId = "juicer-script-host";

let activeGalleryInstances = 0;
let juicerScriptPromise = null;

const getScriptHost = () => {
  let scriptHost = document.getElementById(scriptHostId);
  if (!scriptHost) {
    scriptHost = document.createElement("div");
    scriptHost.id = scriptHostId;
    scriptHost.hidden = true;
    document.body.appendChild(scriptHost);
  }

  return scriptHost;
};

const removeFeedsOutsideGallery = (gallery) => {
  document.querySelectorAll(feedSelector).forEach((feed) => {
    if (gallery?.contains(feed)) {
      return;
    }

    if (typeof window.JuicerFeedComponents?.unmount === "function") {
      window.JuicerFeedComponents.unmount(feed);
    }
    feed.remove();
  });
};

const cleanupJuicer = (gallery = null) => {
  removeFeedsOutsideGallery(gallery);
  if (typeof window.Juicer?.remove === "function") {
    window.Juicer.remove();
  }
};

const loadJuicerScript = () => {
  if (juicerScriptPromise) {
    return juicerScriptPromise;
  }

  const script = document.createElement("script");
  script.src = "https://www.juicer.io/embed/lukeyeo30/embed-code.js";
  script.async = true;

  juicerScriptPromise = new Promise((resolve, reject) => {
    script.onload = () => {
      juicerScriptPromise = null;
      if (activeGalleryInstances === 0) {
        cleanupJuicer();
      }
      resolve();
    };
    script.onerror = () => {
      juicerScriptPromise = null;
      script.remove();
      reject(new Error("Failed to load the Juicer gallery embed."));
    };
  });

  // Juicer inserts a fallback feed beside its script if the Gallery unmounts
  // before loading finishes, so keep the script in a hidden, persistent host.
  getScriptHost().appendChild(script);
  return juicerScriptPromise;
};

const Gallery = () => {
  const galleryRef = useRef(null);

  useLayoutEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) {
      return;
    }

    activeGalleryInstances += 1;
    removeFeedsOutsideGallery(gallery);

    if (typeof window.Juicer?.initialize === "function") {
      window.Juicer.initialize();
    } else {
      loadJuicerScript().catch((error) => {
        console.error(error);
      });
    }

    return () => {
      activeGalleryInstances -= 1;
      if (activeGalleryInstances === 0) {
        cleanupJuicer(gallery);
      }
    };
  }, []);

  return (
    <>
      <div className="titleBar">
        <div>
          <h1 className="sectionheader">Gallery</h1>
          <p style={{ fontSize: 20, color: "white", marginLeft: 10 }}>
            Where my photography hobby resides
          </p>
        </div>
      </div>
      <div className="gallery" ref={galleryRef}>
        <ul className="juicer-feed" data-feed-id="lukeyeo30"></ul>
      </div>
    </>
  );
};

export default Gallery;
