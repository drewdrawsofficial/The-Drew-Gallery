const el = (id) => document.getElementById(id),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const icon = (n) => '<i data-lucide="' + n + '"></i>',
  paint = () => lucide.createIcons();
const button = (act, label, i = "", cls = "", title = "") =>
  '<button data-act="' +
  act +
  '" class="' +
  cls +
  '" ' +
  (title ? 'title="' + esc(title) + '" aria-label="' + esc(title) + '"' : "") +
  ">" +
  (i ? icon(i) : "") +
  label +
  "</button>";
let catalog,
  groups = [],
  art = [],
  busy = false,
  serial = 1;
const group = (id) => groups.find((g) => g.id === id);
const defaultStars = [
  "assets/casual color/casual-color (3).jpg",
  "assets/casual color/casual-color (12).JPG",
  "assets/Paint port/painting (17).png",
];
async function loadLibrary() {
  const data = await drewGallery.catalog();
  const sources = await Promise.all(
    data.sections.map(async (section) => {
      let originals = [];
      if (Object.hasOwn(galleryCategories, section.id)) {
        const page = await fetch(sectionURL(section.id), { signal: AbortSignal.timeout(15000) });
        if (!page.ok) throw Error("Unable to load " + section.name);
        const template = document.createElement("template");
        template.innerHTML = await page.text();
        originals = await originalsFor(section.id, template.content);
      }
      return drewGallery.collection(section.id, originals);
    }),
  );
  const assigned = new Set(
    data.sections.flatMap((s) => (s.items || []).map((p) => p.path)),
  );
  groups = data.sections.map(({ items, ...s }, i) => ({
    ...s,
    key: s.id,
    id: i,
  }));
  art = [];
  data.sections.forEach((s, i) => {
    const fresh = sources[i]
      .filter((p) => !assigned.has(p.path))
      .map((p) => ({
        path: p.path,
        title: p.title,
        hidden: p.hidden,
        star: data.sections.some((x) => x.items)
          ? 0
          : defaultStars.indexOf(p.path) + 1,
      }));
    for (const item of [...fresh, ...(s.items || [])]) {
      const src = sourceFor(item.path);
      if (!src) throw Error("Invalid artwork path in " + s.name);
      art.push({ ...item, id: serial++, col: i, src, name: item.title || "" });
    }
  });
  catalog = data;
}
function sections() {
  return groups.map(({ id, key, ...rest }) => ({
    ...rest,
    id: key,
    items: art
      .filter((p) => p.col === id)
      .map((p) => ({
        path: p.path,
        title: p.name,
        alt: p.alt || "",
        hidden: !!p.hidden,
        star: p.star || 0,
        deleted: p.deleted || false,
        removed: !!p.removed,
      })),
  }));
}
function lock(value) {
  busy = value;
  el("main").inert = value || document.body.classList.contains("drawer");
  document.querySelector("aside").inert = value;
}
async function save(change) {
  if (busy) return;
  const before = structuredClone({ groups, art, current });
  lock(true);
  try {
    change();
    catalog = await drewGallery.updateCatalog(catalog, sections());
    finish();
    notify("Saved");
  } catch (error) {
    groups = before.groups;
    art = before.art;
    current = before.current;
    draw();
    dialog(
      "Changes not saved",
      "<p>" + esc(error.message) + "</p>",
      "Reload",
      () => location.reload(),
    );
  } finally {
    lock(false);
  }
}
function nameAvailable(name, self) {
  if (
    groups.some(
      (g) =>
        !g.removed && g !== self && g.name.toLowerCase() === name.toLowerCase(),
    )
  )
    throw Error("That collection name is already in use.");
}
function movePhotos(items, destination) {
  for (const p of items) {
    const from = group(p.col);
    if (from.cover === p.path) delete from.cover;
    p.col = destination;
  }
}
function whenDeleted(date) {
  return typeof date === "number"
    ? "Deleted " + new Date(date).toLocaleDateString()
    : "Recently deleted";
}
async function inspectUpload(file) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const starts = (...values) => values.every((value,i) => bytes[i] === value);
  const type = starts(255,216,255) ? "image/jpeg" :
    starts(137,80,78,71,13,10,26,10) ? "image/png" :
    starts(82,73,70,70) && String.fromCharCode(...bytes.slice(8)) === "WEBP" ? "image/webp" : "";
  if (!type || file.type !== type) throw Error("File contents do not match a supported image format.");
  const bitmap = await createImageBitmap(file);
  try {
    if (Math.max(bitmap.width,bitmap.height)>12000 || bitmap.width*bitmap.height>50000000)
      throw Error("Choose images up to 50 megapixels and 12,000 pixels per side.");
  } finally { bitmap.close(); }
}

async function resize(file) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 25000000
  )
    throw Error("Choose a JPEG, PNG or WebP under 25 MB.");
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const encode = (type) =>
    new Promise((resolve) => canvas.toBlob(resolve, type, 0.9));
  let blob = await encode("image/webp");
  if (blob?.type !== "image/webp") {
    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    blob = await encode("image/jpeg");
  }
  if (!blob) throw Error("Could not convert this photo.");
  if (blob.size > 4194304)
    throw Error("Photo is too large. Choose a smaller copy.");
  return blob;
}

async function upload(files, col) {
  if (busy || modal.open) return;
  const batch = Array.from(files).filter((f) =>
    ["image/jpeg", "image/png", "image/webp"].includes(f.type),
  );
  if (batch.length !== files.length)
    return notify("Choose JPEG, PNG or WebP images.");
  if (!batch.length) return;
  if (batch.length > 20 || batch.some(file => file.size > 25000000) ||
      batch.reduce((sum, file) => sum + file.size, 0) > 100000000)
    return notify("Choose up to 20 images, 25 MB each and 100 MB total.");
  if (col === undefined && !group(current))
    return choose("Upload to collection", (id) => upload(batch, id));
  const target = group(col ?? current);
  if (!target || target.deleted) return;
  lock(true);
  try {
    for (const file of batch) await inspectUpload(file);
  } catch (error) {
    return notify(error.message || "Image could not be read.");
  } finally {lock(false);}
  if (el("app").hidden) return;
  const urls = batch.map((f) => URL.createObjectURL(f));
  dialog(
    "Upload to " + target.name,
    '<div class="batch">' +
      urls.map((src) => '<img src="' + esc(src) + '" alt="">').join("") +
      "</div>",
    "Publish " + batch.length,
    async () => {
      lock(true);
      let done = 0;
      try {
        for (const file of batch) {
          notify("Publishing " + (done + 1) + " of " + batch.length);
          await drewGallery.publish(target.key, await resize(file));
          done++;
        }
      } catch (error) {
        dialog(
          "Upload stopped",
          "<p>" + done + " published. " + esc(error.message) + "</p>",
        );
      } finally {
        try {
          await loadLibrary();
          if (done) catalog = await drewGallery.updateCatalog(catalog, sections());
          sort = "Curated";
          go(
            groups.find((g) => g.key === target.key && !g.deleted)?.id ?? "all",
          );
          if (done === batch.length) notify("Published");
        } catch (error) {
          dialog("Refresh required", esc(error.message), "Reload", () =>
            location.reload(),
          );
          return;
        }
        lock(false);
      }
    },
  );
  modal.addEventListener(
    "close",
    () => urls.forEach((url) => URL.revokeObjectURL(url)),
    { once: true },
  );
}
function clearTrash(p) {
  const list = p
    ? [p]
    : art.filter((x) => !x.removed && (x.deleted || group(x.col).deleted));
  const uploads = list.filter((x) => !x.path.startsWith("assets/"));
  dialog(
    p ? "Delete artwork permanently?" : "Empty Recently Deleted?",
    "<p>" +
      (p
        ? ""
        : groups.filter((g) => g.deleted && !g.removed).length +
          " collections and ") +
      list.length +
      " artwork entries will be cleared. " +
      uploads.length +
      " uploaded files will be permanently deleted. Original site files stay in GitHub but are removed from the gallery. This cannot be undone in Studio.</p>",
    "Delete permanently",
    async () => {
      await save(() => {
        for (const item of list) {
          item.removed = true;
          item.deleted = false;
          item.star = 0;
        }
        if (!p)
          for (const g of groups.filter((g) => g.deleted && !g.removed))
            g.removed = true;
      });
      if (
        !list.every((item) =>
          art.some((a) => a.path === item.path && a.removed),
        )
      )
        return;
      lock(true);
      try {
        for (const item of uploads) await drewGallery.remove(item.path);
      } catch (error) {
        dialog(
          "Storage cleanup incomplete",
          "The artwork was removed from the gallery, but some files may still be in storage.",
        );
      } finally {
        lock(false);
      }
    },
  );
}
let current = "all",
  sort = "Curated",
  view = "grid",
  theme = (()=>{try{return localStorage.getItem("drewStudioTheme")}catch{return null}})() || "Light",
  selected = new Set(),
  selecting = false,
  shown = [],
  preview,
  callback,
  drag,
  toastTimer;
const themes = [
  ["Light", "sun", "Light"],
  ["Midnight", "moon", "Midnight"],
  ["Green", "trees", "Doom Green"],
];
if (!themes.some((t) => t[0] === theme)) theme = "Light";
const modal = el("modal"),
  menu = el("menu"),
  pick = (id) => art.find((p) => p.id === id);
const paths = [
  ["all", "All Artwork", "images"],
  ["featured", "Featured Work", "star"],
  ["hidden", "Hidden", "eye-off"],
  ["trash", "Recently Deleted", "trash-2"],
];
const visible = (p, key) =>
  !p.removed &&
  (key === "trash"
    ? p.deleted && !group(p.col).deleted
    : !p.deleted &&
      !group(p.col).deleted &&
      (key === "all" ||
        (key === "hidden" && p.hidden) ||
        (key === "featured" && p.star) ||
        p.col === key));
function notify(text) {
  el("toast").hidden = false;
  el("toast").textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el("toast").hidden = true), 2400);
}
function switchTheme(t) {
  theme = t;
  try { localStorage.setItem("drewStudioTheme", t); } catch {}
  document.body.dataset.theme = t;
  el("themes").innerHTML = themes
    .map(([key, i, name]) =>
      button("theme:" + key, name, i).replace(
        "<button",
        '<button aria-pressed="' + (key === t) + '"',
      ),
    )
    .join("");
  paint();
}
function row(key, name, i, src) {
  const count =
    art.filter((p) => visible(p, key)).length +
    (key === "trash"
      ? groups.filter((g) => g.deleted && !g.removed).length
      : 0);
  const tag = src
    ? '<img loading="lazy" src="' + esc(src) + '" alt="">'
    : icon(i);
  return (
    '<div class="row ' +
    (current === key ? "selected" : "") +
    '">' +
    button(
      "go:" + key,
      tag + "<span>" + esc(name) + "</span><em>" + count + "</em>",
    ) +
    (typeof key === "number"
      ? button("collection:" + key, "", "ellipsis", "extra", "Manage " + name)
      : "") +
    "</div>"
  );
}
function draw() {
  const restoreAction = document.activeElement?.dataset.act;
  el("nav").innerHTML =
    paths
      .slice(0, 3)
      .map((x) => row(...x))
      .join("") +
    '<div class="line">Collections' +
    button("new", "", "plus", "", "New collection") +
    "</div>" +
    groups
      .filter((g) => !g.deleted)
      .map((g) => {
        const a = art.filter((p) => visible(p, g.id));
        return row(
          g.id,
          g.name,
          "folder",
          (a.find((p) => p.path === g.cover) || a[0])?.src,
        );
      })
      .join("") +
    '<div class="line">Library</div>' +
    row(...paths[3]);
  const q = el("search").value.toLowerCase().trim();
  shown = art.filter(
    (p) =>
      visible(p, current) &&
      (p.name + " " + group(p.col).name).toLowerCase().includes(q),
  );
  if (current === "all" && sort === "Curated") {
    const picks = [
      "valentines/valentines (7)",
      "painting (15)",
      "b&w (3)",
      "drawing (10)",
      "painting (5)",
      "portraits (7)",
      "drawing (2).png",
      "casual-color (5)",
    ];
    const rank = (p) => {
      const i = picks.findIndex((k) => p.path.toLowerCase().includes(k));
      return !p.path.startsWith("assets/") ? -1 : i < 0 ? 100 : i;
    };
    shown.sort((a, b) => rank(a) - rank(b));
  }
  if (current === "featured") shown.sort((a, b) => a.star - b.star);
  if (sort === "Name") shown.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "Collection") shown.sort((a, b) => a.col - b.col);
  el("heading").textContent =
    group(current)?.name || paths.find((x) => x[0] === current)[1];
  el("count").textContent = selecting
    ? selected.size + " selected"
    : shown.length + (shown.length === 1 ? " artwork" : " artworks");
  const trash = current === "trash";
  el("actions").innerHTML = selecting
    ? button("select", "Done", "", "secondary") +
      (selected.size
        ? trash
          ? button("restore", "Restore", "rotate-ccw", "primary")
          : button("move", "Move", "folder-input", "secondary") +
            button("remove", "", "trash-2", "secondary", "Move to Trash")
        : "")
    : button("select", "Select", "", "secondary") +
      (trash
        ? button("empty", "Empty Trash", "", "secondary danger")
        : button(
            "upload",
            "<span>Upload</span>",
            "plus",
            "primary",
            "Upload artwork",
          ));
  el("sort").innerHTML = button("sort", sort + icon("chevron-down"));
  el("views").innerHTML =
    icon("minus") +
    '<input type="range" aria-label="Thumbnail size" min="2" max="6" value="' +
    (8 - Number(getComputedStyle(el("grid")).getPropertyValue("--cols"))) +
    '">' +
    icon("plus") +
    '<div class="segment">' +
    ["grid", "list"]
      .map((v) =>
        button(
          v,
          "",
          v === "grid" ? "layout-grid" : "list",
          "",
          v + " view",
        ).replace("<button", '<button aria-pressed="' + (view === v) + '"'),
      )
      .join("") +
    "</div>";
  el("views").querySelector("input").oninput = (e) => {
    el("grid").style.setProperty("--cols", 8 - e.target.value);
    if (view === "list") {
      view = "grid";
      draw();
    }
  };
  el("grid").className = view;
  const removed = trash
    ? groups
        .filter((g) => g.deleted && !g.removed)
        .map(
          (g) =>
            '<article><div class="caption">' +
            icon("folder") +
            "<span>" +
            esc(g.name) +
            "</span>" +
            button(
              "recover:" + g.id,
              "",
              "rotate-ccw",
              "",
              "Restore collection",
            ) +
            "</div><small>" +
            whenDeleted(g.deleted) +
            "</small></article>",
        )
        .join("")
    : "";
  el("grid").innerHTML =
    removed +
      shown
        .map(
          (p) =>
            '<article data-id="' +
            p.id +
            '" draggable="true" class="' +
            (selected.has(p.id) ? "picked" : "") +
            '">' +
            button(
              "open:" + p.id,
              '<img draggable="false" loading="lazy" src="' +
                esc(p.src) +
                '" alt="' +
                esc(p.alt || originalAlt[p.path] || p.name || group(p.col).name + " artwork") +
                '">' +
                (selecting || p.hidden || p.star
                  ? "<b>" +
                    icon(
                      selecting
                        ? selected.has(p.id)
                          ? "check"
                          : "circle"
                        : p.hidden
                          ? "eye-off"
                          : "star",
                    ) +
                    "</b>"
                  : ""),
              "",
              "photo",
            ) +
            '<div class="caption"><span>' +
            esc(p.name || "Untitled") +
            "<small>" +
            esc(trash ? whenDeleted(p.deleted) : group(p.col).name) +
            "</small></span>" +
            button(
              "more:" + p.id,
              "",
              "ellipsis",
              "",
              "Options for " + p.name,
            ) +
            "</div></article>",
        )
        .join("") ||
    '<div class="empty">' +
      (q
        ? "No matching artwork"
        : trash
          ? "Recently Deleted is empty"
          : "No artwork yet") +
      "</div>";
  paint();
  if (restoreAction) document.querySelector('[data-act="'+CSS.escape(restoreAction)+'"]')?.focus({preventScroll:true});
}
function go(key) {
  current = key;
  el("search").value = "";
  selected.clear();
  selecting = false;
  if(document.body.classList.contains("drawer")) drawer(false);
  draw();
  scrollTo(0, 0);
}
function pop(anchor, options) {
  menu.innerHTML = options
    .map(([a, n, i]) =>
      button(
        a,
        esc(n),
        i,
        ["remove", "erase", "deleteGroup"].includes(a.split(":")[0])
          ? "danger"
          : "",
      ),
    )
    .join("");
  menu.hidden = false;
  paint();
  lastAnchor = anchor;
  menu.querySelector('button')?.focus({preventScroll:true});
  const r = anchor.getBoundingClientRect();
  menu.style.left =
    Math.max(6, Math.min(r.left, innerWidth - menu.offsetWidth - 8)) + "px";
  menu.style.top =
    Math.max(6, Math.min(r.bottom + 4, innerHeight - menu.offsetHeight - 8)) +
    "px";
}
function dialog(title, content, ok, fn) {
  callback = fn;
  modal.className = "";
  modal.setAttribute("aria-label",title);
  modal.innerHTML =
    "<h2>" +
    esc(title) +
    "</h2>" +
    content +
    '<div class="end">' +
    button("close", ok ? "Cancel" : "Done", "", "secondary") +
    (ok ? button("ok", ok, "", "primary") : "") +
    "</div>";
  if (!modal.open) modal.showModal();
  paint();
  modal.querySelector("input")?.select();
}
function edit(title, value, fn) {
  dialog(
    title,
    '<input maxlength="70" aria-label="' +
      esc(title) +
      '" value="' +
      esc(value) +
      '">',
    "Save",
    () => {
      const s = modal.querySelector("input").value.trim();
      if (s) fn(s);
    },
  );
}
function show(id) {
  preview = id;
  const p = pick(id);
  modal.className = "preview";
  modal.setAttribute("aria-label",p.name || "Artwork preview");
  modal.innerHTML =
    '<img src="' +
    esc(p.src) +
    '" alt="' + esc(p.alt || originalAlt[p.path] || p.name || group(p.col).name) + '"><div class="end">' +
    button("prev", "", "chevron-left", "", "Previous") +
    '<span class="clip">' +
    esc(p.name || "Untitled") +
    "</span>" +
    button("next", "", "chevron-right", "", "Next") +
    button("close", "", "x", "", "Close") +
    "</div>";
  if (!modal.open) modal.showModal();
  paint();
}
function targets(p) {
  return p ? [p] : art.filter((p) => selected.has(p.id));
}
function finish() {
  selected.clear();
  selecting = false;
  draw();
}
function choose(title, fn) {
  dialog(
    title,
    groups
      .filter((g) => !g.deleted)
      .map((g) => button("choose:" + g.id, esc(g.name), "folder", "option"))
      .join(""),
    null,
    fn,
  );
}
el("files").onchange = (e) => {
  upload(e.target.files);
  e.target.value = "";
};
el("search").oninput = () => {
  selected.clear();
  draw();
};
let lastAnchor;
function drawer(open) {
  const button=document.querySelector('[data-act="drawer"]');
  document.body.classList.toggle("drawer",open);
  el("main").inert = open || busy;
  button.setAttribute("aria-expanded",String(open));
  if (open) el("nav").querySelector("button")?.focus();
  else button.focus();
}
el("shade").onclick = () => drawer(false);
matchMedia("(max-width:940px)").addEventListener("change",()=>drawer(false));
document.onkeydown = (e) => {
  if (!modal.open && !menu.hidden && e.key === "Escape") {
    menu.hidden=true;
    lastAnchor?.focus();
    return;
  }
  if (!modal.open && !menu.hidden && ["ArrowDown","ArrowUp"].includes(e.key)) {
    e.preventDefault();
    const buttons=Array.from(menu.querySelectorAll("button"));
    buttons[(buttons.indexOf(document.activeElement)+(e.key==="ArrowUp"?-1:1)+buttons.length)%buttons.length].focus();
    return;
  }
  if (!modal.open && e.key==="Escape" && document.body.classList.contains("drawer")) drawer(false);
  if (!modal.open) return;
  if (e.key === "Enter" && e.target.matches("input"))
    modal.querySelector("[data-act=ok]").click();
  if (
    modal.className === "preview" &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  )
    modal
      .querySelector(
        "[data-act=" + (e.key === "ArrowLeft" ? "prev" : "next") + "]",
      )
      .click();
};
document.onclick = (e) => {
  const b = e.target.closest("[data-act]");
  if (busy && b?.dataset.act !== "ok") return;
  if (!menu.hidden && menu.contains(b)) lastAnchor?.focus();
  menu.hidden = true;
  if (!b) return;
  const [a, v] = b.dataset.act.split(":"),
    id = Number(v),
    p = pick(id),
    g = group(id);
  switch (a) {
    case "drawer":
      drawer(!document.body.classList.contains("drawer"));
      break;
    case "theme":
      switchTheme(v);
      break;
    case "go":
      go(g ? id : v);
      break;
    case "settings":
      dialog(
        "Studio settings",
        themes
          .map(([key, i, name]) => button("theme:" + key, name, i, "option"))
          .join("") +
          button("site", "View gallery", "external-link", "option") +
          button("logout", "Sign out", "log-out", "option danger"),
      );
      break;
    case "site":
      window.open("index.html", "_blank", "noopener");
      break;
    case "logout":
      modal.close();
      lock(true);
      drewGallery
        .signOut()
        .catch(() => {})
        .finally(() => location.reload());
      break;
    case "grid":
    case "list":
      view = a;
      draw();
      break;
    case "sort":
      pop(
        b,
        ["Curated", "Name", "Collection"].map((s) => [
          "order:" + s,
          s,
          s === sort ? "check" : "arrow-down-up",
        ]),
      );
      break;
    case "order":
      sort = v;
      draw();
      break;
    case "select":
      selected.clear();
      selecting = !selecting;
      draw();
      break;
    case "open":
      if (!selecting) return show(id);
      selected.has(id) ? selected.delete(id) : selected.add(id);
      draw();
      break;
    case "prev":
    case "next":
      show(
        shown[
          (shown.findIndex((p) => p.id === preview) +
            shown.length +
            (a === "next" ? 1 : -1)) %
            shown.length
        ].id,
      );
      break;
    case "close":
      modal.close();
      break;
    case "ok":
    case "choose":
      modal.close();
      callback(id);
      break;
    case "upload":
      el("files").click();
      break;
    case "new":
      edit("New collection", "", (name) =>
        save(() => {
          nameAvailable(name);
          const id = groups.length;
          groups.push({ name, id, key: "album-" + crypto.randomUUID() });
          go(id);
        }),
      );
      break;
    case "collection":
      pop(b, [
        ["nameGroup:" + id, "Rename", "pencil"],
        ["up:" + id, "Move up", "arrow-up"],
        ["down:" + id, "Move down", "arrow-down"],
        ["deleteGroup:" + id, "Delete collection", "trash-2"],
      ]);
      break;
    case "nameGroup":
      edit("Rename collection", g.name, (name) =>
        save(() => {
          nameAvailable(name, g);
          g.name = name;
        }),
      );
      break;
    case "up":
    case "down":
      save(() => {
        const pos = groups.indexOf(g),
          active = groups.filter((x) => !x.deleted),
          other = active[active.indexOf(g) + (a === "up" ? -1 : 1)];
        if (other) {
          groups[groups.indexOf(other)] = g;
          groups[pos] = other;
        }
      });
      break;
    case "deleteGroup":
      if (groups.filter((x) => !x.deleted).length <= 1)
        return notify("Keep one active collection");
      dialog(
        "Delete " + g.name + "?",
        "The collection and its artwork will move to Recently Deleted.",
        "Delete",
        () =>
          save(() => {
            g.deleted = Date.now();
            go("all");
          }),
      );
      break;
    case "recover":
      save(() => {
        g.deleted = false;
        if (Number.isInteger(g.position)) {
          groups.splice(groups.indexOf(g), 1);
          groups.splice(g.position, 0, g);
          delete g.position;
        }
      });
      break;
    case "more":
      pop(
        b,
        (p.deleted
          ? [
              ["restore", "Restore", "rotate-ccw"],
              ["erase", "Delete permanently", "trash-2"],
            ]
          : [
              ["open", "Preview", "expand"],
              ["rename", "Rename", "pencil"],
              ["describe", "Image description", "accessibility"],
              ...(group(current)
                ? [
                    ["earlier", "Move earlier", "arrow-left"],
                    ["later", "Move later", "arrow-right"],
                  ]
                : []),
              ["move", "Move to collection", "folder-input"],
              ["cover", "Set as cover", "image"],
              ["star", p.star ? "Unfeature" : "Feature", "star"],
              ["hide", p.hidden ? "Show" : "Hide", "eye-off"],
              ["download", "Download", "download"],
              ["remove", "Move to Trash", "trash-2"],
            ]
        ).map(([act, ...rest]) => [act + ":" + id, ...rest]),
      );
      break;
    case "earlier":
    case "later": {
      const list = art.filter((x) => visible(x, current));
      reorder(p, list[list.indexOf(p) + (a === "earlier" ? -1 : 1)]);
      break;
    }
    case "describe":
      dialog("Image description", '<textarea aria-label="Image description" rows="5" maxlength="500">' +
        esc(p.alt || "") + "</textarea>", "Save", () => {
          const description = modal.querySelector("textarea").value.trim();
          save(() => {p.alt = description;});
        });
      break;
    case "rename":
      edit("Rename artwork", p.name, (name) =>
        save(() => {
          p.name = name;
        }),
      );
      break;
    case "move":
      choose("Move to collection", (col) =>
        save(() => movePhotos(targets(p), col)),
      );
      break;
    case "cover":
      save(() => {
        group(p.col).cover = p.path;
        p.hidden = false;
      });
      break;
    case "star":
      save(() => {
        p.star = p.star ? 0 : Date.now();
        if (p.star) p.hidden = false;
      });
      break;
    case "hide":
      save(() => {
        p.hidden = !p.hidden;
      });
      break;
    case "download":
      fetch(p.src)
        .then((r) => {
          if (!r.ok) throw Error();
          return r.blob();
        })
        .then((blob) => {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = p.name || p.path.split("/").pop();
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 10000);
        })
        .catch(() => notify("Download failed"));
      break;
    case "restore":
    case "remove":
      save(() =>
        targets(p).forEach(
          (x) => (x.deleted = a === "remove" ? Date.now() : false),
        ),
      );
      break;
    case "empty":
    case "erase":
      clearTrash(p);
      break;
  }
};
document.ondragstart = (e) => {
  drag = pick(Number(e.target.closest("article")?.dataset.id));
};
document.ondragend = () => (drag = null);
document.ondragover = (e) => e.preventDefault();
function reorder(item, target) {
  if (!target || item === target) return;
  save(() => {
    const idx = art.indexOf(target);
    art.splice(art.indexOf(item), 1);
    art.splice(idx, 0, item);
    sort = "Curated";
  });
}
document.ondrop = (e) => {
  e.preventDefault();
  if (busy || modal.open || el("app").hidden) return;
  if (e.dataTransfer.files.length) return upload(e.dataTransfer.files);
  const target = pick(Number(e.target.closest("article")?.dataset.id));
  if (drag && target) {
    if (!group(current))
      return notify("Open a collection to rearrange artwork");
    reorder(drag, target);
  }
};
document.addEventListener("studio-signed-out", () => {
  if (modal.open) modal.close();
  document.body.classList.remove("drawer");
  menu.hidden=true;
  el("app").hidden = true;
  groups=[]; art=[]; shown=[]; catalog=null; callback=null;
  el("login").reset();
  el("status").textContent="Signed out.";
  el("signin-area").hidden = false;
  el("grid").replaceChildren();
  el("nav").replaceChildren();
  selected.clear();
  selecting = false;
  lock(false);
});
window.addEventListener("pageshow", e => {
  if (e.persisted) location.reload();
});
async function enterStudio(restore) {
  if (window.self !== window.top) {
    el("signin").disabled=true;
    el("status").textContent="Open Artist Studio directly in a browser tab.";
    return;
  }
  el("signin").disabled = true;
  el("status").textContent = restore ? "Checking session..." : "Signing in...";
  try {
    if (restore) {
      if (!(await drewGallery.restore())) {
        el("status").textContent = "";
        return;
      }
    } else {
      await drewGallery.signIn(el("email").value.trim(), el("password").value, el("remember").checked);
    }
    el("status").textContent = "Loading collections...";
    await loadLibrary();
    el("signin-area").hidden = true;
    el("app").hidden = false;
    go("all");
  } catch (error) {
    el("status").textContent = error.message;
  } finally {
    el("password").value = "";
    el("signin").disabled = false;
  }
}
el("login").onsubmit = (e) => {
  e.preventDefault();
  enterStudio(false);
};
switchTheme(theme);
enterStudio(true);
