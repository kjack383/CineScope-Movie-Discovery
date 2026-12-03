/* CineScope React companion page.
   React owns this page's UI. jQuery $.ajax handles TMDB AJAX/JSON requests.
   This is an additional page; it does not modify the team's existing index.html,
   script.js, style.css, or README.md.
*/
(function () {
  "use strict";

  const h = React.createElement;
  const API_BASE = "https://api.themoviedb.org/3";
  const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
  const WATCHLIST_KEY = "cinescope-watchlist-v1";
  const TOKEN_KEY = "cinescope_tmdb_token";
  const API_KEY_KEY = "cinescope_tmdb_key";

  function readWatchlist() {
    try { return JSON.parse(localStorage.getItem(WATCHLIST_KEY) || "[]"); }
    catch (_) { return []; }
  }

  function tmdbRequest(path, params, credentials) {
    const data = Object.assign({}, params || {});
    const options = {
      url: API_BASE + path,
      method: "GET",
      data: data,
      dataType: "json",
      cache: false
    };

    if (credentials.token) {
      options.headers = {
        Authorization: "Bearer " + credentials.token,
        accept: "application/json"
      };
    } else if (credentials.apiKey) {
      data.api_key = credentials.apiKey;
    } else {
      return $.Deferred().reject({
        responseJSON: { status_message: "Add your TMDB Read Access Token or v3 API key in API settings." }
      }).promise();
    }
    return $.ajax(options);
  }

  function App() {
    const [token, setToken] = React.useState(sessionStorage.getItem(TOKEN_KEY) || "");
    const [apiKey, setApiKey] = React.useState(sessionStorage.getItem(API_KEY_KEY) || "");
    const [tokenInput, setTokenInput] = React.useState("");
    const [keyInput, setKeyInput] = React.useState("");
    const [movies, setMovies] = React.useState([]);
    const [genres, setGenres] = React.useState([]);
    const [genre, setGenre] = React.useState("");
    const [query, setQuery] = React.useState("");
    const [sort, setSort] = React.useState("popularity.desc");
    const [page, setPage] = React.useState(1);
    const [totalPages, setTotalPages] = React.useState(1);
    const [favorites, setFavorites] = React.useState(readWatchlist);
    const [view, setView] = React.useState("discover");
    const [selected, setSelected] = React.useState(null);
    const [cast, setCast] = React.useState([]);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState("");
    const [notice, setNotice] = React.useState("Add your TMDB credentials to load live movie data.");

    const credentials = React.useMemo(() => ({ token, apiKey }), [token, apiKey]);

    React.useEffect(function () {
      if (!token && !apiKey) return;
      tmdbRequest("/genre/movie/list", {}, credentials)
        .done(data => setGenres(data.genres || []))
        .fail(xhr => setError(getError(xhr)));
    }, [token, apiKey]);

    React.useEffect(function () {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(favorites));
    }, [favorites]);

    React.useEffect(function () {
      if (view === "favorites") {
        setMovies(favorites);
        setTotalPages(1);
        setLoading(false);
        setError("");
        setNotice(favorites.length + " saved movie(s).");
        return;
      }
      if (!credentials.token && !credentials.apiKey) {
        setMovies([]);
        setNotice("Add your TMDB credentials above to load live movie data.");
        return;
      }

      setLoading(true);
      setError("");
      setNotice("Loading movies…");

      const endpoint = query.trim() ? "/search/movie" : "/discover/movie";
      const params = { page: page };
      if (query.trim()) {
        params.query = query.trim();
      } else {
        params.sort_by = sort;
        if (genre) params.with_genres = genre;
      }

      tmdbRequest(endpoint, params, credentials)
        .done(data => {
          setMovies(data.results || []);
          setTotalPages(Math.min(data.total_pages || 1, 500));
          setNotice((data.results || []).length + " movie(s) loaded.");
        })
        .fail(xhr => {
          setMovies([]);
          setError(getError(xhr));
          setNotice("Movie results could not be loaded.");
        })
        .always(() => setLoading(false));
    }, [credentials, query, genre, sort, page, view, favorites]);

    function getError(xhr) {
      return (xhr && xhr.responseJSON && xhr.responseJSON.status_message) ||
        (xhr && xhr.status === 401 ? "TMDB did not accept these credentials. Check your token or API key." :
        "Unable to contact TMDB. Check your credentials and internet connection.");
    }

    function saveCredentials(event) {
      event.preventDefault();
      const nextToken = tokenInput.trim();
      const nextKey = keyInput.trim();
      if (!nextToken && !nextKey && !token && !apiKey) {
        setError("Enter a TMDB Read Access Token or v3 API key.");
        return;
      }
      if (nextToken) {
        sessionStorage.setItem(TOKEN_KEY, nextToken);
        sessionStorage.removeItem(API_KEY_KEY);
        setToken(nextToken);
        setApiKey("");
      } else if (nextKey) {
        sessionStorage.setItem(API_KEY_KEY, nextKey);
        sessionStorage.removeItem(TOKEN_KEY);
        setApiKey(nextKey);
        setToken("");
      }
      setTokenInput("");
      setKeyInput("");
      setPage(1);
      setView("discover");
      setError("");
      setNotice("Credentials saved for this browser session.");
    }

    function toggleFavorite(movie) {
      setFavorites(current => {
        const exists = current.some(item => Number(item.id) === Number(movie.id));
        return exists
          ? current.filter(item => Number(item.id) !== Number(movie.id))
          : [...current, movie];
      });
    }

    function openDetails(movie) {
      setSelected(movie);
      setCast([]);
      tmdbRequest("/movie/" + movie.id + "/credits", {}, credentials)
        .done(data => setCast((data.cast || []).slice(0, 8)))
        .fail(() => setCast([]));
    }

    function submitSearch(event) {
      event.preventDefault();
      setPage(1);
      setView("discover");
    }

    function movieCard(movie) {
      const saved = favorites.some(item => Number(item.id) === Number(movie.id));
      const poster = movie.poster_path ? IMAGE_BASE + movie.poster_path : "";
      return h("article", { className: "movie-card", key: movie.id },
        h("button", {
          className: "poster-button",
          type: "button",
          onClick: () => openDetails(movie),
          "aria-label": "View details for " + (movie.title || "this movie")
        }, poster
          ? h("img", { src: poster, alt: (movie.title || "Movie") + " poster", loading: "lazy" })
          : h("span", { className: "poster-placeholder" }, "Poster unavailable")),
        h("div", { className: "movie-info" },
          h("div", { className: "movie-title-row" },
            h("h3", null, movie.title || "Untitled movie"),
            h("span", { className: "rating", "aria-label": "Rating " + Number(movie.vote_average || 0).toFixed(1) + " out of 10" },
              "★ " + Number(movie.vote_average || 0).toFixed(1))
          ),
          h("p", null, movie.release_date ? movie.release_date.slice(0, 4) : "Release date unavailable"),
          h("div", { className: "card-actions" },
            h("button", { type: "button", className: "text-button", onClick: () => openDetails(movie) }, "Details"),
            h("button", {
              type: "button",
              className: saved ? "text-button saved" : "text-button",
              "aria-pressed": saved,
              onClick: () => toggleFavorite(movie)
            }, saved ? "♥ Saved" : "♡ Favorite")
          )
        )
      );
    }

    return h(React.Fragment, null,
      h("header", { className: "topbar" },
        h("a", { className: "brand", href: "index.html" }, h("span", { className: "brand-icon", "aria-hidden": "true" }, "▶"), " CineScope"),
        h("nav", { "aria-label": "Movie explorer navigation" },
          h("a", { href: "index.html" }, "Original CineScope"),
          h("button", { type: "button", className: view === "discover" ? "nav-active" : "", onClick: () => { setView("discover"); setPage(1); } }, "Discover"),
          h("button", { type: "button", className: view === "favorites" ? "nav-active" : "", onClick: () => setView("favorites") }, "Watchlist (" + favorites.length + ")")
        )
      ),
      h("main", { id: "app-main" },
        h("section", { className: "hero" },
          h("p", { className: "eyebrow" }, "CINESCOPE · REACT EDITION"),
          h("h1", null, "Explore stories ", h("span", null, "worth watching.")),
          h("p", { className: "hero-copy" }, "A React-powered movie explorer using live movie data from TMDB."),
          h("form", { className: "search-form", onSubmit: submitSearch, role: "search" },
            h("label", { className: "sr-only", htmlFor: "react-search" }, "Search movies by title"),
            h("input", { id: "react-search", type: "search", value: query, onChange: e => { setQuery(e.target.value); setPage(1); }, placeholder: "Search movie titles…" }),
            h("button", { type: "submit" }, "Search")
          )
        ),
        h("section", { className: "settings-panel", "aria-labelledby": "settings-heading" },
          h("div", null, h("p", { className: "eyebrow" }, "TMDB CONNECTION"), h("h2", { id: "settings-heading" }, "Connect movie data")),
          h("form", { className: "credentials-form", onSubmit: saveCredentials },
            h("label", { htmlFor: "react-token" }, "TMDB Read Access Token"),
            h("input", { id: "react-token", type: "password", autoComplete: "off", value: tokenInput, onChange: e => setTokenInput(e.target.value), placeholder: token ? "Token saved for this session" : "Paste Read Access Token" }),
            h("label", { htmlFor: "react-api-key" }, "Or v3 API Key"),
            h("input", { id: "react-api-key", type: "password", autoComplete: "off", value: keyInput, onChange: e => setKeyInput(e.target.value), placeholder: apiKey ? "API key saved for this session" : "Optional API key" }),
            h("button", { type: "submit" }, "Save credentials")
          ),
          h("p", { className: "small-note" }, "Credentials are stored in sessionStorage for this browser session. Never commit credentials to GitHub.")
        ),
        h("section", { className: "filters-section", "aria-label": "Movie filters" },
          h("div", null,
            h("label", { htmlFor: "react-genre" }, "Genre"),
            h("select", { id: "react-genre", value: genre, onChange: e => { setGenre(e.target.value); setPage(1); setView("discover"); } },
              h("option", { value: "" }, "All genres"),
              genres.map(item => h("option", { value: item.id, key: item.id }, item.name))
            )
          ),
          h("div", null,
            h("label", { htmlFor: "react-sort" }, "Sort by"),
            h("select", { id: "react-sort", value: sort, onChange: e => { setSort(e.target.value); setPage(1); } },
              h("option", { value: "popularity.desc" }, "Most popular"),
              h("option", { value: "vote_average.desc" }, "Highest rated"),
              h("option", { value: "primary_release_date.desc" }, "Newest")
            )
          )
        ),
        h("section", { className: "results-section", "aria-labelledby": "results-heading" },
          h("div", { className: "section-title" },
            h("div", null, h("p", { className: "eyebrow" }, view === "favorites" ? "YOUR SAVED MOVIES" : "DISCOVER"), h("h2", { id: "results-heading" }, view === "favorites" ? "My Watchlist" : query ? "Search Results" : "Popular Movies"))
          ),
          h("div", { className: "live-message", role: error ? "alert" : "status", "aria-live": "polite" }, error || notice),
          loading ? h("div", { className: "loading" }, h("span", { className: "spinner", "aria-hidden": "true" }), "Loading movies…") : null,
          h("div", { className: "movie-grid", "aria-busy": loading }, movies.map(movieCard)),
          !loading && !error && movies.length === 0
            ? h("p", { className: "empty-state" }, view === "favorites" ? "Your watchlist is empty. Save movies to see them here." : "No movies to display. Add your TMDB credentials or try another search.")
            : null,
          view === "discover" && h("div", { className: "pagination" },
            h("button", { type: "button", disabled: page <= 1 || loading, onClick: () => setPage(p => Math.max(1, p - 1)) }, "Previous"),
            h("span", { "aria-live": "polite" }, "Page " + page + " of " + totalPages),
            h("button", { type: "button", disabled: page >= totalPages || loading, onClick: () => setPage(p => Math.min(totalPages, p + 1)) }, "Next")
          )
        )
      ),
      h("footer", { className: "footer" },
        h("p", null, "Movie information provided by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB."),
        h("p", null, "React companion page for the CineScope IT 4403 project.")
      ),
      selected && h("div", { className: "modal-backdrop", onMouseDown: e => { if (e.target === e.currentTarget) setSelected(null); } },
        h("section", { className: "details-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "detail-title" },
          h("button", { className: "close-button", type: "button", onClick: () => setSelected(null), "aria-label": "Close movie details" }, "×"),
          h("div", { className: "detail-content" },
            selected.poster_path ? h("img", { src: IMAGE_BASE + selected.poster_path, alt: (selected.title || "Movie") + " poster" }) : null,
            h("div", null,
              h("p", { className: "eyebrow" }, "MOVIE DETAILS"),
              h("h2", { id: "detail-title" }, selected.title),
              h("p", { className: "detail-meta" }, (selected.release_date || "Release date unavailable") + " · ★ " + Number(selected.vote_average || 0).toFixed(1) + "/10"),
              h("h3", null, "Overview"),
              h("p", null, selected.overview || "No overview is available."),
              h("h3", null, "Cast"),
              cast.length ? h("ul", { className: "cast-list" }, cast.map(person => h("li", { key: person.id }, person.name + " as " + (person.character || "—")))) : h("p", null, "Cast information is unavailable."),
              h("button", { type: "button", className: "primary-button", onClick: () => toggleFavorite(selected) },
                favorites.some(item => Number(item.id) === Number(selected.id)) ? "Remove from Watchlist" : "Add to Watchlist")
            )
          )
        )
      )
    );
  }

  const root = document.getElementById("react-root");
  if (root) ReactDOM.createRoot(root).render(h(App));
})();
