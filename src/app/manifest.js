export default function manifest() {
  return {
    name: "Oxsnow Studio",
    short_name: "Oxsnow",
    description:
      "Basotho filmmaking and cinematic storytelling. Films, VOD, production services and IP licensing.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#101010",
    theme_color: "#101010",
    icons: [
      {
        src: "/brand/oxsnow-logo.png",
        sizes: "any",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
