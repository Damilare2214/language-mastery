// Anonymous visit counting with an Umami pixel (cloud.umami.is, Pixels, "Language Mastery site"). No cookies, nothing about the person.
// Umami groups the visits by these labels: campaign = which language, content = which page, source = the site they came from.
// shortcut: a pixel, because the free Umami plan allows one website and Packwise uses it. Move to Umami's own script if the plan changes.
(() => {
if (location.hostname !== 'damilare2214.github.io') return;
const page = location.pathname.replace('/language-mastery/', '').replace('index.html', '');
let from = 'direct';
try { from = new URL(document.referrer).hostname; } catch { /* no referrer: typed, or opened from an app */ }
const own = from === location.hostname;
new Image().src = 'https://cloud.umami.is/p/fk5ef4mr0?' + new URLSearchParams({
  utm_source: own ? 'language-mastery' : from, utm_medium: own ? 'inside' : 'arrival', utm_campaign: page.split('/')[0] || 'home', utm_content: page || 'home', r: Date.now(),
});
})();
