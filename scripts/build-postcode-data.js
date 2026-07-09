const fs = require("node:fs");
const path = require("node:path");

const wikiHtmlPath = process.argv[2];
const areaDataDir = process.argv[3];
const outputPath = process.argv[4] || path.join(__dirname, "..", "public", "assets", "postcodes.json");

if (!wikiHtmlPath || !areaDataDir) {
  throw new Error("Usage: node scripts/build-postcode-data.js <postcode-wiki.html> <province-city-china/dist> [output]");
}

const wikiHtml = fs.readFileSync(wikiHtmlPath, "utf8");
const provinces = readJson("province.json");
const cities = readJson("city.json");
const areas = readJson("area.json");

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(areaDataDir, file), "utf8"));
}

function decodeHtml(value) {
  return String(value)
    .replace(/<br\s*\/?>/gi, " / ")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeName(value) {
  return String(value || "")
    .replace(/\s+/g, "")
    .replace(/臺/g, "台")
    .replace(/（.*?）|\(.*?\)/g, "");
}

function stripSuffix(value) {
  return normalizeName(value).replace(/(特别行政区|维吾尔自治区|壮族自治区|回族自治区|自治区|省|市|地区|盟|自治州|县|区|旗)$/g, "");
}

function addNameKey(map, name, record) {
  const keys = new Set([normalizeName(name), stripSuffix(name)]);
  for (const key of keys) {
    if (!key) continue;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(record);
  }
}

function parseWikiPostcodes(html) {
  const records = [];
  let currentProvince = "";
  const blocks = html.split(/<div class="mw-heading mw-heading3">/);

  for (const block of blocks) {
    const heading = block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i);
    if (heading) {
      const headingText = decodeHtml(heading[1]);
      const provinceMatch = headingText.match(/^(.+?)(?:\s+\d|$)/);
      currentProvince = provinceMatch ? provinceMatch[1] : headingText;
    }

    const tableMatches = block.matchAll(/<table[\s\S]*?<\/table>/gi);
    for (const tableMatch of tableMatches) {
      const rowMatches = tableMatch[0].matchAll(/<tr[\s\S]*?<\/tr>/gi);
      for (const rowMatch of rowMatches) {
        if (/<th[\s\S]*?<\/th>/i.test(rowMatch[0])) continue;
        const cells = [...rowMatch[0].matchAll(/<td(?![^>]*colspan)[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => decodeHtml(cell[1]));
        for (let index = 0; index < cells.length - 1; index += 2) {
          const area = cells[index];
          const codes = [...cells[index + 1].matchAll(/\d{6}/g)].map((match) => match[0]);
          if (!area || codes.length === 0) continue;
          for (const code of codes) {
            records.push({
              code,
              area,
              province: currentProvince,
              source: "中国大陆邮政编码列表"
            });
          }
        }
      }
    }
  }

  const unique = new Map();
  for (const record of records) {
    unique.set(`${normalizeName(record.province)}|${normalizeName(record.area)}|${record.code}`, record);
  }
  return [...unique.values()];
}

const wikiRecords = parseWikiPostcodes(wikiHtml);
const postalByName = new Map();
for (const record of wikiRecords) {
  addNameKey(postalByName, record.area, record);
}

const provinceByCode = new Map(provinces.map((province) => [province.province, province]));
const provinceByFullCode = new Map(provinces.map((province) => [province.code, province]));
const cityByKey = new Map(cities.map((city) => [`${city.province}${city.city}`, city]));

function findPostalRecords(...names) {
  const matches = [];
  const seen = new Set();
  for (const name of names) {
    for (const key of [normalizeName(name), stripSuffix(name)]) {
      const records = postalByName.get(key) || [];
      for (const record of records) {
        const id = `${normalizeName(record.area)}|${record.code}`;
        if (!seen.has(id)) {
          seen.add(id);
          matches.push(record);
        }
      }
    }
  }
  return matches;
}

function buildRecord({ code, province, city = "", district = "", postal, type, note }) {
  const area = [province, city, district].filter(Boolean).join(" ");
  const keywords = [province, city, district, stripSuffix(province), stripSuffix(city), stripSuffix(district)]
    .filter(Boolean)
    .join(" ");
  return {
    code: postal.code,
    area,
    province,
    city,
    district,
    adminCode: code,
    type,
    note,
    keywords
  };
}

const results = [];
const seen = new Set();

function pushRecord(record) {
  const id = `${record.adminCode}|${record.code}|${record.area}`;
  if (seen.has(id)) return;
  seen.add(id);
  results.push(record);
}

for (const province of provinces) {
  const postalRecords = findPostalRecords(province.name);
  for (const postal of postalRecords) {
    pushRecord(buildRecord({
      code: province.code,
      province: province.name,
      postal,
      type: "省级匹配",
      note: `${province.name} 常用邮编或省级邮编段。`
    }));
  }
}

for (const city of cities) {
  const province = provinceByCode.get(city.province);
  if (!province) continue;
  const postalRecords = findPostalRecords(city.name);
  for (const postal of postalRecords) {
    pushRecord(buildRecord({
      code: city.code,
      province: province.name,
      city: city.name,
      postal,
      type: "城市匹配",
      note: `${city.name} 常用邮编。`
    }));
  }
}

for (const area of areas) {
  const province = provinceByCode.get(area.province);
  if (!province) continue;
  const city = cityByKey.get(`${area.province}${area.city}`);
  const cityName = city?.name || province.name;
  const exactPostals = findPostalRecords(area.name);
  const cityPostals = findPostalRecords(cityName);
  const provincePostals = findPostalRecords(province.name);
  const postals = exactPostals.length > 0 ? exactPostals : (cityPostals.length > 0 ? cityPostals : provincePostals);
  const fallbackType = exactPostals.length > 0 ? "区县匹配" : (cityPostals.length > 0 ? "上级城市匹配" : "省级邮编段");

  for (const postal of postals) {
    pushRecord(buildRecord({
      code: area.code,
      province: province.name,
      city: cityName,
      district: area.name,
      postal,
      type: fallbackType,
      note: exactPostals.length > 0
        ? `${area.name} 常用邮编。`
        : `${area.name} 暂无单独邮编记录，按${cityPostals.length > 0 ? `上级城市 ${cityName}` : `省份 ${province.name}`}常用邮编匹配，寄件请以详细地址核对。`
    }));
  }
}

results.sort((left, right) => {
  if (left.code !== right.code) return left.code.localeCompare(right.code);
  return left.area.localeCompare(right.area, "zh-Hans-CN");
});

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify({
  source: "Wikipedia 中国大陆邮政编码列表 + province-city-china 8.5.8",
  generatedAt: new Date().toISOString(),
  count: results.length,
  records: results
})}\n`, "utf8");

console.log(`Generated ${results.length} postcode records at ${outputPath}`);
console.log(`Wiki postcode pairs: ${wikiRecords.length}`);
console.log(results.filter((record) => record.area.includes("南明")).slice(0, 5));
