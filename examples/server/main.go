// Minimal demo backend for the closure-ui examples.
//
// It serves the examples directory statically and exposes a couple of JSON
// endpoints so the `grid-dynamic.html` demo can exercise the data grid's
// dynamic mode (server-side pagination + filtering), which a file:// page
// cannot do because it has no backend to fetch from; and a POST endpoint,
// /api/soup, that answers a <closure-response> fragment for the
// `signal-event.html` demo of the execute-template event and directive; and
// another, /api/kitchen/pick, that answers the posted fields as a plain HTML
// fragment for the <closure-select> demo of `buttons-actions.html`; and
// /api/echo, that answers the method, query string and body of any request, for
// the GET demo of `buttons-actions.html` to show what a <closure-template>
// sends. And any
// page of the examples asked with ?pieces is sent in pieces, with a pause
// before each, for `closure-bind-pieces.html` to see what its targets show while
// the document is still arriving.
//
//	cd examples/server
//	go run .
//	# open http://localhost:8099/grid-dynamic.html
//	# open http://localhost:8099/signal-event.html
//	# open http://localhost:8099/buttons-actions.html
//	# open http://localhost:8099/closure-bind-pieces.html?pieces=300
package main

import (
	"encoding/json"
	"flag"
	"html"
	"io"
	"log"
	"math/rand"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"runtime"
	"sort"
	"strconv"
	"strings"
	"time"
)

const addr = "localhost:8099"

// person is one row of the demo dataset.
type person struct {
	ID     int    `json:"id"`
	Name   string `json:"name"`
	City   string `json:"city"`
	Role   string `json:"role"`
	Active bool   `json:"active"`
}

// Pools the generator draws from; the select filters in the demo use the same
// city / role values.
var (
	cities    = []string{"Madrid", "Sevilla", "Valencia", "Bilbao", "Zaragoza"}
	roles     = []string{"Analyst", "Developer", "Designer", "Manager", "Support"}
	firstName = []string{"Ana", "Luis", "Marta", "Jorge", "Lucía", "Pablo", "Elena", "Raúl", "Sara", "Iván", "Nuria", "Óscar", "Clara", "Hugo", "Eva", "Mario", "Rosa", "Aitor", "Inés", "Tomás"}
	lastName  = []string{"Torres", "Pérez", "Gil", "Ruiz", "Mora", "Sanz", "Díaz", "Vega", "León", "Cano", "Paz", "Rey", "Soto", "Marín", "Bravo", "Vidal", "Roca", "Gómez", "Lara", "Mateo"}
)

// people is loaded once at startup from data/people.json.
var people []person

// genPeople builds n random rows in memory (nothing is written to disk). It
// uses a fixed seed so the dataset is reproducible across runs. This is how the
// demo serves a large dataset on demand (`-rows N`) without committing a huge
// file: data/people.json stays a small, readable example of the wire shape.
func genPeople(n int) []person {
	rng := rand.New(rand.NewSource(1))
	pick := func(s []string) string { return s[rng.Intn(len(s))] }
	out := make([]person, n)
	for i := range n {
		out[i] = person{
			ID:     i + 1,
			Name:   pick(firstName) + " " + pick(lastName),
			City:   pick(cities),
			Role:   pick(roles),
			Active: rng.Intn(2) == 0,
		}
	}
	return out
}

// loadPeople reads the demo dataset from <base>/data/people.json. Editing that
// file is all it takes to change what the demo serves — no recompile of the data.
func loadPeople() []person {
	f := filepath.Join(baseDir(), "data", "people.json")
	raw, err := os.ReadFile(f)
	if err != nil {
		log.Fatalf("reading %s: %v", f, err)
	}
	var out []person
	if err := json.Unmarshal(raw, &out); err != nil {
		log.Fatalf("parsing %s: %v", f, err)
	}
	return out
}

// peopleHandler implements the data grid's dynamic-mode contract: it reads the
// grid's offset/limit (form-encoded) plus optional filter params, and returns
// one page wrapped as { data:[...], result:{ total, offset, eof } }.
func peopleHandler(w http.ResponseWriter, r *http.Request) {
	_ = r.ParseForm()

	// Filters (wired from <filter-field> via <query-param bind="filter.X">).
	q := strings.ToLower(strings.TrimSpace(r.FormValue("q")))
	city := r.FormValue("city")
	role := r.FormValue("role")

	filtered := make([]person, 0, len(people))
	for _, p := range people {
		if q != "" && !strings.Contains(strings.ToLower(p.Name), q) {
			continue
		}
		if city != "" && p.City != city {
			continue
		}
		if role != "" && p.Role != role {
			continue
		}
		filtered = append(filtered, p)
	}

	offset := atoi(r.FormValue("offset"))
	limit := atoi(r.FormValue("limit"))
	if limit <= 0 {
		limit = 10
	}

	total := len(filtered)
	start := clamp(offset, 0, total)
	end := clamp(offset+limit, 0, total)
	page := filtered[start:end]

	writeJSON(w, map[string]any{
		"data": page,
		"result": map[string]any{
			"total":  total,
			"offset": start,
			"eof":    end >= total,
		},
	})
}

// soupHandler answers the signal-event demo: a <closure-response sections> that
// fills the page's three slots with what was posted (the fields of the
// execute-template event or directive, the template-field sid) and, for the
// starter course, chains the main course through an execute-template directive
// carrying its own data-* — the directive twin of the event.
func soupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "POST only", http.StatusMethodNotAllowed)
		return
	}
	if err := r.ParseForm(); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	course := r.PostFormValue("course")
	if course == "" {
		course = "starter"
	}
	var fields strings.Builder
	for k, vs := range r.PostForm {
		for _, v := range vs {
			fields.WriteString("<li><code>" + html.EscapeString(k) + "</code> = " + html.EscapeString(v) + "</li>")
		}
	}
	menus := map[string]string{
		"starter": "🥣 Starter · main · dessert",
		"main":    "starter · 🍲 Main · dessert",
		"dessert": "starter · main · 🍮 Dessert",
	}
	menu := menus[course]
	if menu == "" {
		menu = "🍴 " + html.EscapeString(course)
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	var b strings.Builder
	b.WriteString("<closure-response sections>\n")
	b.WriteString(`  <closure-response-section target-id="soup-menu">` + menu + "</closure-response-section>\n")
	b.WriteString(`  <closure-response-section target-id="soup-body"><p>The server received, from the ` +
		html.EscapeString(course) + ` course:</p><ul>` + fields.String() + "</ul></closure-response-section>\n")
	switch course {
	case "starter":
		b.WriteString(`  <closure-response-section target-id="soup-warnings">Starter served; the main course follows by directive…</closure-response-section>` + "\n")
		// the directive twin: run the same template again, with fields of its own
		b.WriteString(`  <response-item type="execute-template" target-id="soup-closure" closure-template="soup" data-course="main" data-portion="2"></response-item>` + "\n")
	case "main":
		b.WriteString(`  <closure-response-section target-id="soup-warnings">Main course served (portion ` +
			html.EscapeString(r.PostFormValue("portion")) + `). Dessert is yours: press the button.</closure-response-section>` + "\n")
	default:
		b.WriteString(`  <closure-response-section target-id="soup-warnings"></closure-response-section>` + "\n")
	}
	b.WriteString("</closure-response>\n")
	w.Write([]byte(b.String()))
}

// kitchenPickHandler answers the <closure-select> demo of buttons-actions.html:
// a plain HTML fragment (the template has no parse, it goes as is into its
// response-target-id) listing the posted fields, so the page itself shows the
// payload a change of the select sends: the element's data-*, the chosen
// option's data-* and the value under the select's name.
func kitchenPickHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "POST only", http.StatusMethodNotAllowed)
		return
	}
	if err := r.ParseForm(); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	keys := make([]string, 0, len(r.PostForm))
	for k := range r.PostForm {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	var b strings.Builder
	b.WriteString("<p>The server received:</p><ul>")
	for _, k := range keys {
		for _, v := range r.PostForm[k] {
			b.WriteString("<li><code>" + html.EscapeString(k) + "</code> = " + html.EscapeString(v) + "</li>")
		}
	}
	b.WriteString("</ul>\n")
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.Write([]byte(b.String()))
}

// echoHandler answers what it was asked, for any method: the method, the
// query string as it came, the content type and the body as it came. It is how
// a page checks by itself what a <closure-template> really sends — a GET with
// its fields in the query string and no body, a POST with them in the body.
// The answer is a plain HTML fragment, to go as is into a response-target-id.
func echoHandler(w http.ResponseWriter, r *http.Request) {
	body, _ := io.ReadAll(io.LimitReader(r.Body, 4096))
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	io.WriteString(w, "<dl class=\"echo\">"+
		"<dt>method</dt><dd data-echo=\"method\">"+html.EscapeString(r.Method)+"</dd>"+
		"<dt>query</dt><dd data-echo=\"query\">"+html.EscapeString(r.URL.RawQuery)+"</dd>"+
		"<dt>content-type</dt><dd data-echo=\"content-type\">"+html.EscapeString(r.Header.Get("Content-Type"))+"</dd>"+
		"<dt>body</dt><dd data-echo=\"body\">"+html.EscapeString(string(body))+"</dd>"+
		"</dl>\n")
}

func main() {
	rows := flag.Int("rows", 0, "serve N random rows in memory instead of data/people.json (e.g. -rows 50000)")
	flag.Parse()
	if *rows > 0 {
		people = genPeople(*rows)
		log.Printf("serving %d generated random rows", *rows)
	} else {
		people = loadPeople()
	}
	root := baseDir()
	mux := http.NewServeMux()
	mux.HandleFunc("/api/people", peopleHandler)
	mux.HandleFunc("/api/soup", soupHandler)
	mux.HandleFunc("/api/kitchen/pick", kitchenPickHandler)
	mux.HandleFunc("/api/echo", echoHandler)
	mux.Handle("/", inPieces(root, staticHandler(root)))

	log.Printf("closure-ui examples on http://%s  (serving %s)", addr, root)
	log.Printf("dynamic-grid demo: http://%s/grid-dynamic.html", addr)
	log.Printf("a page in pieces: http://%s/closure-bind-pieces.html?pieces=300", addr)
	log.Fatal(http.ListenAndServe(addr, mux))
}

// piecesMark is where a page of the examples says it may be cut.
const piecesMark = "<!-- piece -->"

// inPieces sends a page of the examples in pieces, with a pause before each,
// when the request asks for it with ?pieces (?pieces=N for N milliseconds; 300
// when it gives no number). The page is cut where it says <!-- piece -->. It
// is how `closure-bind-pieces.html` sees what its targets show while the
// document is still arriving: a file:// page is read whole, at once. Only a
// page of the examples directory itself — a bare file name — is sent so;
// every other request goes on to next.
func inPieces(root string, next http.Handler) http.Handler {
	root = filepath.Clean(root)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		q := r.URL.Query()
		name := strings.TrimPrefix(r.URL.Path, "/")
		if !q.Has("pieces") || !strings.HasSuffix(name, ".html") || strings.ContainsAny(name, `/\`) || strings.ContainsRune(name, 0) {
			next.ServeHTTP(w, r)
			return
		}
		data, err := os.ReadFile(filepath.Join(root, name))
		if err != nil {
			http.NotFound(w, r)
			return
		}
		ms := atoi(q.Get("pieces"))
		if ms <= 0 {
			ms = 300
		}
		pause := time.Duration(clamp(ms, 1, 5000)) * time.Millisecond
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		flusher, _ := w.(http.Flusher)
		for i, piece := range strings.Split(string(data), piecesMark) {
			if i > 0 {
				select {
				case <-time.After(pause):
				case <-r.Context().Done(): // the browser left
					return
				}
			}
			io.WriteString(w, piece)
			if flusher != nil {
				flusher.Flush()
			}
		}
	})
}

// staticHandler serves files from exactly one directory (root), and nothing
// else:
//   - "/" serves index.html (the default document);
//   - any directory request 404s — no directory listings are exposed;
//   - ".." / absolute / escaping paths are rejected before touching disk, and
//     the resolved path is re-checked to stay confined under root.
func staticHandler(root string) http.Handler {
	root = filepath.Clean(root)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		upath := r.URL.Path
		if upath == "/" {
			upath = "/index.html"
		}
		// Reject anything with a parent-dir segment or NUL before we resolve it.
		if strings.Contains(upath, "..") || strings.ContainsRune(upath, 0) {
			http.Error(w, "bad request", http.StatusBadRequest)
			return
		}
		full := filepath.Join(root, filepath.FromSlash(path.Clean("/"+upath)))
		// Defense in depth: the resolved path must stay under root.
		if full != root && !strings.HasPrefix(full, root+string(os.PathSeparator)) {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
		info, err := os.Stat(full)
		if err != nil || info.IsDir() {
			http.NotFound(w, r) // missing file or a directory → no listing
			return
		}
		http.ServeFile(w, r, full)
	})
}

// baseDir is the examples/ directory — it holds the html pages, the data/
// folder and (once built) the exe itself. Resolved so the server works both as
// a built exe dropped into examples/ and via `go run .` from examples/server/.
func baseDir() string {
	// Built exe living in examples/ (next to the html + data/): use its dir.
	if exe, err := os.Executable(); err == nil {
		d := filepath.Dir(exe)
		if _, err := os.Stat(filepath.Join(d, "data", "people.json")); err == nil {
			return d
		}
	}
	// `go run` builds a temp exe elsewhere; fall back to this source's parent
	// (server/ -> examples/).
	if _, self, _, ok := runtime.Caller(0); ok {
		return filepath.Dir(filepath.Dir(self))
	}
	return "."
}

func writeJSON(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(v)
}

func atoi(s string) int {
	n, _ := strconv.Atoi(strings.TrimSpace(s))
	return n
}

func clamp(v, lo, hi int) int {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}
