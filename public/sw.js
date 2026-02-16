self.addEventListener("push", function (event) {
  if (!event.data) {
    console.error("Push event but no data");
    return;
  }
  const data = event.data.json();

  const title = data.title || "New Notification";
  const options = {
    body: data.body,
    icon: "/icon-192x192.png",
    badge: "/badge-72x72.png",
    data: {
      cta_link: data.data.cta_link,
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();

  const ctaLink = event.notification.data.cta_link;

  if (ctaLink) {
    event.waitUntil(clients.openWindow(ctaLink));
  }
});
