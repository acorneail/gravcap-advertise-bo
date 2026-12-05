import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");

test("every previous back-office destination is still in the nav", () => {
  for (const route of ["dashboard", "uploads", "costs", "pours", "variance", "staff", "requests", "hr", "drinks", "xero", "settings"]) {
    assert.match(html, new RegExp(`data-route="${route}"`));
  }
  for (const href of [
    "/pos.html#tools", "/events.html", "/reservations.html", "/recipes.html",
    "/cook-recipes.html", "/prep-recipes.html", "/stations.html", "/preview", "/tv-screens",
    "/manuals/Gravcap-owner.pdf", "/manuals/Gravcap-server.pdf", "/manuals/Gravcap-bartender.pdf",
    "/manuals/Gravcap-brewer.pdf", "/manuals/Gravcap-cook.pdf"
  ]) {
    assert.ok(html.includes(`href="${href}"`), href);
  }
  assert.match(html, /data-owner-only/);
  assert.match(html, /data-manual="owner"/);
  assert.match(html, /data-recipe-link/);
  assert.match(html, /data-cook-link/);
  assert.match(html, /data-pending-badge/);
  assert.match(html, /data-hr-badge/);
});

test("nav categories are collapsible submenus that start closed", () => {
  assert.match(html, /class="snav-group-toggle"/);
  assert.match(html, /class="more-group-toggle"/);
  assert.equal([...html.matchAll(/aria-expanded="false"/g)].length > 10, true);
  assert.doesNotMatch(html, /aria-expanded="true"/);
  assert.match(html, /aria-controls="snav-panel-staff"/);
  assert.match(html, /id="snav-panel-staff"[^>]*hidden/);
  // Items live in the job groups they belong to (not the old catch-all buckets)
  const staff = html.slice(html.indexOf('data-nav-group="staff">'), html.indexOf('data-nav-group="inventory">'));
  assert.match(staff, /Staff &amp; Schedules/);
  assert.match(staff, /HR Documents/);
  assert.doesNotMatch(staff, /Server Ordering/);
  assert.doesNotMatch(staff, /Events &amp; Tickets/);
  const recipes = html.slice(html.indexOf('data-nav-group="kitchen">'), html.indexOf('data-nav-group="stations">'));
  assert.match(recipes, /Cook Recipes/);
  assert.match(recipes, /Recipe Books/);
  assert.doesNotMatch(recipes, /Live TV screens/);
  assert.doesNotMatch(recipes, /Preview station screens/);
  const entertainment = html.slice(html.indexOf('data-nav-group="entertainment">'), html.indexOf('data-nav-group="kitchen">'));
  assert.match(entertainment, /Live TV screens/);
});
