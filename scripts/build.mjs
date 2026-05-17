#!/usr/bin/env node

import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const contentPath = path.join(root, "site-editor", "content.json");
const stylesPath = path.join(root, "src", "styles.css");
const publicDir = path.join(root, "public");

const content = JSON.parse(await readFile(contentPath, "utf8"));
const styles = await readFile(stylesPath, "utf8");

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, "assets"), { recursive: true });
await cp(publicDir, dist, { recursive: true });
await writeFile(path.join(dist, "assets", "styles.css"), styles);
await writeFile(path.join(dist, "index.html"), renderPage(content));

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function telHref(phone) {
  return `tel:${String(phone || "").replace(/[^+\d]/g, "")}`;
}

function renderList(items, renderer) {
  return (items || []).map(renderer).join("\n");
}

function renderPage(data) {
  const business = data.business || {};
  const hero = data.hero || {};
  const contact = data.contact || {};
  const work = data.work || {};
  const serviceArea = data.service_area || {};
  const form = data.form || {};
  const chatbot = data.chatbot || {};
  const initials = String(business.name || "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "SA";
  const title = `${business.name} | ${business.tagline}`;
  const description = hero.body || business.tagline;
  const phone = business.phone || "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="preload" as="image" href="${escapeHtml(hero.image)}" />
    <link rel="stylesheet" href="/assets/styles.css" />
  </head>
  <body class="theme-dark">
    <header class="site-header" id="top">
      <a class="brand" href="#top" aria-label="${escapeHtml(business.name)} home">
        <span class="brand-mark">${escapeHtml(initials)}</span>
        <span>
          <strong>${escapeHtml(business.name)}</strong>
          <small>${escapeHtml(business.tagline)}</small>
        </span>
      </a>
      <nav class="site-nav" aria-label="Primary navigation">
        <a href="#services">Services</a>
        <a href="#service-area">Service Area</a>
        <a href="#work">Work</a>
        <a href="#contact">Contact</a>
      </nav>
      <a class="header-call" href="${telHref(phone)}" aria-label="Call ${escapeHtml(business.name)}">
        <span>${escapeHtml(data.header_call_label || "Call")}</span>
        <strong>${escapeHtml(phone)}</strong>
      </a>
    </header>

    <main>
      <section class="hero section-shell">
        <div class="hero-copy">
          <h1>${escapeHtml(hero.headline)}</h1>
          <p>${escapeHtml(hero.body)}</p>
          <div class="hero-actions">
            <a class="button primary" href="#contact">${escapeHtml(hero.primary_cta_text)}</a>
            <a class="button secondary" href="#services">${escapeHtml(hero.secondary_cta_text)}</a>
          </div>
          <div class="trust-row" role="list">
            ${renderList(data.trust_row, (item) => `<div class="trust-pill" role="listitem">
              <span class="trust-dot" aria-hidden="true"></span>
              <span>${escapeHtml(item)}</span>
            </div>`)}
          </div>
        </div>
        <figure class="hero-media">
          <img src="${escapeHtml(hero.image)}" alt="${escapeHtml(hero.image_alt)}" />
        </figure>
      </section>

      <section id="services" class="section-shell section-block">
        <div class="section-heading split">
          <h2>${escapeHtml(data.services_heading)}</h2>
          <p>${escapeHtml(data.services_intro)}</p>
        </div>
        <div class="service-grid">
          ${renderList(data.services, (service) => `<article class="service-card">
            <div class="service-icon" aria-hidden="true">${escapeHtml(service.icon)}</div>
            <h3>${escapeHtml(service.title)}</h3>
            <p>${escapeHtml(service.description)}</p>
          </article>`)}
        </div>
        <div class="jobs-band">
          <p class="jobs-label">${escapeHtml(data.typical_jobs_label || "Typical jobs")}</p>
          <div class="jobs-pills" role="list">
            ${renderList(data.typical_jobs, (item) => `<span class="job-pill" role="listitem">${escapeHtml(item)}</span>`)}
          </div>
          <a class="button tertiary" href="#contact">${escapeHtml(data.services_cta_text || "Request a Quote")}</a>
        </div>
      </section>

      <section id="work" class="section-shell section-block">
        <div class="section-heading">
          <h2>${escapeHtml(work.heading)}</h2>
          <p>${escapeHtml(work.intro)}</p>
        </div>
        <div class="work-grid">
          ${renderList(work.items, (item) => `<figure class="work-card">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" loading="lazy" />
            <figcaption>
              <strong>${escapeHtml(item.title)}</strong>
              <span>${escapeHtml(item.text)}</span>
            </figcaption>
          </figure>`)}
        </div>
      </section>

      <section id="service-area" class="section-shell section-block area-contact">
        <div class="area-card">
          <div class="area-header">
            <h2>${escapeHtml(serviceArea.heading)}</h2>
            <p>${escapeHtml(serviceArea.body)}</p>
          </div>
          <div class="area-map" aria-hidden="true">
            ${escapeHtml(serviceArea.map_label || "Southern Idaho")}
          </div>
          <ul class="area-list">
            ${renderList(serviceArea.places, (place) => `<li>${escapeHtml(place)}</li>`)}
          </ul>
          <p class="area-note">${escapeHtml(serviceArea.note)}</p>
        </div>
      </section>

      <section id="contact" class="contact-section">
        <div class="section-shell contact-grid">
          <div>
            <h2>${escapeHtml(contact.heading)}</h2>
            <p>${escapeHtml(contact.body)}</p>
            <div class="contact-methods">
              <a href="${telHref(phone)}"><span>Phone</span>${escapeHtml(phone)}</a>
              <div><span>Service area</span>${escapeHtml(business.service_area)}</div>
              <div><span>Response</span>${escapeHtml(contact.hours)}</div>
            </div>
          </div>
          <form class="inquiry-form" data-inquiry-form>
            <label>
              <span>Name</span>
              <input name="name" autocomplete="name" required />
            </label>
            <label>
              <span>Email</span>
              <input name="email" type="email" autocomplete="email" />
            </label>
            <label>
              <span>Phone</span>
              <input name="phone" autocomplete="tel" required />
            </label>
            <label>
              <span>Job location</span>
              <input name="job_location" autocomplete="street-address" required />
            </label>
            <label>
              <span>Service needed</span>
              <select name="service_needed" required>
                ${renderList(form.service_options, (option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`)}
              </select>
            </label>
            <label class="span-2">
              <span>Project details</span>
              <textarea name="message" required></textarea>
            </label>
            <input name="interest_type" type="hidden" value="excavation inquiry" />
            <button class="button primary span-2" type="submit">${escapeHtml(contact.form_cta)}</button>
            <p class="form-note">${escapeHtml(contact.form_note)}</p>
            <p class="form-status" data-form-status role="status"></p>
          </form>
          <div class="contact-callout">
            <p>${escapeHtml(contact.callout_heading)}</p>
            <a class="button secondary" href="${telHref(phone)}">${escapeHtml(contact.callout_cta)}</a>
            <p class="contact-micro">${escapeHtml(contact.micro_note)}</p>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="section-shell footer-grid">
        <div>
          <strong>${escapeHtml(business.name)}</strong>
          <p>${escapeHtml(data.footer.tagline)}</p>
        </div>
        <p>${escapeHtml(data.footer.legal)}</p>
      </div>
    </footer>

    <script>
      const form = document.querySelector("[data-inquiry-form]");
      const status = document.querySelector("[data-form-status]");
      form?.addEventListener("submit", async (event) => {
        event.preventDefault();
        status.textContent = "Sending your request...";
        const formData = new FormData(form);
        const payload = Object.fromEntries(formData.entries());
        payload.source_page = window.location.href;
        try {
          const response = await fetch("/api/inquiry", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok || data.ok === false) {
            throw new Error(data.error || "Could not send the inquiry.");
          }
          form.reset();
          status.textContent = "Request sent. We’ll follow up as soon as we can.";
        } catch (error) {
          status.textContent = error.message || "Something went wrong. Please call instead.";
        }
      });
    </script>

    <script>
      window.BusinessStubChatbot = {
        enabled: true,
        endpoint: "/api/chatbot",
        targetType: "stub",
        stubSlug: "${escapeHtml(String(data.stub_slug || ""))}",
        title: "${escapeHtml(String(chatbot.title || "Business assistant"))}",
        greeting: "${escapeHtml(String(chatbot.greeting || "Ask a question and we can help with next steps."))}",
        launcherLabel: "${escapeHtml(String(chatbot.launcher_label || "Ask a question"))}"
      };
    </script>
    <script src="https://businessstub.com/assets/chatbot.js" defer></script>
  </body>
</html>`;
}
