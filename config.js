/*
  Optional settings. The app works with this file exactly as it is.

  sharing: group location and a plan that stays in sync across phones.
    Off until you add your own free Supabase project (see the README, "Share with the group").
    The URL and the publishable key are meant to be public, so they are safe to put here.
    Never put a secret or service key in this file.

  disneyMapTiles: true shows the park illustration, loaded from Disney's own servers while you browse.
    Nothing from Disney is stored in this repo. Set false to use the free street map only.

  parkMapUrl: leave empty to use the default. Set it only if you host your own tiles.

  feedback: where the Send feedback button on the Settings tab sends notes.
    This copy leaves the URL and key empty on purpose. Upstream pointed them at the
    original author's Supabase project, which would send feedback notes to that author.
    An empty URL hides the button, so this copy does not send notes anywhere.
    Add your own project URL and publishable key only if you want to collect notes yourself.
    Never put a secret or service key in this file.
*/
window.DD_CONFIG = {
  sharing: { url: "https://dxaqcbdkucnljgggrazm.supabase.co", key: "sb_publishable_kn6A98PTF3KO627dGbc3aA_eulLX-sF" },
  disneyMapTiles: true,
  parkMapUrl: "",
  feedback: { url: "", key: "" },
};
