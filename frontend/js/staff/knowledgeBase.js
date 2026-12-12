const byId = id => document.getElementById(id);

const searchInput = byId("kbSearch");
const tableBox    = byId("kbTable");
const tbody       = byId("kbBody");
const emptyBox    = byId("kbEmpty");
const emptyTitle  = byId("kbEmptyTitle");
const emptyText   = byId("kbEmptyText");
const resetBtn    = byId("kbReset");
const shownCount  = byId("shownCount");
const totalCount  = byId("totalCount");
const modal       = byId("articleModal");

let articles = [];

// "Regulation Page 2" قبل "Regulation Page 10"
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

function kbDate(d){
    return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function preview(text){
    return text.replace(/\s+/g, " ").trim().slice(0, 140);
}

function cell(content, className){
    const td = document.createElement("td");
    if (className) td.className = className;
    td.append(content);
    return td;
}

// الصفوف بتتبني بـ textContent (مش innerHTML) عشان محتوى المقالات مايتنفذش كـ HTML
function rowFor(a){
    const open = e => { e.preventDefault(); openArticle(a); };

    const title = document.createElement("a");
    title.href = "#";
    title.className = "ticketLink";
    title.textContent = a.title;
    title.addEventListener("click", open);

    const snippet = document.createElement("div");
    snippet.className = "kbPreview";
    snippet.dir = "auto";
    snippet.textContent = preview(a.content);

    const view = document.createElement("a");
    view.href = "#";
    view.className = "viewLink";
    view.textContent = "Read article";
    view.addEventListener("click", open);

    const tr = document.createElement("tr");
    tr.append(cell(title), cell(snippet), cell(kbDate(a.updatedAt), "muted"), cell(view));
    return tr;
}

function showEmpty(title, text, canReset){
    tableBox.hidden = true;
    emptyBox.hidden = false;
    emptyTitle.textContent = title;
    emptyText.textContent = text;
    resetBtn.hidden = !canReset;
}

function render(){
    const q = searchInput.value.trim().toLowerCase();
    const list = articles.filter(a =>
        !q || a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q)
    );
    shownCount.textContent = list.length;
    totalCount.textContent = articles.length;

    if (list.length === 0) {
        if (articles.length === 0) showEmpty("No articles yet", "The knowledge base is empty.", false);
        else showEmpty("No articles found", "Try a different search term.", true);
        return;
    }
    tbody.replaceChildren(...list.map(rowFor));
    tableBox.hidden = false;
    emptyBox.hidden = true;
}

function openArticle(a){
    byId("articleTitle").textContent = a.title;
    byId("articleMeta").textContent = "Last updated " + kbDate(a.updatedAt);
    byId("articleContent").textContent = a.content;
    byId("articleContent").scrollTop = 0;
    modal.hidden = false;
}

const closeArticle = () => { modal.hidden = true; };
byId("closeArticle").addEventListener("click", closeArticle);
modal.addEventListener("click", e => { if (e.target === modal) closeArticle(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeArticle(); });

searchInput.addEventListener("input", render);
resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    render();
    searchInput.focus();
});

async function init(){
    try {
        const data = await getArticles();
        articles = data.sort((a, b) => collator.compare(a.title, b.title));
        render();
    } catch (e) {
        showEmpty("Could not load articles", e.message, false);
    }
}
init();