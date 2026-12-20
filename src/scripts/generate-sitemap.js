import { SitemapStream, streamToPromise } from "sitemap";
import { Readable } from "stream";
import fs from "fs";

const staticLinks = [
  { url: "/", changefreq: "daily", priority: 1.0 },
  { url: "/phim-bo", changefreq: "daily", priority: 0.8 },
  { url: "/phim-le", changefreq: "daily", priority: 0.8 },
];

async function generateSitemap() {
  try {
    // Policies can change without a frontend deployment, so a static sitemap
    // must not retain category or country links that an admin later blocks.
    const allLinks = staticLinks;

    const stream = new SitemapStream({ hostname: "https://paophim.app" });
    const data = await streamToPromise(Readable.from(allLinks).pipe(stream));

    if (!fs.existsSync("./public")) {
      fs.mkdirSync("./public");
    }

    fs.writeFileSync("./public/sitemap.xml", data.toString());
    console.log(`✅ Sitemap updated! Total links: ${allLinks.length}`);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

generateSitemap();
