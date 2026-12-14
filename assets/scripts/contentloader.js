
const url = window.location.href;

// Build path array
const split_url = url.split("/");
split_url.splice(3, 0, "pages");

const page_url_base = split_url.join("/");

// Resolve page
resolvePage();

async function resolvePage() {
    const candidates = [
        page_url_base,
        page_url_base + ".html",
        page_url_base + "/index.html"
    ];

    for (const candidate of candidates) {
        if (await loadPage(candidate)) {
            console.log("Loaded:", candidate);
            return;
        }
    }

    // Fallback: 404 page
    if (await loadPage("assets/404.html")) {
        return;
    }

    // Emergency fallback
    document.getElementById("page-content").innerHTML =
        "<h1>Error 404</h1>";
}

async function fetchPageData(url) {
    try {
        const response = await fetch(url);

        if (!response.ok) {
            return null;
        }

        return await response.text();

    } catch (error) {
        return null;
    }
}

async function loadPage(url) {
    const html = await fetchPageData(url);

    if (html === null) {
        return false;
    }

    // Insert HTML
    document.getElementById("page-content").innerHTML = html;

    // Load Metadata
    const metadata = getPageMetadata(html);

    console.log("Page metadata:", metadata);
    console.log("Title:", metadata["page-title"]);
    console.log("Description:", metadata["page-description"]);
    console.log("Author:", metadata["page-author"]);
    console.log("Version:", metadata["page-version"]);


    // Get original HTML title
    const defaultTitle = document.title;

    // Set browser tab title
    const pageTitle = metadata["page-title"];

    document.title = pageTitle
        ? `${pageTitle} - ${defaultTitle}`
        : defaultTitle;
        return true;
    }

function getPageMetadata(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    const metadata = {};

    doc.querySelectorAll("meta[name]").forEach(meta => {
        metadata[meta.name] = meta.content;
    });

    return metadata;
}
