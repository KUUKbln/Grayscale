
"use strict";

/*
  COPY PWA – SERVICE WORKER
  GitHub Pages / iOS
*/

const CACHE_NAME = "copy-v07";

const APP_FILES = [
  "./",
  "./index.html",
  "./ios.css",
  "./manifest.json",
  "./lib/pdf.min.js",
  "./lib/pdf.worker.min.js",
  "./lib/jspdf.umd.min.js",
  "./icons/icon-192.png",
  "./icons/kcon-512.png",
  "./icons/icon-1024.png"
];


/* INSTALL */

self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );

});


/* ACTIVATE */

self.addEventListener("activate", event => {

  event.waitUntil(

    caches.keys().then(keys =>

      Promise.all(

        keys
          .filter(key =>
            key.startsWith("copy-") &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))

      )

    ).then(() => self.clients.claim())

  );

});


/* UPDATE-NACHRICHT */

self.addEventListener("message", event => {

  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }

});


/* FETCH */

self.addEventListener("fetch", event => {

  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(

    caches.match(request).then(cached => {

      if (cached) return cached;

      return fetch(request).then(response => {

        if (
          response.ok &&
          response.type === "basic"
        ) {

          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copy);
          });

        }

        return response;

      });

    }).catch(() => {

      if (request.mode === "navigate") {

        return caches.match("./index.html");

      }

      return new Response(
        "Offline – Datei nicht verfügbar.",
        {
          status: 503,
          headers: {
            "Content-Type":
              "text/plain; charset=utf-8"
          }
        }
      );

    })

  );

});
