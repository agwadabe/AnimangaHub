import "./style.css";

const inputFeld = document.getElementById("search-input");

inputFeld.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    const search = inputFeld.value;

    if (search.trim() !== "") {
      console.log("Suche nach: " + search);

      searchAll(search);
    }
  }
});

async function searchAll(search) {
  const animeUrl = `https://api.jikan.moe/v4/anime?q=${search}&sfw&limit=5`;
  const mangaUrl = `https://api.jikan.moe/v4/manga?q=${search}&sfw&limit=5`;

  try {
    const [resultAnime, resultManga] = await Promise.all([
      fetch(animeUrl),
      fetch(mangaUrl),
    ]);

    const dataAnime = await resultAnime.json();
    const dataManga = await resultManga.json();

    const mixedList = [...dataAnime.data, ...dataManga.data]; //Liste einer Liste

    createCards(mixedList);
  } catch (error) {
    console.error("Fehler:", error);
  }
}

async function getAnimeSeasons(year, season) {
  const container = document.getElementById("result-container");

  container.innerHTML = " ";

  const url = `https://api.jikan.moe/v4/seasons/${year}/${season}`;

  try {
    const antwort = await fetch(url);
    const daten = await antwort.json();

    container.innerHTML = "";
    createCards(daten.data);
  } catch (fehler) {
    console.error("Fehler Anime Seasons:", fehler);
    container.innerHTML = "<p>Fehler beim Laden.</p>";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const seasonLinks = document.querySelectorAll(".season-link");

  seasonLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const year = event.target.dataset.year;
      const season = event.target.dataset.season;

      getAnimeSeasons(year, season);

      const details = link.closest("details");
      if (details) details.removeAttribute("open");
    });
  });
});

function createCards(list) {
  const container = document.getElementById("result-container");
  container.innerHTML = "";

  if (!list || list.length === 0) {
    container.innerHTML =
      '<p class="text-center col-span-full">Keine Ergebnisse gefunden.</p>';
    return;
  }

  list.forEach((item) => {
    const pic =
      item.images?.jpg?.image_url || "???"; //PlatzhalterBild
    const titel = item.title;
    const url = item.url;
    const type = item.type || "?";
    const status = item.status || "Unbekannt";
    const episodes = item.episodes ? `${item.episodes} Eps` : "? Eps";
    const rank = item.rank ? `#${item.rank}` : "-";

    let rating = item.rating ? item.rating.split(" - ")[0] : "N/A";

    const genres = item.genres
      ? item.genres
          .slice(0, 3)
          .map(
            (g) =>
              `<span class="badge badge-ghost badge-xs text-[9px]">${g.name}</span>`
          )
          .join("")
      : "";

    let text = item.synopsis || "Keine Beschreibung.";
    if (text.length > 60) text = text.substring(0, 60) + "...";

    const statusColor = status.includes("Airing")
      ? "text-success"
      : "text-base-content/60";

    container.innerHTML += `
        <div class="card bg-base-100 shadow-xl hover:scale-105 transition-transform duration-200 h-full border border-gray-200">
          
          <figure class="h-64 w-full overflow-hidden relative">
            <img src="${pic}" alt="${titel}" class="w-full h-full object-cover object-top" />
            
            ${
              item.rank
                ? `<div class="absolute top-2 left-2 badge badge-warning text-xs font-bold shadow-md">Rang ${rank}</div>`
                : ""
            }
          </figure>

          <div class="card-body p-3 gap-1"> <div class="flex justify-between items-start">
                <h2 class="card-title text-sm font-bold line-clamp-1 leading-tight" title="${titel}">
                    ${titel}
                </h2>
                
                <div class="badge badge-secondary badge-outline text-[10px] h-5 min-w-max ml-1">${type}</div>
            </div>

            <div class="flex flex-wrap gap-1 mt-1">
                ${genres}
            </div>

            <div class="flex flex-wrap gap-x-2 text-[10px] font-medium mt-1">
                <span class="${statusColor}">● ${status}</span>
                <span class="text-base-content/60">| ${episodes}</span>
                <span class="text-base-content/60">| ${rating}</span>
            </div>
            
            <p class="text-xs opacity-70 mt-2 h-8 overflow-hidden leading-4">${text}</p>
            
            <div class="card-actions justify-end mt-auto pt-2">
              <a href="${url}" target="_blank" class="btn btn-primary btn-xs w-full">MyAnimeList</a>
            </div>
          </div>
        </div>
        `;
  });
}

document.getElementById("search-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.value.trim() !== "") {
    searchAll(e.target.value);
  }
});

getAnimeSeasons("2026", "winter");
