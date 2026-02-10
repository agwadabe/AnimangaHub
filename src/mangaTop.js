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

async function getTopManga() {
  const container = document.getElementById("result-container");

  container.innerHTML = "";

  const url = "https://api.jikan.moe/v4/top/manga?filter=bypopularity&limit=12";

  try {
    const antwort = await fetch(url);
    const daten = await antwort.json();

    createCards(daten.data);
  } catch (fehler) {
    console.error("Fehler Top Manga:", fehler);
  }
}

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
      item.images?.jpg?.image_url || "???"; //PlatzahlterBild
    const titel = item.title;
    const url = item.url;
    const type = item.type || "Manga";

    const rank = item.rank ? `#${item.rank}` : "-";
    const score = item.score ? `★ ${item.score}` : "";

    const status = item.status || "Unknown";
    const isPublishing = status.includes("Publishing");
    const statusColor = isPublishing ? "text-success" : "text-base-content/60";

    let amountInfo = "";
    if (item.chapters) amountInfo += `${item.chapters} Chp`;
    else amountInfo += "? Chp";

    if (item.volumes) amountInfo += ` • ${item.volumes} Vol`;

    let author = "Unknown";
    if (item.authors && item.authors.length > 0) {
      author = item.authors[0].name.split(",")[0];
    }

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

    container.innerHTML += `
        <div class="card bg-base-100 shadow-xl hover:scale-105 transition-transform duration-200 h-full border border-gray-200">
          
          <figure class="h-64 w-full overflow-hidden relative">
            <img src="${pic}" alt="${titel}" class="w-full h-full object-cover object-top" />
            
            ${
              item.rank
                ? `<div class="absolute top-2 left-2 badge badge-warning text-xs font-bold shadow-md">Rang ${rank}</div>`
                : ""
            }
            
            ${
              item.score
                ? `<div class="absolute top-2 right-2 badge badge-neutral text-xs font-bold shadow-md bg-opacity-80">${score}</div>`
                : ""
            }
          </figure>

          <div class="card-body p-3 gap-1">
            
            <div class="flex justify-between items-start">
                <h2 class="card-title text-sm font-bold line-clamp-1 leading-tight" title="${titel}">
                    ${titel}
                </h2>
                <div class="badge badge-secondary badge-outline text-[10px] h-5 min-w-max ml-1">${type}</div>
            </div>

            <div class="flex flex-wrap gap-1 mt-1">
                ${genres}
            </div>

            <div class="flex flex-wrap items-center gap-x-2 text-[10px] font-medium mt-1 text-base-content/70">
                <span class="${statusColor} font-bold">● ${
      status.split(" ")[0]
    }</span> <span>| ${amountInfo}</span>
            </div>
            <div class="text-[10px] text-base-content/50 italic">
                By: ${author}
            </div>
            
            <p class="text-xs opacity-70 mt-1 h-8 overflow-hidden leading-4">${text}</p>
            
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

getTopManga();
