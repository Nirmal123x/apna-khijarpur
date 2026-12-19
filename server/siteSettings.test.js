const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeSiteSettings } = require("./utils/siteSettings");

test("normalizeSiteSettings preserves valid layout, outline, palette, and font options", () => {
  const normalized = normalizeSiteSettings({
    defaultTheme: "light",
    themeTemplate: "emerald",
    layoutStyle: "haveli",
    outlineStyle: "double",
    fontPreset: "editorial",
    portalTitle: "Apna Khijarpur",
  });
  assert.equal(normalized.defaultTheme, "light");
  assert.equal(normalized.themeTemplate, "emerald");
  assert.equal(normalized.layoutStyle, "haveli");
  assert.equal(normalized.outlineStyle, "double");
  assert.equal(normalized.fontPreset, "editorial");
  assert.equal(normalized.portalTitle, "Apna Khijarpur");
});

test("normalizeSiteSettings falls back safely for legacy or invalid documents", () => {
  const normalized = normalizeSiteSettings({
    defaultTheme: "unknown",
    themeTemplate: null,
    layoutStyle: "invalid",
    outlineStyle: undefined,
    fontPreset: "comic-sans",
  });
  assert.equal(normalized.defaultTheme, "dark");
  assert.equal(normalized.themeTemplate, "classic");
  assert.equal(normalized.layoutStyle, "classic");
  assert.equal(normalized.outlineStyle, "soft");
  assert.equal(normalized.fontPreset, "heritage");
  assert.equal(normalized.adminName, "Nirmal Dangi");
  assert.equal(normalized.contactPhone, "7568031559");
  assert.equal(normalized.showAdminContact, true);
});

test("normalizeSiteSettings preserves custom admin contact and allows hiding it", () => {
  const normalized = normalizeSiteSettings({
    adminName: "Nirmal Dangi",
    contactPhone: "7568031559",
    showAdminContact: false,
    liveUpdateNote: "Mandis open today",
  });
  assert.equal(normalized.showAdminContact, false);
  assert.equal(normalized.liveUpdateNote, "Mandis open today");
});
