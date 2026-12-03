# Organizational Intelligence Survey project page

Open `index.html` in a browser or serve this folder locally with
`python3 -m http.server 8000` and visit `http://localhost:8000`.
All styles, scripts, and images are local. The benchmark table and figure links also work without JavaScript.

The language switch preserves the current section and benchmark filters. Serve
the page over HTTP to share a Chinese deep link such as `?lang=zh#evaluation`.
English text lives in the HTML, with Chinese in the neighboring `data-zh`
attributes. Dynamic labels live in `script.js`.

The 30 benchmark records in `index.html` mirror Table 2 of the manuscript. The browser computes the coverage counts and applies the filters from those records. The figure assets are WebP exports of the manuscript's figures. Update both sizes when replacing an image.

After the preview is approved, deploy this directory as the static root of the organization’s GitHub Pages site. Add a paper link and update the citation once the paper has a confirmed public record.
